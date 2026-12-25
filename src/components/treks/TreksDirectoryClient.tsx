"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Backpack,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  GitFork,
  HeartPulse,
  LayoutGrid,
  Mountain,
  MountainSnow,
  Plus,
  Search,
  SearchX,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import type { TrekRouteDTO } from "@/lib/types";
import AnimatedElevationGraph from "@/components/AnimatedElevationGraph";
import { SafeImage } from "@/components/site/SafeImage";
import { normalizeImageSrc } from "@/lib/image-src";

type FilterType = "all" | "under4000" | "highpass" | "spring" | "autumn";
type SortMode = "highest" | "duration" | "name";
type ViewMode = "cards" | "table";

function difficultyBadgeClass(difficulty: string): string {
  const lower = difficulty.toLowerCase();
  if (lower.includes("moderate")) {
    return "bg-[#F4F9F6] border border-[#DCE9E1] text-[#138443]";
  }
  if (lower.includes("strenuous") || lower.includes("challenging")) {
    return "bg-[#FFF6EE] border border-[#FCD9B6] text-[#C94E12]";
  }
  return "bg-rose-50 border border-rose-200 text-rose-800";
}

function difficultyDotClass(difficulty: string): string {
  const lower = difficulty.toLowerCase();
  if (lower.includes("moderate")) return "bg-[#138443]";
  if (lower.includes("strenuous") || lower.includes("challenging")) {
    return "bg-[#F47716]";
  }
  return "bg-rose-600";
}

