"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  LayoutGrid,
  List,
  MapPin,
  Mountain,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { LoadMoreTripsGrid } from "@/components/destinations/LoadMoreTripsGrid";
import { SafeImage } from "@/components/site/SafeImage";
import { formatPriceUsd, nprToUsd } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

type SortMode = "recommended" | "duration-asc" | "price-asc" | "altitude-desc";
type ViewMode = "grid" | "list";

const SEASON_FILTERS: { id: string; label: string; months: number[] }[] = [
  { id: "all", label: "All Seasons", months: [] },
  { id: "spring", label: "Spring (Mar–May)", months: [3, 4, 5] },
  { id: "autumn", label: "Autumn (Sep–Nov)", months: [9, 10, 11] },
  { id: "winter", label: "Winter (Dec–Feb)", months: [12, 1, 2] },
  { id: "summer", label: "Summer (Jun–Aug)", months: [6, 7, 8] },
];

function PaginatedListTrips({ trips }: { trips: TripDTO[] }) {
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(trips.length / pageSize));
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement | null>(null);

  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visible = trips.slice(startIdx, startIdx + pageSize);

  const goToPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    if (clamped === safePage) return;
    setPage(clamped);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={topRef} className="space-y-6 scroll-mt-28">
      <div className="space-y-3.5">
        {visible.map((trip) => (
          <Link
            key={trip.slug}
            href={`/destinations/${trip.slug}`}
            className="group grid grid-cols-1 md:grid-cols-12 items-center gap-4 sm:gap-5 rounded-[16px] border border-[#cde4d6] hover:border-[#208048] bg-white p-3.5 sm:p-4 shadow-[0_10px_28px_-20px_rgba(27,86,74,0.2)] hover:shadow-[0_18px_36px_-18px_rgba(32,128,72,0.25)] transition-all duration-200"
          >
            <div className="md:col-span-4 lg:col-span-3 relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#13382c]">
              <SafeImage
                src={trip.image}
                alt={trip.name}
                fill
                sizes="(min-width: 768px) 260px, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="md:col-span-5 lg:col-span-6 space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
                <span className="inline-flex items-center gap-1 text-[#d4943a]">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>{trip.area}</span>
                </span>
                <span className="rounded-full bg-[#eaf6ef] px-2.5 py-0.5 text-[10px] font-semibold text-[#1b564a]">
                  {trip.difficulty}
                </span>
              </div>

              <h3 className="font-heading font-bold text-[18px] sm:text-[19px] text-[#1e1915] group-hover:text-[#208048] leading-snug transition-colors">
                {trip.name}
              </h3>

              <p className="text-[13px] text-[#4a423a] line-clamp-2 leading-relaxed">
                {trip.tagline}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#1b564a] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#208048]" />
                  {trip.days} {trip.days === 1 ? "Day" : "Days"}
                </span>
                {trip.maxAltitude > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mountain className="h-3.5 w-3.5 text-[#d4943a]" />
                    {trip.maxAltitude.toLocaleString("en-US")} m max
                  </span>
                )}
              </div>
            </div>

            <div className="md:col-span-3 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 md:border-l border-[#dfeee5] md:pl-5 tabular-nums">
              <div className="md:text-right">
                <span className="block text-[10.5px] font-medium uppercase tracking-wider text-[#6b6258]">
                  From per person
                </span>
                <span className="font-heading font-extrabold text-[20px] text-[#208048]">
                  {formatPriceUsd(trip.price, trip.priceUsd)}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf6ef] group-hover:bg-[#d4943a] px-4 py-2 text-xs font-bold text-[#1b564a] group-hover:text-white transition-colors">
                <span>View Trip</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#dfeee5]"
        >
          <p className="text-xs font-medium text-[#6b6258] tabular-nums">
            Showing{" "}
            <span className="font-semibold text-[#1e1915]">
              {startIdx + 1}–{Math.min(startIdx + pageSize, trips.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#1e1915]">{trips.length}</span>{" "}
            journeys
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex items-center gap-1 rounded-full border border-[#cde4d6] bg-white hover:border-[#208048] disabled:opacity-45 disabled:pointer-events-none px-3.5 py-2 text-xs font-semibold text-[#1e1915] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => goToPage(p)}
                aria-current={p === safePage ? "page" : undefined}
                className={`min-w-[36px] h-9 rounded-full px-3 text-xs font-bold tabular-nums transition-all cursor-pointer ${
                  p === safePage
                    ? "bg-[#208048] text-white shadow-sm"
                    : "border border-[#cde4d6] bg-white text-[#1e1915] hover:border-[#d4943a]"
                }`}
              >
                {p}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex items-center gap-1 rounded-full border border-[#cde4d6] bg-white hover:border-[#208048] disabled:opacity-45 disabled:pointer-events-none px-3.5 py-2 text-xs font-semibold text-[#1e1915] cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export function TaxonomyTripsExplorer({
  title,
  trips,
}: {
  title: string;
  trips: TripDTO[];
}) {
  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const difficultyOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const trip of trips) {
      if (trip.difficulty?.trim()) {
        unique.add(trip.difficulty.trim());
      }
    }
    return ["all", ...Array.from(unique)];
  }, [trips]);

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    const activeSeason = SEASON_FILTERS.find((s) => s.id === seasonFilter);
    const monthSet =
      activeSeason && activeSeason.months.length > 0
        ? new Set(activeSeason.months)
        : null;

    const list = trips.filter((t) => {
      if (
        difficultyFilter !== "all" &&
        t.difficulty.trim().toLowerCase() !== difficultyFilter.toLowerCase()
      ) {
        return false;
      }
      if (monthSet && !(t.seasonMonths ?? []).some((m) => monthSet.has(m))) {
        return false;
      }
      if (tokens.length > 0) {
        const haystack = [
          t.name,
          t.area,
          t.region ?? "",
          t.difficulty,
          t.tagline,
          `${t.days} days`,
        ]
          .join(" ")
          .toLowerCase();
        if (!tokens.every((tok) => haystack.includes(tok))) {
          return false;
        }
      }
      return true;
    });

    if (sortMode === "duration-asc") {
      return [...list].sort((a, b) => a.days - b.days);
    }
    if (sortMode === "price-asc") {
      return [...list].sort(
        (a, b) =>
          nprToUsd(a.price, a.priceUsd) - nprToUsd(b.price, b.priceUsd)
      );
    }
    if (sortMode === "altitude-desc") {
      return [...list].sort((a, b) => b.maxAltitude - a.maxAltitude);
    }
    return list;
  }, [trips, query, difficultyFilter, seasonFilter, sortMode]);

  const hasFilters =
    Boolean(query.trim()) ||
    difficultyFilter !== "all" ||
    seasonFilter !== "all" ||
    sortMode !== "recommended";

  const resetFilters = () => {
    setQuery("");
    setDifficultyFilter("all");
    setSeasonFilter("all");
    setSortMode("recommended");
  };

  return (
    <div className="space-y-7">
      {/* Interactive Filter, Sort & View Toolbar */}
      <div className="rounded-[18px] border border-[#cde4d6] bg-[#f6fbf8] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Inline Search Box */}
          <label
            htmlFor="taxonomy-filter-search"
            className="flex-1 flex items-center gap-2.5 rounded-[12px] border border-[#cde4d6] bg-white focus-within:border-[#208048] focus-within:ring-2 focus-within:ring-[#208048]/15 px-3.5 py-2.5 transition-all cursor-text"
          >
            <Search className="h-4 w-4 text-[#208048] shrink-0" />
            <input
              id="taxonomy-filter-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter within ${title} (e.g., Everest, Pass, Heli, 7 days)...`}
              className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#1e1915] placeholder:text-[#6b6258] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setQuery("");
                }}
                aria-label="Clear search filter"
                className="text-[#6b6258] hover:text-[#1e1915] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          {/* Sort Selector + Grid/List View Toggle */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <label
                htmlFor="taxonomy-sort-select"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a423a]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#d4943a]" />
                <span>Sort:</span>
              </label>
              <select
                id="taxonomy-sort-select"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-[10px] border border-[#cde4d6] bg-white px-3 py-2 text-[13px] font-semibold text-[#1e1915] focus:border-[#208048] focus:outline-none cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="duration-asc">Shortest Duration</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="altitude-desc">Highest Elevation</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="View layout"
              className="inline-flex items-center rounded-[10px] border border-[#cde4d6] bg-white p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#208048] text-white"
                    : "text-[#4a423a] hover:text-[#1e1915]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#208048] text-white"
                    : "text-[#4a423a] hover:text-[#1e1915]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Season & Difficulty Pills Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-[#dfeee5]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1b564a] mr-1">
              <SlidersHorizontal className="h-3 w-3 text-[#d4943a]" />
              Season:
            </span>
            {SEASON_FILTERS.map((s) => {
              const active = seasonFilter === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeasonFilter(s.id)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#d4943a] text-white shadow-xs"
                      : "bg-white border border-[#cde4d6] text-[#4a423a] hover:border-[#208048] hover:text-[#1b564a]"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {difficultyOptions.length > 2 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1b564a] mr-1">
                Grade:
              </span>
              {difficultyOptions.map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#208048] text-white shadow-xs"
                        : "bg-white border border-[#cde4d6] text-[#4a423a] hover:border-[#208048] hover:text-[#1b564a]"
                    }`}
                  >
                    {diff === "all" ? "All Grades" : diff}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Match Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a423a]">
          <span className="tabular-nums">
            Found{" "}
            <strong className="font-semibold text-[#1e1915]">
              {filteredTrips.length}
            </strong>{" "}
            {filteredTrips.length === 1 ? "route" : "routes"}
            {hasFilters ? ` (filtered from ${trips.length})` : ""}
          </span>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#b3751e] hover:text-[#208048] underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Display with Numbered Pagination */}
      {filteredTrips.length > 0 ? (
        viewMode === "grid" ? (
          <LoadMoreTripsGrid
            key={`grid-${query}-${difficultyFilter}-${seasonFilter}-${sortMode}`}
            trips={filteredTrips}
            initialCount={9}
            withReveal={false}
          />
        ) : (
          <PaginatedListTrips
            key={`list-${query}-${difficultyFilter}-${seasonFilter}-${sortMode}`}
            trips={filteredTrips}
          />
        )
      ) : (
        <div className="rounded-[20px] border border-dashed border-[#cde4d6] bg-[#eaf6ef]/65 p-10 text-center space-y-3">
          <Compass className="h-8 w-8 text-[#208048] mx-auto" />
          <h3 className="font-heading font-bold text-xl text-[#1e1915]">
            No routes match those filters
          </h3>
          <p className="text-sm text-[#4a423a] max-w-md mx-auto">
            Try clearing your season or difficulty filters to explore all{" "}
            {trips.length} departures in {title}.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
