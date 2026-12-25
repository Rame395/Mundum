"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Star,
} from "lucide-react";

export interface HeroSlideItem {
  id: string;
  title: string;
  subtitle?: string;
  duration?: string;
  difficulty?: string;
  altitude?: string;
  imageUrl: string;
  linkUrl: string;
  ctaLabel: string;
}

export interface HeroTrustStats {
  ratingValue: string;
  reviewCount: number;
  tripadvisorUrl?: string | null;
}

interface HeroProps {
  slides: HeroSlideItem[];
  initialIndex?: number;
  trustStats?: HeroTrustStats;
}

interface ExpandingState {
  slideIndex: number;
  fromInset: { top: number; right: number; bottom: number; left: number };
  expanded: boolean;
}

/* ───────────── Tuning knobs ───────────── */
const AUTOPLAY_MS = 5000; // time each slide stays (drives the progress bar too)
const MORPH_MS = 380; // card → full-screen expand duration
const MORPH_EASE = "cubic-bezier(0.32, 0.72, 0, 1)"; // fast start, soft landing
const LOAD_WAIT_MS = 1200; // max wait for an un-loaded image before switching anyway

const ctrlBtn =
  "h-10 w-10 inline-flex items-center justify-center rounded-full border border-white/35 bg-black/45 hover:bg-black/65 text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function TripAdvisorGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
    >
      <circle cx="12" cy="12" r="11" fill="#34E0A1" />
      <circle cx="8.7" cy="12.5" r="2.6" fill="#072413" />
      <circle cx="15.3" cy="12.5" r="2.6" fill="#072413" />
      <circle cx="8.7" cy="12.5" r="1.15" fill="#FFFFFF" />
      <circle cx="15.3" cy="12.5" r="1.15" fill="#FFFFFF" />
      <path d="M12 13.8L10.7 16h2.6L12 13.8z" fill="#072413" />
      <path
        d="M7.2 8.9c1.5-.9 3.1-1.3 4.8-1.3s3.3.4 4.8 1.3"
        stroke="#072413"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function Hero({ slides, initialIndex = 0, trustStats }: HeroProps) {
  const safeCount = slides.length;
  const startIndex =
    safeCount > 0 ? Math.min(Math.max(initialIndex, 0), safeCount - 1) : 0;

  const [activeIndex, setActiveIndex] = useState(startIndex);
  const [displayIndex, setDisplayIndex] = useState(startIndex);
  const [expanding, setExpanding] = useState<ExpandingState | null>(null);

  // Autoplay holds: keyboard focus, explicit pause button, hidden tab.
  const [focusHold, setFocusHold] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Slides whose full-size image is mounted (active, neighbours, hovered).
  const [warm, setWarm] = useState<Set<number>>(() => new Set([startIndex]));

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const isTransitioningRef = useRef(false);
  const commitTimerRef = useRef<number | null>(null);
  const rafOneRef = useRef<number | null>(null);
  const rafTwoRef = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Image-ready gating: never start the morph before the image is loaded,
  // otherwise the layer expands while still blank/decoding (looks laggy).
  const loadedRef = useRef<Set<number>>(new Set());
  const pendingRef = useRef<number | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const transitionToRef = useRef<(i: number, force?: boolean) => void>(
    () => {}
  );

  const autoplayEnabled = safeCount > 1 && !reduceMotion;
  const holdAutoplay = focusHold || userPaused || tabHidden;

  const clearScheduledMotion = useCallback(() => {
    if (commitTimerRef.current !== null) {
      window.clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
    if (rafOneRef.current !== null) {
      window.cancelAnimationFrame(rafOneRef.current);
      rafOneRef.current = null;
    }
    if (rafTwoRef.current !== null) {
      window.cancelAnimationFrame(rafTwoRef.current);
      rafTwoRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledMotion();
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
    };
  }, [clearScheduledMotion]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // If the focused card was removed from the queue (it became the active
  // slide), keyboard focus is lost without a blur event. Release the hold.
  useEffect(() => {
    const el = sectionRef.current;
    if (el && !el.contains(document.activeElement)) setFocusHold(false);
  }, [activeIndex]);

  const warmUp = useCallback((idx: number) => {
    setWarm((prev) => (prev.has(idx) ? prev : new Set(prev).add(idx)));
  }, []);

  const handleImageLoaded = useCallback((idx: number) => {
    loadedRef.current.add(idx);
    if (pendingRef.current === idx) {
      pendingRef.current = null;
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      transitionToRef.current(idx, true);
    }
  }, []);

  const transitionTo = useCallback(
    (targetIndex: number, force = false) => {
      if (safeCount <= 1 || isTransitioningRef.current) return;
      const normalized = ((targetIndex % safeCount) + safeCount) % safeCount;
      if (normalized === activeIndex) return;

      const sectionEl = sectionRef.current;
      const cardEl = cardRefs.current.get(normalized);

      // Wait (briefly) for the image to be ready before morphing.
      if (!force && !reduceMotion && !loadedRef.current.has(normalized)) {
        warmUp(normalized);
        pendingRef.current = normalized;
        if (pendingTimerRef.current !== null) {
          window.clearTimeout(pendingTimerRef.current);
        }
        pendingTimerRef.current = window.setTimeout(() => {
          pendingTimerRef.current = null;
          if (pendingRef.current === normalized) {
            pendingRef.current = null;
            transitionToRef.current(normalized, true);
          }
        }, LOAD_WAIT_MS);
        return;
      }

      if (reduceMotion || !sectionEl || !cardEl) {
        setDisplayIndex(normalized);
        setActiveIndex(normalized);
        return;
      }

      const sectionRect = sectionEl.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();

      if (cardRect.width <= 0 || cardRect.height <= 0) {
        setDisplayIndex(normalized);
        setActiveIndex(normalized);
        return;
      }

      clearScheduledMotion();
      isTransitioningRef.current = true;
      setDisplayIndex(normalized);

      setExpanding({
        slideIndex: normalized,
        fromInset: {
          top: Math.max(0, cardRect.top - sectionRect.top),
          right: Math.max(0, sectionRect.right - cardRect.right),
          bottom: Math.max(0, sectionRect.bottom - cardRect.bottom),
          left: Math.max(0, cardRect.left - sectionRect.left),
        },
        expanded: false,
      });

      // Two frames so the browser paints the "from" state before we animate.
      rafOneRef.current = window.requestAnimationFrame(() => {
        rafTwoRef.current = window.requestAnimationFrame(() => {
          setExpanding((prev) => (prev ? { ...prev, expanded: true } : null));
        });
      });

      commitTimerRef.current = window.setTimeout(() => {
        setActiveIndex(normalized);
        setExpanding(null);
        isTransitioningRef.current = false;
        commitTimerRef.current = null;
      }, MORPH_MS + 40);
    },
    [activeIndex, clearScheduledMotion, reduceMotion, safeCount, warmUp]
  );

  useEffect(() => {
    transitionToRef.current = transitionTo;
  }, [transitionTo]);

  const goNext = useCallback(() => {
    transitionTo(activeIndex + 1);
  }, [activeIndex, transitionTo]);

  const goPrev = useCallback(() => {
    transitionTo(activeIndex - 1);
  }, [activeIndex, transitionTo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const onScreen = rect.bottom > 80 && rect.top < window.innerHeight - 80;
      if (!onScreen) return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  if (safeCount === 0) return null;

  const baseSlide = slides[activeIndex] ?? slides[0];
  const displaySlide = slides[displayIndex] ?? slides[0];
  const expandingSlide =
    expanding !== null ? slides[expanding.slideIndex] ?? null : null;

  const queuedIndices = Array.from(
    { length: Math.max(0, safeCount - 1) },
    (_, offset) => (activeIndex + 1 + offset) % safeCount
  );

  const keyMetrics = [
    displaySlide.duration?.trim() || "",
    displaySlide.altitude?.trim()
      ? `${displaySlide.altitude.trim()} Max Elevation`
      : "",
    displaySlide.difficulty?.trim() || "",
  ].filter(Boolean);

  const primaryHref = displaySlide.linkUrl || "/destinations";
  const rawCtaLabel = displaySlide.ctaLabel?.trim() || "";
  const primaryCtaLabel =
    rawCtaLabel && rawCtaLabel.toLowerCase() !== "explore now"
      ? rawCtaLabel
      : "View Trip Details";
  const customizeHref = `/contact?trip=${encodeURIComponent(displaySlide.title)}`;

  const hasRating = Boolean(
    trustStats?.ratingValue && trustStats.reviewCount > 0
  );
  const ratingLabel = hasRating
    ? `${trustStats!.ratingValue} on TripAdvisor, ${trustStats!.reviewCount.toLocaleString()} reviews`
    : "TripAdvisor Rated";

  const trustInner = (
    <>
      <TripAdvisorGlyph />
      <span className="text-[12px] sm:text-[13px] font-medium tracking-tight text-white">
        {hasRating ? (
          <span className="inline-flex items-center gap-1">
            <Star
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 fill-[#34E0A1] text-[#34E0A1]"
            />
            <strong className="font-semibold">{trustStats!.ratingValue}</strong>
            <span className="text-white/85">
              · {trustStats!.reviewCount.toLocaleString()} reviews
            </span>
          </span>
        ) : (
          "TripAdvisor Rated"
        )}
      </span>
    </>
  );

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured expeditions"
      // Only keyboard focus pauses autoplay. A mouse click also focuses a
      // button, which would otherwise freeze the carousel after any click.
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) {
          setFocusHold(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusHold(false);
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = t ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        const t = e.changedTouches[0];
        if (!start || !t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }}
      className="relative w-full min-h-[calc(88dvh-74px)] sm:min-h-[calc(92dvh-74px)] lg:min-h-[calc(100dvh-114px)] flex flex-col justify-end overflow-hidden bg-[#072413]"
    >
      <p
        className="sr-only"
        aria-live={autoplayEnabled && !holdAutoplay ? "off" : "polite"}
        aria-atomic="true"
      >
        {`Slide ${activeIndex + 1} of ${safeCount}: ${baseSlide.title}`}
      </p>

      {/* Progress line along the bottom edge of the hero. */}
      {autoplayEnabled && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 z-40 h-[2.5px] bg-white/15 pointer-events-none"
        >
          <div
            key={`timer-${displayIndex}`}
            onAnimationEnd={goNext}
            className="h-full w-full bg-[#F47716] animate-hero-timer"
            style={{
              animationDuration: `${AUTOPLAY_MS}ms`,
              animationPlayState: holdAutoplay ? "paused" : "running",
            }}
          />
        </div>
      )}

      {/* Base background: only active / nearby / requested slides mount */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {slides.map((slide, idx) => {
          const isBase = idx === activeIndex;
          const isNeighbor =
            idx === (activeIndex + 1) % safeCount ||
            idx === (activeIndex + 2) % safeCount ||
            idx === (activeIndex - 1 + safeCount) % safeCount;
          const shouldRender =
            isBase || idx === displayIndex || isNeighbor || warm.has(idx);
          if (!shouldRender) return null;
          const isCustomUpload = slide.imageUrl.startsWith("/api/uploads/");
          return (
            <div
              key={slide.id}
              aria-hidden={!isBase}
              className={`absolute inset-0 ${
                isBase ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              <Image
                src={slide.imageUrl}
                alt={isBase ? baseSlide.title : ""}
                fill
                quality={80}
                priority={idx === startIndex}
                unoptimized={isCustomUpload}
                sizes="100vw"
                onLoad={() => handleImageLoaded(idx)}
                className="object-cover object-[50%_58%]"
              />
            </div>
          );
        })}
      </div>

      {/* Morph layer: clip-path only (no scale, no blur above it) for a
          lighter per-frame cost. */}
      {expanding && expandingSlide && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 overflow-hidden pointer-events-none"
          style={{
            willChange: "clip-path",
            transform: "translateZ(0)",
            transitionProperty: "clip-path",
            transitionDuration: `${MORPH_MS}ms`,
            transitionTimingFunction: MORPH_EASE,
            clipPath: expanding.expanded
              ? "inset(0px 0px 0px 0px round 0px)"
              : `inset(${expanding.fromInset.top}px ${expanding.fromInset.right}px ${expanding.fromInset.bottom}px ${expanding.fromInset.left}px round 14px)`,
          }}
        >
          <Image
            src={expandingSlide.imageUrl}
            alt=""
            fill
            quality={80}
            unoptimized={expandingSlide.imageUrl.startsWith("/api/uploads/")}
            sizes="100vw"
            className="object-cover object-[50%_58%]"
          />
        </div>
      )}

      {/* Lighter scrims: protect the text without muddying the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 62% at 12% 82%, rgba(6,14,10,0.52) 0%, rgba(6,14,10,0.2) 55%, transparent 82%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[42%] sm:h-[28%] z-20 pointer-events-none bg-gradient-to-t from-black/75 via-black/30 to-transparent sm:from-black/45 sm:via-black/10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-16 z-20 pointer-events-none bg-gradient-to-b from-black/15 to-transparent"
      />

      {/* Foreground */}
      <div className="relative z-30 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-5 sm:pb-9 lg:pb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-7 lg:gap-10">
          {/* Text column: one left edge, clear vertical rhythm */}
          <div className="min-w-0 w-full max-w-[640px]">
            <div key={displayIndex} className="flex flex-col items-start">
              <div
                aria-hidden="true"
                className="w-9 sm:w-10 h-[3px] rounded-full bg-[#FDBA74] mb-2.5 sm:mb-4 animate-hero-reveal"
                style={{ animationDelay: "0ms" }}
              />

              {keyMetrics.length > 0 && (
                <div
                  className="mb-2 sm:mb-3 flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 text-[11px] sm:text-[13.5px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] leading-none text-[#FDBA74] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] animate-hero-reveal"
                  style={{ animationDelay: "40ms" }}
                >
                  {keyMetrics.map((metric, idx) => (
                    <span
                      key={`${metric}-${idx}`}
                      className="inline-flex items-center gap-2 sm:gap-3"
                    >
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="h-3 w-px bg-white/40"
                        />
                      )}
                      <span>{metric}</span>
                    </span>
                  ))}
                </div>
              )}

              <h1
                className="font-heading font-extrabold uppercase text-white text-[clamp(1.65rem,3.7vw,3.5rem)] leading-[1.06] tracking-[-0.015em] text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] animate-hero-reveal"
                style={{ animationDelay: "80ms" }}
              >
                {displaySlide.title}
              </h1>

              {displaySlide.subtitle?.trim() && (
                <p
                  className="mt-2 sm:mt-4 max-w-[52ch] text-[13px] sm:text-[16px] leading-[1.55] text-white/95 line-clamp-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] animate-hero-reveal"
                  style={{ animationDelay: "120ms" }}
                >
                  {displaySlide.subtitle}
                </p>
              )}

              <div
                className="mt-4 sm:mt-6 w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 animate-hero-reveal"
                style={{ animationDelay: "160ms" }}
              >
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] w-full sm:w-auto px-3.5 sm:px-7 py-2.5 sm:py-3.5 text-[12.5px] sm:text-[14px] font-semibold text-white whitespace-nowrap shadow-[0_10px_26px_rgba(244,119,22,0.4)] transition-colors active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span className="truncate">{primaryCtaLabel}</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                </Link>

                <Link
                  href={customizeHref}
                  className="inline-flex items-center justify-center rounded-full border border-white/55 bg-white/15 hover:bg-white/25 w-full sm:w-auto px-3.5 sm:px-7 py-2.5 sm:py-3.5 text-[12.5px] sm:text-[14px] font-semibold text-white whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Customize Trip
                </Link>
              </div>
            </div>

            {/* Trust bar: compact bar on mobile, pill on desktop */}
            <div className="mt-4 sm:mt-7 bg-black/50 backdrop-blur-xs border border-white/15 rounded-xl sm:rounded-full px-3 sm:px-4 py-2 w-full sm:w-auto inline-flex flex-wrap items-center justify-between sm:justify-start gap-x-2.5 sm:gap-x-3.5 gap-y-1.5 text-white">
              {trustStats?.tripadvisorUrl ? (
                <a
                  href={trustStats.tripadvisorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ratingLabel} (opens in a new tab)`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 hover:opacity-90 transition-opacity text-[11.5px] sm:text-[13px]"
                >
                  {trustInner}
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[13px]">
                  {trustInner}
                </span>
              )}

              <span aria-hidden="true" className="hidden sm:block h-3.5 w-px bg-white/25" />

              <Link
                href="/#client-reviews"
                className="inline-flex items-center gap-1.5 sm:gap-2 hover:opacity-90 transition-opacity"
              >
                <GoogleGlyph />
                <span className="text-[11.5px] sm:text-[13px] font-medium tracking-tight text-white">
                  Google 4.9 (389)
                </span>
              </Link>

              <span aria-hidden="true" className="hidden sm:block h-3.5 w-px bg-white/25" />

              <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[13px] font-medium text-white">
                <ShieldCheck
                  aria-hidden="true"
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#34d399] shrink-0"
                />
                <span>TAAN · NTB Licensed</span>
              </span>
            </div>
          </div>

          {/* Right column: controls + taller upcoming cards (cards hidden on mobile) */}
          {queuedIndices.length > 0 && (
            <div className="w-full lg:w-auto lg:mr-14 shrink-0">
              <div className="mb-0 lg:mb-3 flex items-center justify-between gap-3">
                <p
                  className="text-[12px] font-medium tabular-nums text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]"
                  aria-hidden="true"
                >
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(safeCount).padStart(2, "0")}
                </p>
                <div className="flex items-center gap-2">
                  {autoplayEnabled && (
                    <button
                      type="button"
                      onClick={() => setUserPaused((p) => !p)}
                      aria-label={
                        userPaused ? "Resume auto-advance" : "Pause auto-advance"
                      }
                      className={ctrlBtn}
                    >
                      {userPaused ? (
                        <Play aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Pause aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous expedition"
                    className={ctrlBtn}
                  >
                    <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next expedition"
                    className={ctrlBtn}
                  >
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                role="group"
                aria-label="Upcoming expeditions"
                className="hidden lg:flex items-end gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar py-1"
              >
                {queuedIndices.map((slideIdx) => {
                  const slide = slides[slideIdx];
                  if (!slide) return null;
                  const isSourceExpanding =
                    expanding !== null && expanding.slideIndex === slideIdx;
                  const isCustomUpload = slide.imageUrl.startsWith("/api/uploads/");
                  const cardEyebrow =
                    slide.altitude?.trim() || slide.duration?.trim() || "";

                  return (
                    <button
                      key={slide.id}
                      ref={(el) => {
                        if (el) cardRefs.current.set(slideIdx, el);
                        else cardRefs.current.delete(slideIdx);
                      }}
                      type="button"
                      aria-label={`View ${slide.title}`}
                      onClick={() => transitionTo(slideIdx)}
                      onPointerEnter={() => warmUp(slideIdx)}
                      onFocus={() => warmUp(slideIdx)}
                      className={`group relative shrink-0 snap-start w-[116px] sm:w-[156px] lg:w-[180px] xl:w-[200px] h-[132px] sm:h-[198px] lg:h-[244px] xl:h-[276px] rounded-[12px] sm:rounded-[14px] overflow-hidden shadow-[0_16px_36px_rgba(0,0,0,0.45)] ring-1 ring-white/25 hover:ring-white/55 focus-visible:ring-2 focus-visible:ring-white transition-[transform,opacity,box-shadow] duration-200 text-left cursor-pointer ${
                        isSourceExpanding
                          ? "opacity-0 pointer-events-none"
                          : "opacity-95 hover:opacity-100 hover:-translate-y-1"
                      }`}
                    >
                      <Image
                        src={slide.imageUrl}
                        alt=""
                        fill
                        unoptimized={isCustomUpload}
                        sizes="(min-width: 1280px) 200px, (min-width: 1024px) 180px, (min-width: 640px) 156px, 136px"
                        className="object-cover object-center"
                      />

                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-black/90 via-black/55 to-transparent"
                      />

                      <div className="relative z-10 h-full flex flex-col justify-end p-3 sm:p-3.5">
                        {cardEyebrow && (
                          <p className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FDBA74] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] mb-1">
                            {cardEyebrow}
                          </p>
                        )}
                        <p className="font-heading font-bold uppercase text-white text-[12.5px] sm:text-[13px] xl:text-[14px] leading-[1.15] line-clamp-3 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                          {slide.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}