export function TreksDirectoryClient({ treks }: { treks: TrekRouteDTO[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentFilter, setCurrentFilter] = useState<FilterType>("all");
  const [sortMode, setSortMode] = useState<SortMode>("highest");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [comparedTrekIds, setComparedTrekIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    if (!showCompareModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCompareModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCompareModal]);

  const filteredAndSortedTreks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = treks.filter((trek) => {
      const matchesQuery =
        !query ||
        trek.name.toLowerCase().includes(query) ||
        trek.range.toLowerCase().includes(query) ||
        trek.region.toLowerCase().includes(query) ||
        trek.district.toLowerCase().includes(query);

      let matchesFilter = true;
      if (currentFilter === "under4000") {
        matchesFilter = trek.highestPoint < 4000;
      } else if (currentFilter === "highpass") {
        matchesFilter = trek.highestPoint >= 5000;
      } else if (currentFilter === "spring") {
        matchesFilter = trek.season.toLowerCase().includes("spring");
      } else if (currentFilter === "autumn") {
        matchesFilter = trek.season.toLowerCase().includes("autumn");
      }

      return matchesQuery && matchesFilter;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "highest") return b.highestPoint - a.highestPoint;
      if (sortMode === "duration") return a.duration - b.duration;
      if (sortMode === "name") return a.name.localeCompare(b.name);
      return 0;
    });
  }, [treks, searchQuery, currentFilter, sortMode]);

  const maxElevation =
    treks.length > 0 ? Math.max(...treks.map((t) => t.highestPoint)) : 0;

  const toggleCompare = (id: string) => {
    setComparedTrekIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setCurrentFilter("all");
    setSortMode("highest");
  };

  const comparedTreks = treks.filter((t) => comparedTrekIds.includes(t.id));

  const getTrekHref = (trek: TrekRouteDTO) =>
    trek.linkedTripSlug
      ? `/destinations/${trek.linkedTripSlug}`
      : `/route/${trek.slug}`;

  return (
    <div className="min-h-screen bg-white text-[#1e1915] flex flex-col w-full">
      {/* 1. Full-Clarity Panoramic Himalayan Hero (Zero Dark Wash) */}
      <section className="relative min-h-[390px] sm:min-h-[450px] flex flex-col justify-end overflow-hidden bg-[#0B3D20] text-white">
        <SafeImage
          src="/images/trips/manaslu.jpg"
          alt="Trekkers walking a stone Himalayan trail past a chorten toward snow-capped peaks in Nepal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_38%]"
        />

        {/* Top Navbar Protection Scrim Only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent"
        />

        {/* Bottom Text Legibility Scrim — keeps snow peaks vibrant & clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/82 via-black/42 to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3.5 max-w-3xl">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-white/85 drop-shadow"
            >
              <Link href="/" className="hover:text-[#FDBA74] transition-colors">
                Home
              </Link>
              <span className="text-white/45">/</span>
              <span className="font-semibold text-[#FDBA74]">
                Himalayan Trekking Routes
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 backdrop-blur-xs px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FDBA74]">
              <Compass className="h-3.5 w-3.5" />
              <span>Mundum Trail Directory · Classic &amp; High Passes</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
              Himalayan{" "}
              <span className="text-[#FDBA74]">Trekking Routes</span>
            </h1>

            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl drop-shadow">
              Inspect route elevation profiles, pass grades, durations, and
              starting trailheads side-by-side across Nepal&apos;s alpine ranges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/destinations"
              className="inline-flex items-center gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-sm"
            >
              <GitFork className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Explore Guided Packages</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Docked Quick-Stats & View Switcher Strip */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-7">
        <div className="rounded-[18px] border border-[#DCE9E1] bg-white px-5 py-4 shadow-[0_20px_45px_-22px_rgba(19,56,44,0.28)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#F4F9F6] text-[#138443]">
                <MountainSnow className="h-4 w-4" />
              </span>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6b6258]">
                  Cataloged Trails
                </span>
                <span className="font-heading font-bold text-[#1e1915]" id="trekCounter">
                  {filteredAndSortedTreks.length} of {treks.length} routes
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 border-l border-[#DCE9E1] pl-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FFF6EE] text-[#C94E12]">
                <Mountain className="h-4 w-4" />
              </span>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6b6258]">
                  Max Ceiling
                </span>
                <span className="font-heading font-bold text-[#1e1915] tabular-nums">
                  {maxElevation > 0
                    ? `${maxElevation.toLocaleString("en-US")} m`
                    : "5,545 m"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Cards / Table Switcher */}
            <div className="inline-flex rounded-full border border-[#DCE9E1] bg-[#F8FBF9] p-1">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-[#138443] text-white"
                    : "text-[#4a423a] hover:text-[#138443]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#138443] text-white"
                    : "text-[#4a423a] hover:text-[#138443]"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table</span>
              </button>
            </div>

            <button
              onClick={() => setShowCompareModal(true)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                comparedTrekIds.length > 0
                  ? "bg-[#F47716] text-white hover:bg-[#C94E12]"
                  : "bg-[#F4F9F6] border border-[#DCE9E1] text-[#138443] hover:border-[#138443]"
              }`}
              type="button"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Compare ({comparedTrekIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Two-Column Directory Explorer (Left Sticky Filter Rail + Right Visual Grid/Table) */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 pb-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left 3 Columns: Sticky Search & Filter Rail */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-[18px] border border-[#DCE9E1] bg-[#F8FBF9] p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-[#1e1915]">
                  Filter Routes
                </h2>
                {(searchQuery.trim() || currentFilter !== "all") && (
                  <button
                    className="text-xs font-semibold text-[#C94E12] hover:underline cursor-pointer"
                    id="resetBtn"
                    type="button"
                    onClick={resetAllFilters}
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#6b6258] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  className="w-full bg-white rounded-full pl-10 pr-9 py-2.5 text-xs text-[#1e1915] placeholder:text-[#8c8175] focus:outline-none focus:border-[#138443] border border-[#DCE9E1]"
                  id="searchInput"
                  placeholder="Peak, region, pass..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear trek search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6258] hover:text-[#1e1915] cursor-pointer"
                    type="button"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Altitude & Season Criteria */}
              <div className="space-y-2" id="filterPills">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#6b6258]">
                  Altitude &amp; Season
                </p>
                {[
                  { label: "All Treks", filter: "all" },
                  { label: "Under 4,000 m", filter: "under4000" },
                  { label: "High Passes (>5,000m)", filter: "highpass" },
                  { label: "Spring Season", filter: "spring" },
                  { label: "Autumn Season", filter: "autumn" },
                ].map((pill) => (
                  <button
                    key={pill.filter}
                    onClick={() => setCurrentFilter(pill.filter as FilterType)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      currentFilter === pill.filter
                        ? "bg-[#138443] text-white shadow-xs"
                        : "bg-white border border-[#DCE9E1] text-[#4a423a] hover:border-[#138443] hover:text-[#138443]"
                    }`}
                    type="button"
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Sort Order */}
              <div className="space-y-2">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#6b6258]">
                  Sort Order
                </p>
                <div className="relative">
                  <select
                    className="w-full appearance-none bg-white rounded-xl pl-3.5 pr-8 py-2.5 text-xs font-semibold text-[#138443] focus:outline-none focus:border-[#138443] cursor-pointer border border-[#DCE9E1]"
                    id="sortControl"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                  >
                    <option value="highest">Highest Elevation First</option>
                    <option value="duration">Shortest Duration First</option>
                    <option value="name">Alphabetical (A–Z)</option>
                  </select>
                  <ChevronDown
                    className="h-3.5 w-3.5 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#138443]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Compare Queue Card */}
            {comparedTreks.length > 0 && (
              <div className="rounded-[18px] border border-[#FCD9B6] bg-[#FFF6EE] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#C94E12]">
                    Compare Queue ({comparedTreks.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setComparedTrekIds([])}
                    className="text-[11px] font-semibold text-[#6b6258] hover:text-rose-600 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-1.5">
                  {comparedTreks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#FCD9B6] px-2.5 py-1.5 text-xs"
                    >
                      <span className="font-medium text-[#1e1915] truncate">
                        {t.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(t.id)}
                        className="text-[#6b6258] hover:text-rose-600 cursor-pointer shrink-0"
                        aria-label={`Remove ${t.name}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  className="w-full rounded-full bg-[#F47716] hover:bg-[#C94E12] py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Compare Side-by-Side
                </button>
              </div>
            )}
          </aside>

          {/* Right 9 Columns: Visual Cards OR Spec Table */}
          <div className="lg:col-span-9 min-w-0">
            {filteredAndSortedTreks.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-[#DCE9E1] bg-[#F8FBF9] p-12 text-center space-y-3">
                <SearchX className="h-9 w-9 text-[#138443] mx-auto" />
                <p className="font-heading text-xl font-bold text-[#1e1915]">
                  No matching routes found
                </p>
                <p className="text-xs sm:text-sm text-[#4a423a]">
                  Try clearing or modifying your filter criteria.
                </p>
                <button
                  onClick={resetAllFilters}
                  type="button"
                  className="rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === "cards" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredAndSortedTreks.map((trek) => {
                  const isCompared = comparedTrekIds.includes(trek.id);
                  return (
                    <article
                      key={trek.id}
                      className="group rounded-[20px] border border-[#DCE9E1] bg-white overflow-hidden shadow-2xs hover:border-[#138443] hover:shadow-lg transition-all flex flex-col justify-between"
                    >
                      <div>
                        <Link
                          href={getTrekHref(trek)}
                          className="block relative aspect-[16/9] w-full overflow-hidden bg-[#F4F9F6]"
                        >
                          <SafeImage
                            src={normalizeImageSrc(
                              trek.image,
                              "/images/trips/everest.jpg"
                            )}
                            alt={trek.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 420px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider shadow-xs ${difficultyBadgeClass(
                                trek.difficulty
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${difficultyDotClass(
                                  trek.difficulty
                                )}`}
                              />
                              {trek.difficulty}
                            </span>
                            <span className="rounded-full bg-[#0B3D20]/85 backdrop-blur-xs px-2.5 py-1 text-[10.5px] font-bold text-[#FDBA74]">
                              {trek.highestPoint.toLocaleString("en-US")}m Max
                            </span>
                          </div>
                          <div className="absolute bottom-3 left-3.5 text-[11px] font-semibold text-white/95">
                            {trek.range} · {trek.district}
                          </div>
                        </Link>

                        <div className="p-5 space-y-4">
                          <div className="space-y-1">
                            <h3 className="font-heading text-lg font-bold text-[#1e1915] group-hover:text-[#138443] transition-colors leading-snug">
                              <Link href={getTrekHref(trek)}>{trek.name}</Link>
                            </h3>
                            <p className="text-xs text-[#6b6258]">
                              Starts at {trek.startPoint} · High Point:{" "}
                              <span className="font-semibold text-[#1e1915]">
                                {trek.highestPointName}
                              </span>
                            </p>
                          </div>

                          {/* Inline Animated Elevation Curve */}
                          <div className="rounded-xl border border-[#DCE9E1]/80 bg-[#F8FBF9] px-3.5 py-2.5">
                            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#6b6258] mb-1">
                              <span>Elevation Profile</span>
                              <span className="text-[#138443] tabular-nums">
                                Peak {trek.highestPoint.toLocaleString("en-US")}m
                              </span>
                            </div>
                            <AnimatedElevationGraph
                              svgPath={trek.elevationPoints.svgPath}
                              peakCoords={trek.elevationPoints.peakCoords}
                              strokeColor="#138443"
                              fillColor="rgba(32, 128, 72, 0.16)"
                              peakStrokeColor="#F47716"
                              height="h-9"
                            />
                          </div>

                          <div className="flex items-center justify-between text-xs pt-1">
                            <div className="flex items-center gap-1.5 text-[#4a423a]">
                              <Clock className="h-3.5 w-3.5 text-[#138443]" />
                              <span className="font-semibold text-[#1e1915]">
                                {trek.duration} Days
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-[#6b6258] mr-1">
                                From
                              </span>
                              <span className="font-heading text-base font-bold text-[#138443] tabular-nums">
                                ${trek.priceFrom.toLocaleString("en-US")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-[#F4F9F6] bg-[#F8FBF9]/60 flex items-center justify-between gap-2.5">
                        <button
                          onClick={() => toggleCompare(trek.id)}
                          type="button"
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            isCompared
                              ? "bg-[#138443] text-white"
                              : "border border-[#DCE9E1] bg-white text-[#138443] hover:border-[#138443]"
                          }`}
                        >
                          {isCompared ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                          <span>{isCompared ? "Comparing" : "Compare"}</span>
                        </button>

                        <Link
                          href={getTrekHref(trek)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-1.5 text-xs font-bold text-white transition-colors"
                        >
                          <span>Inspect Route</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Structured Specs Table View */
              <div className="bg-white rounded-[20px] overflow-hidden shadow-xs border border-[#DCE9E1]">
                <div className="w-full overflow-x-auto">
                  <table className="w-full text-left border-collapse" id="treksTable">
                    <thead>
                      <tr className="bg-[#F4F9F6] text-[#138443] border-b border-[#DCE9E1]">
                        <th className="py-3.5 pl-5 pr-3 text-[11px] font-bold uppercase tracking-wider">
                          Route &amp; Range
                        </th>
                        <th className="py-3.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                          Grade
                        </th>
                        <th className="py-3.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                          Days
                        </th>
                        <th className="py-3.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                          Max Alt
                        </th>
                        <th className="py-3.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                          From
                        </th>
                        <th className="py-3.5 px-3 text-[11px] font-bold uppercase tracking-wider hidden xl:table-cell">
                          Profile
                        </th>
                        <th className="py-3.5 pl-3 pr-5 text-[11px] font-bold uppercase tracking-wider text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F9F6] text-sm">
                      {filteredAndSortedTreks.map((trek) => {
                        const isCompared = comparedTrekIds.includes(trek.id);
                        return (
                          <tr
                            key={trek.id}
                            className="hover:bg-[#F8FBF9] transition-colors"
                          >
                            <td className="py-3.5 pl-5 pr-3">
                              <Link
                                href={getTrekHref(trek)}
                                className="font-heading font-bold text-[#1e1915] hover:text-[#138443] block"
                              >
                                {trek.name}
                              </Link>
                              <span className="text-[11px] text-[#6b6258]">
                                {trek.range} · {trek.district}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${difficultyBadgeClass(
                                  trek.difficulty
                                )}`}
                              >
                                {trek.difficulty}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-semibold text-[#1e1915] whitespace-nowrap">
                              {trek.duration}d
                            </td>
                            <td className="py-3.5 px-3 font-bold text-[#1e1915] tabular-nums whitespace-nowrap">
                              {trek.highestPoint.toLocaleString("en-US")}m
                            </td>
                            <td className="py-3.5 px-3 font-bold text-[#138443] tabular-nums whitespace-nowrap">
                              ${trek.priceFrom.toLocaleString("en-US")}
                            </td>
                            <td className="py-3.5 px-3 hidden xl:table-cell">
                              <div className="w-28">
                                <AnimatedElevationGraph
                                  svgPath={trek.elevationPoints.svgPath}
                                  peakCoords={trek.elevationPoints.peakCoords}
                                  strokeColor="#138443"
                                  fillColor="rgba(32, 128, 72, 0.16)"
                                  peakStrokeColor="#F47716"
                                  height="h-6"
                                />
                              </div>
                            </td>
                            <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleCompare(trek.id)}
                                  className={`p-1.5 rounded-full cursor-pointer ${
                                    isCompared
                                      ? "bg-[#138443] text-white"
                                      : "border border-[#DCE9E1] text-[#138443] hover:bg-[#F4F9F6]"
                                  }`}
                                  title={isCompared ? "Remove" : "Compare"}
                                >
                                  {isCompared ? (
                                    <Check className="h-3.5 w-3.5" />
                                  ) : (
                                    <Plus className="h-3.5 w-3.5" />
                                  )}
                                </button>
                                <Link
                                  href={getTrekHref(trek)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#F4F9F6] hover:bg-[#138443] hover:text-white px-3 py-1 text-xs font-bold text-[#138443] transition-colors"
                                >
                                  <span>Inspect</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Field Advisory Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F8FBF9] rounded-[18px] p-6 space-y-2.5 border border-[#DCE9E1]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#138443]">
                Seasonal Window
              </span>
              <Calendar className="h-5 w-5 shrink-0 text-[#138443]" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-lg font-bold text-[#1e1915]">
              Prime Spring &amp; Autumn Windows
            </h2>
            <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
              Clear Himalayan visibility spans March–May and September–November,
              with stable crossings on Larkya La, Thorong La, and Renjo La.
            </p>
          </div>

          <div className="bg-[#FFF6EE] rounded-[18px] p-6 space-y-2.5 border border-[#FCD9B6]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C94E12]">
                Acclimatization Rules
              </span>
              <HeartPulse className="h-5 w-5 shrink-0 text-[#F47716]" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-lg font-bold text-[#1e1915]">
              Staged Sleep Ascent
            </h2>
            <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
              Standard Mundum itineraries enforce conservative sleeping altitude
              gains (&lt;450m per day above 3,200m) with dedicated rest days.
            </p>
          </div>

          <div className="bg-[#F8FBF9] rounded-[18px] p-6 space-y-2.5 border border-[#DCE9E1]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#138443]">
                Gear Logistics
              </span>
              <Backpack className="h-5 w-5 shrink-0 text-[#138443]" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-lg font-bold text-[#1e1915]">
              Porter Welfare &amp; Safety
            </h2>
            <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
              Full adherence to IPPG standards: strict 25kg load limits,
              cold-weather mountain gear, and comprehensive high-altitude cover.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Modal */}
      {showCompareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Route Comparison"
          onClick={() => setShowCompareModal(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[22px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto border border-[#DCE9E1]"
          >
            <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-4">
              <div className="space-y-1">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#1e1915]">
                  Route Comparison
                </h3>
                <p className="text-xs sm:text-sm text-[#4a423a]">
                  Comparing {comparedTreks.length} selected Himalayan routes
                </p>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                type="button"
                aria-label="Close comparison"
                className="w-9 h-9 rounded-full bg-[#F4F9F6] flex items-center justify-center text-[#138443] hover:bg-[#DCE9E1] cursor-pointer"
              >
                <X className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {comparedTreks.length === 0 ? (
              <div className="py-12 text-center text-[#4a423a] space-y-3">
                <ArrowLeftRight className="h-9 w-9 text-[#138443] mx-auto" aria-hidden="true" />
                <p className="font-heading text-lg font-bold text-[#1e1915]">
                  No routes selected for comparison
                </p>
                <p className="text-xs sm:text-sm">
                  Click the (+) button on any route card or row to compare routes
                  side-by-side.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {comparedTreks.map((trek) => (
                  <div
                    key={trek.id}
                    className="p-5 rounded-[16px] bg-[#F8FBF9] border border-[#DCE9E1] space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-[#C94E12] font-bold">
                          {trek.region}
                        </span>
                        <button
                          onClick={() => toggleCompare(trek.id)}
                          type="button"
                          aria-label={`Remove ${trek.name}`}
                          className="text-[#6b6258] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                      <h4 className="font-heading text-base font-bold text-[#1e1915] mt-1">
                        {trek.name}
                      </h4>
                      <div className="pt-3 space-y-2 text-xs text-[#4a423a]">
                        <div className="flex justify-between gap-2">
                          <span>Max Altitude:</span>
                          <strong className="text-[#1e1915] tabular-nums">
                            {trek.highestPoint.toLocaleString("en-US")}m
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Duration:</span>
                          <strong className="text-[#1e1915]">
                            {trek.duration} Days
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Difficulty:</span>
                          <strong className="text-[#1e1915]">
                            {trek.difficulty}
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Price From:</span>
                          <strong className="text-[#138443] tabular-nums">
                            ${trek.priceFrom.toLocaleString("en-US")}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <Link
                      href={getTrekHref(trek)}
                      className="w-full text-center py-2.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] text-white text-xs font-bold uppercase tracking-wider transition-colors block"
                    >
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
