"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  Mountain,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { JournalPostDTO } from "@/lib/types";
import { trackNewsletterSignup } from "@/lib/analytics";
import { SafeImage } from "@/components/site/SafeImage";
import { normalizeImageSrc } from "@/lib/image-src";

function formatPublishedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}

function getAuthorInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function BlogCoverInner({
  src,
  alt,
  category,
  readingTimeMin,
  priority = false,
}: {
  src: string;
  alt: string;
  category: string;
  readingTimeMin: number;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src.trim() || failed) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0B3D20] via-[#138443] to-[#138443] flex flex-col items-center justify-center p-6 text-center select-none">
        <Mountain
          className="h-10 w-10 text-[#FDBA74]/60 mb-3 transition-transform duration-700 group-hover:scale-110"
          aria-hidden="true"
        />
        <span className="font-heading text-lg sm:text-xl font-bold uppercase tracking-wider text-white/85">
          {category}
        </span>
        <span className="mt-1 text-xs font-medium text-[#FDBA74]">
          {readingTimeMin} min read
        </span>
      </div>
    );
  }

  return (
    <SafeImage
      src={normalizeImageSrc(src, "/images/trips/hero-ama-dablam.jpg")}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      priority={priority}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
    />
  );
}

function BlogCoverMedia(props: {
  src: string;
  alt: string;
  category: string;
  readingTimeMin: number;
  priority?: boolean;
}) {
  return <BlogCoverInner key={props.src} {...props} />;
}

const SPO2_LEVELS = [
  {
    altitude: "1,400m · Kathmandu",
    spo2: "98% SpO₂",
    percent: 98,
    note: "Sea-level baseline",
    gradient: "linear-gradient(90deg, #138443, #138443)",
    tone: "text-[#138443]",
  },
  {
    altitude: "3,440m · Namche Bazaar",
    spo2: "88% – 92% SpO₂",
    percent: 90,
    note: "Compulsory rest stop",
    gradient: "linear-gradient(90deg, #138443, #F47716)",
    tone: "text-[#138443]",
  },
  {
    altitude: "4,410m · Dingboche",
    spo2: "80% – 85% SpO₂",
    percent: 82,
    note: "Second acclimatization stage",
    gradient: "linear-gradient(90deg, #F47716, #C94E12)",
    tone: "text-[#C94E12]",
  },
  {
    altitude: "5,164m · Gorak Shep",
    spo2: "75% – 80% SpO₂",
    percent: 77,
    note: "Gamow bag & O₂ standby",
    gradient: "linear-gradient(90deg, #C94E12, #b91c1c)",
    tone: "text-[#b91c1c]",
  },
];

