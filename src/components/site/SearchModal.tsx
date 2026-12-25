"use client";

import {
  ArrowRight,
  Calendar,
  Compass,
  MapPin,
  Mountain,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SafeImage } from "@/components/site/SafeImage";
import { formatPriceUsd } from "@/lib/booking";
import type {
  DestinationRegionDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

interface SearchModalProps {
  onClose: () => void;
  trips: NavTripDTO[];
  regions: DestinationRegionDTO[];
  categories: TripCategoryDTO[];
}

type DurationFilter = "all" | "short" | "classic" | "extended";

const DURATION_OPTIONS: { id: DurationFilter; label: string }[] = [
  { id: "all", label: "Any Duration" },
  { id: "short", label: "1–7 Days" },
  { id: "classic", label: "8–14 Days" },
  { id: "extended", label: "15+ Days" },
];

function subscribeEmpty() {
  return () => {};
}

export function SearchModal({
  onClose,
  trips,
  regions,
  categories,
}: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isMounted = useSyncExternalStore(
    subscribeEmpty,
    () => true,
    () => false
  );
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // Focus input and lock background scroll while drawer is mounted
  useEffect(() => {
    if (!isMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMounted]);

  const regionChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const trip of trips) {
      if (trip.region) {
        counts.set(trip.region, (counts.get(trip.region) ?? 0) + 1);
      }
    }

    return regions
      .filter((r) => r.isActive !== false && (counts.get(r.slug) ?? 0) > 0)
      .map((r) => ({
        slug: r.slug,
        name: r.name,
        count: counts.get(r.slug) ?? 0,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [regions, trips]);

  const categoryChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const trip of trips) {
      for (const slug of trip.categories) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }
    return categories
      .filter((c) => c.isActive !== false && (counts.get(c.slug) ?? 0) > 0)
      .slice(0, 6)
      .map((c) => ({
        slug: c.slug,
        name: c.name,
        count: counts.get(c.slug) ?? 0,
      }));
  }, [categories, trips]);

  const regionNameMap = useMemo(
    () => new Map(regions.map((r) => [r.slug, r.name])),
    [regions]
  );

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);

    const pool = trips.filter((t) => {
      if (selectedRegion && t.region !== selectedRegion) return false;
      if (selectedCategory && !t.categories.includes(selectedCategory)) {
        return false;
      }
      if (durationFilter === "short" && t.days > 7) return false;
      if (durationFilter === "classic" && (t.days < 8 || t.days > 14)) {
        return false;
      }
      if (durationFilter === "extended" && t.days < 15) return false;
      return true;
    });

    if (tokens.length === 0) {
      return pool.slice(0, 8);
    }

    return pool
      .filter((t) => {
        const regionName = t.region ? regionNameMap.get(t.region) ?? "" : "";
        const catNames = t.categories
          .map((slug) => categoryNameMap.get(slug) ?? slug)
          .join(" ");
        const haystack = [
          t.name,
          t.area,
          regionName,
          t.region ?? "",
          t.country,
          catNames,
          `${t.days} days`,
          `${t.days}d`,
          `${t.maxAltitude}m`,
        ]
          .join(" ")
          .toLowerCase();

        return tokens.every((tok) => haystack.includes(tok));
      })
      .slice(0, 10);
  }, [
    query,
    selectedRegion,
    selectedCategory,
    durationFilter,
    trips,
    regionNameMap,
    categoryNameMap,
  ]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedRegion !== null ||
    selectedCategory !== null ||
    durationFilter !== "all";

  const resetAllFilters = () => {
    setQuery("");
    setSelectedRegion(null);
    setSelectedCategory(null);
    setDurationFilter("all");
    setHighlightedIndex(0);
    inputRef.current?.focus();
  };

  const safeHighlight =
    filteredTrips.length > 0
      ? Math.min(highlightedIndex, filteredTrips.length - 1)
      : -1;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (filteredTrips.length === 0) return;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev + 1 >= filteredTrips.length ? 0 : prev + 1
      );
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev - 1 < 0 ? filteredTrips.length - 1 : prev - 1
      );
    } else if (e.key === "Enter" && safeHighlight >= 0) {
      e.preventDefault();
      const chosen = filteredTrips[safeHighlight];
      if (chosen) {
        onClose();
        router.push(`/destinations/${chosen.slug}`);
      }
    }
  };

  if (!isMounted) return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mundum Travels expedition finder"
      onKeyDown={handleKeyDown}
      onMouseDown={(e) => {
        if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[100] flex items-start justify-center bg-[#1e1915]/60 backdrop-blur-sm px-3 sm:px-6 pt-3 sm:pt-10 pb-4 sm:pb-6"
    >
      <div
        ref={panelRef}
        className="w-full max-w-[960px] max-h-[90dvh] sm:max-h-[85vh] flex flex-col overflow-hidden rounded-[18px] sm:rounded-[22px] border border-[#DCE9E1] border-t-[4px] border-t-[#F47716] bg-[#F8FBF9] shadow-[0_32px_90px_-24px_rgba(30,25,21,0.48)]"
      >
        {/* Top Interactive Search Header */}
        <div className="border-b border-[#DCE9E1] bg-white px-3.5 sm:px-6 py-3.5 sm:py-4 space-y-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <label
              htmlFor="expedition-search-input"
              className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3 rounded-[13px] border-2 border-[#DCE9E1] bg-[#F4F9F6] focus-within:border-[#F47716] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#F47716]/15 px-3 sm:px-4 py-2 sm:py-2.5 transition-all cursor-text"
            >
              <Search className="h-4.5 w-4.5 shrink-0 text-[#F47716] stroke-[2.2]" />
              <input
                id="expedition-search-input"
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlightedIndex(0);
                }}
                placeholder="Search treks, peaks, regions, or days..."
                aria-label="Search treks, regions, activities, or days"
                className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[16px] font-medium text-[#1e1915] placeholder:font-normal placeholder:text-[#6b6258] focus:outline-none"
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    resetAllFilters();
                  }}
                  className="inline-flex items-center rounded-full bg-[#F4F9F6] hover:bg-[#F47716] px-2.5 py-1 text-[11px] font-semibold text-[#C94E12] hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}
            </label>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close expedition finder"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-[#DCE9E1] bg-[#F4F9F6] text-[#4a423a] hover:border-[#F47716] hover:bg-[#F47716] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Quick Duration Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b6258] shrink-0 mr-0.5">
              <Calendar className="h-3 w-3 text-[#F47716]" />
              Duration:
            </span>
            {DURATION_OPTIONS.map((opt) => {
              const active = durationFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDurationFilter(opt.id);
                    setHighlightedIndex(0);
                    inputRef.current?.focus();
                  }}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#F47716] text-white shadow-xs"
                      : "bg-[#F4F9F6] text-[#4a423a] border border-[#DCE9E1] hover:border-[#F47716] hover:text-[#1e1915]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Discovery Workspace: Unified Scroll on Mobile/Tablet, Split 2-Column on Desktop */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-12">
          {/* Left Filter Sidebar (Horizontal Pills on Mobile/Tablet, Vertical Sidebar on Desktop) */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#DCE9E1] bg-[#F4F9F6] p-3.5 sm:p-5 lg:overflow-y-auto space-y-4 sm:space-y-5 shrink-0">
            {regionChips.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#138443]">
                    By Region
                  </p>
                  {selectedRegion && (
                    <Link
                      href={`/destinations/region/${selectedRegion}`}
                      onClick={onClose}
                      className="text-[11px] font-semibold text-[#C94E12] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Region page</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>

                <div className="flex flex-nowrap lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:overflow-visible">
                  {regionChips.map((region) => {
                    const active = selectedRegion === region.slug;
                    return (
                      <button
                        key={region.slug}
                        type="button"
                        onClick={() => {
                          setSelectedRegion((prev) =>
                            prev === region.slug ? null : region.slug
                          );
                          setHighlightedIndex(0);
                          inputRef.current?.focus();
                        }}
                        className={`shrink-0 lg:shrink flex items-center justify-between gap-2 rounded-full lg:rounded-[10px] border px-3 py-1.5 lg:py-2 text-left text-[12px] lg:text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? "border-[#F47716] bg-[#F47716] text-white shadow-xs"
                            : "border-[#DCE9E1] bg-white text-[#1e1915] hover:border-[#F47716]/70"
                        }`}
                      >
                        <span className="truncate">{region.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                            active
                              ? "bg-white/25 text-white"
                              : "bg-[#F4F9F6] text-[#6b6258]"
                          }`}
                        >
                          {region.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {categoryChips.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#138443] mb-2">
                  By Experience
                </p>
                <div className="flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:overflow-visible">
                  {categoryChips.map((cat) => {
                    const active = selectedCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => {
                          setSelectedCategory((prev) =>
                            prev === cat.slug ? null : cat.slug
                          );
                          setHighlightedIndex(0);
                          inputRef.current?.focus();
                        }}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-[#138443] bg-[#138443] text-white"
                            : "border-[#DCE9E1] bg-white text-[#4a423a] hover:border-[#F47716] hover:text-[#1e1915]"
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`text-[10px] tabular-nums ${
                            active ? "text-white/80" : "text-[#6b6258]"
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* Right 2-Column Visual Trip Cards Showcase */}
          <div className="lg:col-span-8 p-3.5 sm:p-5 lg:overflow-y-auto bg-[#F8FBF9]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="inline-flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#F47716]" />
                <p className="text-[11.5px] font-bold uppercase tracking-[0.15em] text-[#1e1915]">
                  {hasActiveFilters
                    ? `Matching Expeditions (${filteredTrips.length})`
                    : "Popular Expeditions"}
                </p>
              </div>

              <Link
                href="/destinations"
                onClick={onClose}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C94E12] hover:text-[#138443] transition-colors"
              >
                <span>Explore all {trips.length} journeys</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {filteredTrips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredTrips.map((trip, idx) => {
                  const isHighlighted = idx === safeHighlight;
                  const regionLabel = trip.region
                    ? regionNameMap.get(trip.region) ?? trip.area
                    : trip.area;

                  return (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={onClose}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`group flex flex-col overflow-hidden rounded-[14px] border bg-white transition-all duration-200 ${
                        isHighlighted
                          ? "border-[#F47716] ring-2 ring-[#F47716]/25 shadow-[0_14px_30px_-16px_rgba(244,119,22,0.35)]"
                          : "border-[#DCE9E1] hover:border-[#F47716]"
                      }`}
                    >
                      {/* Card Image */}
                      <div className="relative h-28 w-full overflow-hidden bg-[#1e1915]">
                        <SafeImage
                          src={trip.image}
                          alt={trip.name}
                          fill
                          sizes="(min-width: 1024px) 280px, 90vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                        />
                        {trip.maxAltitude > 0 && (
                          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-xs border border-white/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-white tabular-nums">
                            <Mountain className="h-3 w-3 text-[#FDBA74]" />
                            {trip.maxAltitude.toLocaleString("en-US")}m
                          </span>
                        )}
                      </div>

                      {/* Card Details */}
                      <div className="p-3.5 flex flex-col flex-1">
                        <p className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#F47716] truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{regionLabel}</span>
                        </p>

                        <h3 className="mt-1 font-heading text-[14.5px] font-bold text-[#1e1915] group-hover:text-[#138443] leading-snug line-clamp-1 transition-colors">
                          {trip.name}
                        </h3>

                        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 text-[12px]">
                          <span className="font-medium text-[#6b6258] tabular-nums">
                            {trip.days} {trip.days === 1 ? "Day" : "Days"}
                          </span>

                          <span className="inline-flex items-center gap-1.5 font-heading font-bold text-[#138443] tabular-nums">
                            <span>
                              {formatPriceUsd(trip.price, trip.priceUsd)}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#F47716] transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 px-4 text-center rounded-[16px] border border-dashed border-[#DCE9E1] bg-[#F4F9F6]/60">
                <Compass className="h-7 w-7 text-[#F47716] mx-auto mb-2.5" />
                <p className="font-heading text-[15px] font-bold text-[#1e1915]">
                  No expeditions match those filters
                </p>
                <p className="mt-1 text-[12.5px] text-[#6b6258]">
                  Try &ldquo;Everest&rdquo;, &ldquo;Kailash&rdquo;,
                  &ldquo;Manaslu&rdquo;, or reset your filters to view all trips.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="rounded-full border border-[#DCE9E1] bg-white hover:border-[#F47716] px-4 py-1.5 text-[12px] font-semibold text-[#1e1915] cursor-pointer transition-colors"
                    >
                      Reset Filters
                    </button>
                  )}
                  <Link
                    href="/destinations"
                    onClick={onClose}
                    className="rounded-full bg-[#F47716] hover:bg-[#C94E12] px-4 py-1.5 text-[12px] font-semibold text-white transition-colors"
                  >
                    Browse All Trips
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mundum Travels Footer */}
        <div className="hidden sm:flex items-center justify-between border-t border-[#DCE9E1] bg-[#F4F9F6] px-5 py-2.5 text-[11px] text-[#6b6258]">
          <div className="flex items-center gap-4">
            <span>
              <kbd className="rounded border border-[#DCE9E1] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#1e1915]">
                ↑↓
              </kbd>{" "}
              select
            </span>
            <span>
              <kbd className="rounded border border-[#DCE9E1] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#1e1915]">
                Enter
              </kbd>{" "}
              open trip
            </span>
            <span>
              <kbd className="rounded border border-[#DCE9E1] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#1e1915]">
                Esc
              </kbd>{" "}
              close
            </span>
          </div>
          <span className="font-medium text-[#4a423a]">
            Mundum Travels · Licensed Himalayan Expeditions
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
