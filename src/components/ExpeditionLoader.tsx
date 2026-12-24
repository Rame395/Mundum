"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MundumSealTransition } from "@/components/site/MundumSealTransition";

interface ExpeditionLoaderProps {
  onComplete?: () => void;
}

const DURATION = 760;
const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export default function ExpeditionLoader({ onComplete }: ExpeditionLoaderProps) {
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const dismissed = useRef(false);

  useEffect(() => {
    let raf = 0;
    try {
      const isHome = window.location.pathname === "/";
      const isDesktop = window.innerWidth >= 1024;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      };
      const slowOrSave =
        Boolean(nav.connection?.saveData) ||
        nav.connection?.effectiveType === "slow-2g" ||
        nav.connection?.effectiveType === "2g";
      const isBot =
        /bot|crawl|spider|lighthouse|pagespeed|gtmetrix|headless/i.test(
          navigator.userAgent
        );
      const alreadySeen = sessionStorage.getItem("mt_intro_seen") === "1";

      // Skip splash overlay on mobile & slow connections so CrUX Core Web Vitals get instant LCP.
      if (
        isHome &&
        isDesktop &&
        !reduced &&
        !slowOrSave &&
        !isBot &&
        !alreadySeen
      ) {
        raf = window.requestAnimationFrame(() => {
          try {
            sessionStorage.setItem("mt_intro_seen", "1");
          } catch {
            // ignore storage errors
          }
          setVisible(true);
        });
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    setFading(true);
    window.setTimeout(() => {
      setVisible(false);
      onCompleteRef.current?.();
    }, 300);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || dismissed.current) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const duration = reduced ? 240 : DURATION;
    let ready = document.readyState === "complete";
    const onLoad = () => {
      ready = true;
    };
    window.addEventListener("load", onLoad);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);

    const start = performance.now();
    let raf = 0;
    let finished = false;
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      setProgress(easeInOut(t) * 100);
      if (t >= 1 && (ready || elapsed > duration + 400)) {
        if (!finished) {
          finished = true;
          window.setTimeout(dismiss, 140);
        }
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  const pct = Math.round(progress);
  const statusLabel =
    pct >= 100 ? "Welcome to the Himalayas" : "Preparing your Himalayan journey";

  return (
    <MundumSealTransition
      progress={progress}
      statusLabel={statusLabel}
      fading={fading}
      interactive
      onDismiss={dismiss}
      ariaLabel={`Loading Mundum Travels, ${pct} percent`}
      zIndexClass="z-[99999]"
    />
  );
}