function AltitudeSpo2MeterCard() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      id="physiology-guide"
      className="scroll-mt-28 rounded-[18px] border border-[#DCE9E1] bg-[#F8FBF9] p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[#DCE9E1] pb-3.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C94E12]">
            Field Telemetry
          </span>
          <h3 className="font-heading text-lg font-bold text-[#1e1915] mt-0.5">
            Altitude vs. O₂ Saturation
          </h3>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white border border-[#DCE9E1] text-[#138443]">
          <Activity className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      </div>

      <div className="space-y-3">
        {SPO2_LEVELS.map((row, idx) => (
          <div
            key={row.altitude}
            className="rounded-xl border border-[#DCE9E1]/75 bg-white p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1e1915]">
                {row.altitude}
              </span>
              <span className={`font-bold tabular-nums ${row.tone}`}>
                {row.spo2}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F9F6]">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: inView ? `${row.percent}%` : "0%",
                  transitionDelay: `${idx * 110}ms`,
                  background: row.gradient,
                }}
              />
            </div>
            <p className="text-[10.5px] font-medium text-[#6b6258]">{row.note}</p>
          </div>
        ))}
      </div>

      <Link
        href="/contact"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
      >
        <span>Consult Field Operations</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function JournalClient({ stories }: { stories: JournalPostDTO[] }) {
  const [activeStory, setActiveStory] = useState<JournalPostDTO | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStory]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const story of stories) {
      const cat = story.category.trim() || "Field Dispatch";
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      if (
        selectedCategory !== "All" &&
        (story.category.trim() || "Field Dispatch") !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        story.subtitle.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q) ||
        story.authorName.toLowerCase().includes(q) ||
        story.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [stories, selectedCategory, searchQuery]);

  const showSpotlight =
    selectedCategory === "All" && !searchQuery.trim() && stories.length > 0;

  const featuredStory = useMemo(() => {
    if (!showSpotlight) return null;
    return stories.find((s) => s.isFeatured) ?? stories[0] ?? null;
  }, [showSpotlight, stories]);

  const gridStories = useMemo(() => {
    if (!featuredStory) return filteredStories;
    return filteredStories.filter((s) => s.id !== featuredStory.id);
  }, [filteredStories, featuredStory]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriberEmail.trim()) return;
    setSubmitting(true);
    setSubscribeError("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: subscriberEmail.trim(),
          source: "journal",
          website,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setSubscribeError(json.error || "Unable to subscribe right now.");
        return;
      }
      trackNewsletterSignup("journal");
      setSubscribeSuccess(true);
      setSubscriberEmail("");
    } catch {
      setSubscribeError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1e1915] flex flex-col w-full">
      {/* 1. Full-Clarity Panoramic Mountain Hero (Photo at 100% Clarity) */}
      <section className="relative min-h-[420px] sm:min-h-[480px] flex flex-col justify-end overflow-hidden bg-[#0B3D20] text-white">
        <Image
          src="/images/trips/hero-ama-dablam.jpg"
          alt="Ama Dablam and Khumbu ridges at golden hour"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Subtle Top Navbar Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent"
        />

        {/* Bottom Text Legibility Scrim — keeps upper mountain sky crisp & vivid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/82 via-black/45 to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-10 sm:pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-white/85 drop-shadow"
            >
              <Link href="/" className="hover:text-[#FDBA74] transition-colors">
                Home
              </Link>
              <span className="text-white/45">/</span>
              <span className="font-semibold text-[#FDBA74]">
                Field Journal &amp; Blog
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 backdrop-blur-xs px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FDBA74]">
              <span className="h-2 w-2 rounded-full bg-[#FDBA74] animate-pulse" />
              <span>Mundum Field Journal · Himalayan Dispatches</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
              Stories, Trail Reports &amp;{" "}
              <span className="text-[#FDBA74]">Mountain Wisdom</span>
            </h1>

            <p className="text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed drop-shadow">
              Route intelligence, acclimatization medicine, seasonal pass
              briefings, and dispatches written by our Kathmandu Sherpa leads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-white/90 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-xs border border-white/20 px-3.5 py-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[#FDBA74]" />
              {stories.length}{" "}
              {stories.length === 1 ? "Article" : "Articles"}
            </span>
            <a
              href="#physiology-guide"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-4 py-1.5 text-white transition-colors"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Altitude Telemetry</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Magazine Broadsheet Layout (8-col Editorial Stream + 4-col Sticky Utility Rail) */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 8 Columns: Cover Story + 2-Column Editorial Feed */}
          <div className="lg:col-span-8 space-y-10 min-w-0">
            {featuredStory && (
              <article className="group rounded-[20px] overflow-hidden bg-white border border-[#DCE9E1] shadow-sm hover:border-[#138443] hover:shadow-xl transition-all duration-300">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4F9F6]">
                  <BlogCoverMedia
                    src={featuredStory.image}
                    alt={featuredStory.title}
                    category={featuredStory.category}
                    readingTimeMin={featuredStory.readingTimeMin}
                    priority
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      Lead Dispatch
                    </span>
                    <span className="rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-[#138443]">
                      {featuredStory.category}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center gap-3 text-xs font-medium text-white/90">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#FDBA74]" />
                      {formatPublishedDate(featuredStory.publishedAt)}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#FDBA74]" />
                      {featuredStory.readingTimeMin} min read
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915] group-hover:text-[#138443] transition-colors leading-[1.16]">
                    <Link href={`/journal/${featuredStory.slug}`}>
                      {featuredStory.title}
                    </Link>
                  </h2>

                  {featuredStory.subtitle && (
                    <p className="text-sm sm:text-base font-medium italic text-[#4a423a]">
                      {featuredStory.subtitle}
                    </p>
                  )}

                  <p className="text-sm text-[#4a423a] leading-relaxed line-clamp-3">
                    {featuredStory.excerpt || featuredStory.description}
                  </p>

                  <div className="pt-4 border-t border-[#F4F9F6] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 shrink-0 rounded-full bg-[#F4F9F6] border border-[#DCE9E1] text-[#138443] font-heading font-bold text-xs grid place-items-center">
                        {getAuthorInitials(featuredStory.authorName)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#1e1915]">
                          {featuredStory.authorName}
                        </p>
                        <p className="text-[11px] text-[#6b6258]">
                          {featuredStory.authorRole}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveStory(featuredStory)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9E1] bg-[#F8FBF9] hover:border-[#138443] px-4 py-2 text-xs font-semibold text-[#138443] transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                      <Link
                        href={`/journal/${featuredStory.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors"
                      >
                        <span>Read Story</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Editorial Articles Header */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE9E1] pb-3.5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C94E12]">
                  {selectedCategory === "All" && !searchQuery.trim()
                    ? "Latest Dispatches"
                    : "Filtered Dispatches"}
                </span>
                <h2 className="font-heading text-2xl font-bold text-[#1e1915] mt-0.5">
                  {selectedCategory === "All"
                    ? "All Field Notes & Trail Reports"
                    : `${selectedCategory} Dispatches`}
                </h2>
              </div>
              <p className="text-xs font-semibold text-[#138443]">
                Showing {filteredStories.length}{" "}
                {filteredStories.length === 1 ? "article" : "articles"}
              </p>
            </div>

            {filteredStories.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-[#DCE9E1] bg-[#F8FBF9] p-12 text-center space-y-4">
                <p className="font-heading text-2xl font-bold text-[#1e1915]">
                  No articles match your search
                </p>
                <p className="text-sm text-[#4a423a] max-w-md mx-auto">
                  Try another keyword or clear your category filter to view all
                  Himalayan expedition journals.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                >
                  Clear Search &amp; Filters
                </button>
              </div>
            ) : gridStories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {gridStories.map((story) => (
                  <article
                    key={story.id}
                    id={story.slug}
                    className="group rounded-[18px] bg-white border border-[#DCE9E1] shadow-2xs hover:border-[#138443] hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <Link
                        href={`/journal/${story.slug}`}
                        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#F4F9F6]"
                      >
                        <BlogCoverMedia
                          src={story.image}
                          alt={story.title}
                          category={story.category}
                          readingTimeMin={story.readingTimeMin}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="rounded-full bg-white/95 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#138443]">
                            {story.category}
                          </span>
                          <span className="rounded-full bg-[#0B3D20]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {story.readingTimeMin} min
                          </span>
                        </div>
                      </Link>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-[#6b6258]">
                          <span>{formatPublishedDate(story.publishedAt)}</span>
                          <span>·</span>
                          <span className="truncate">{story.authorName}</span>
                        </div>
                        <h3 className="font-heading text-lg font-bold text-[#1e1915] group-hover:text-[#138443] transition-colors leading-snug line-clamp-2">
                          <Link href={`/journal/${story.slug}`}>
                            {story.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-[#4a423a] leading-relaxed line-clamp-2">
                          {story.excerpt || story.subtitle || story.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#F4F9F6] bg-[#F8FBF9]/60 flex items-center justify-between gap-3">
                      <Link
                        href={`/journal/${story.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#138443] group-hover:text-[#138443]"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveStory(story)}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DCE9E1] hover:border-[#138443] px-3 py-1 text-[11px] font-semibold text-[#138443] cursor-pointer"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Preview</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right 4 Columns: Sticky Editorial Sidebar Rail */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Search & Topics Directory */}
            <div className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 space-y-4 shadow-2xs">
              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#6b6258] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, trails, tags..."
                  className="w-full rounded-full border border-[#DCE9E1] bg-[#F8FBF9] pl-10 pr-9 py-2.5 text-xs text-[#1e1915] placeholder:text-[#8c8175] focus:border-[#138443] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear article search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6258] hover:text-[#1e1915] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b6258] px-1">
                  Topics Directory
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === "All"
                      ? "bg-[#138443] text-white"
                      : "bg-[#F8FBF9] text-[#1e1915] hover:bg-[#F4F9F6]"
                  }`}
                >
                  <span>All Dispatches</span>
                  <span className="tabular-nums opacity-85">{stories.length}</span>
                </button>
                {categoryCounts.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategory === cat.name
                        ? "bg-[#138443] text-white"
                        : "bg-[#F8FBF9] text-[#4a423a] hover:bg-[#F4F9F6] hover:text-[#138443]"
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="tabular-nums opacity-85">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* SpO2 Telemetry Guide */}
            <AltitudeSpo2MeterCard />

            {/* Newsletter Card */}
            <div className="rounded-[18px] bg-[#0B3D20] text-white p-6 space-y-4 border border-[#138443]">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#FDBA74]">
                Monthly Trail Chronicles
              </span>
              <h3 className="font-heading text-xl font-bold leading-snug">
                Seasonal Weather &amp; Pass Advisories
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Receive monthly Himalayan trail reports and departure updates
                from our Kathmandu desk.
              </p>

              {subscribeSuccess ? (
                <div className="rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-xs font-semibold text-[#FDBA74]">
                  ✓ You are subscribed to Mundum Field Chronicles.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2.5">
                  <input
                    aria-hidden="true"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
                  />
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={subscriberEmail}
                    onChange={(e) => setSubscriberEmail(e.target.value)}
                    className="w-full rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs text-white placeholder:text-white/55 focus:border-[#FDBA74] focus:outline-none"
                  />
                  {subscribeError && (
                    <p className="text-xs font-medium text-red-300">
                      {subscribeError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#F47716] hover:bg-[#C94E12] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? "Subscribing..." : "Subscribe"}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Quick-Preview Modal */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={() => setActiveStory(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-blog-scale-in bg-white rounded-[22px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto border border-[#DCE9E1]"
          >
            <button
              onClick={() => setActiveStory(null)}
              type="button"
              aria-label="Close article preview"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F4F9F6] hover:bg-[#DCE9E1] flex items-center justify-center text-[#138443] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <div className="pr-10 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-[#F4F9F6] border border-[#DCE9E1] px-2.5 py-0.5 text-[#138443]">
                  {activeStory.category}
                </span>
                <span className="text-[#4a423a]">
                  {formatPublishedDate(activeStory.publishedAt)}
                </span>
                <span aria-hidden="true" className="text-[#DCE9E1]">
                  ·
                </span>
                <span className="text-[#4a423a]">
                  {activeStory.readingTimeMin} min read
                </span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915] leading-tight">
                {activeStory.title}
              </h2>

              {activeStory.subtitle && (
                <p className="text-sm sm:text-base italic text-[#4a423a]">
                  {activeStory.subtitle}
                </p>
              )}
            </div>

            {activeStory.image?.trim() && (
              <div className="relative h-56 sm:h-64 rounded-[16px] overflow-hidden border border-[#DCE9E1]">
                <BlogCoverMedia
                  src={activeStory.image}
                  alt={activeStory.title}
                  category={activeStory.category}
                  readingTimeMin={activeStory.readingTimeMin}
                />
              </div>
            )}

            <p className="text-sm sm:text-base text-[#4a423a] leading-relaxed">
              {activeStory.excerpt || activeStory.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F4F9F6]">
              <Link
                href={`/journal/${activeStory.slug}`}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] py-3 px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-xs"
              >
                <span>Open Full Article</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                onClick={() => setActiveStory(null)}
                type="button"
                className="rounded-full border border-[#DCE9E1] bg-white hover:bg-[#F8FBF9] px-5 py-3 text-xs font-semibold text-[#1e1915] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
