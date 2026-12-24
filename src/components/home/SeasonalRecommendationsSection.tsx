"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Flower2,
  Leaf,
  Snowflake,
  Sun,
} from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import { nprToUsd } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

interface SeasonTab {
  id: "spring" | "summer" | "autumn" | "winter";
  label: string;
  range: string;
  months: number[];
  icon: typeof Flower2;
}

const SEASONS: SeasonTab[] = [
  {
    id: "spring",
    label: "Spring Season",
    range: "Mar – May",
    months: [3, 4, 5],
    icon: Flower2,
  },
  {
    id: "summer",
    label: "Summer Season",
    range: "Jun – Aug",
    months: [6, 7, 8],
    icon: Sun,
  },
  {
    id: "autumn",
    label: "Autumn Season",
    range: "Sep – Nov",
    months: [9, 10, 11],
    icon: Leaf,
  },
  {
    id: "winter",
    label: "Winter Season",
    range: "Dec – Feb",
    months: [12, 1, 2],
    icon: Snowflake,
  },
];

function rankTripsForSeason(trips: TripDTO[], seasonMonths: number[]): TripDTO[] {
  const monthSet = new Set(seasonMonths);

  const ranked = trips
    .map((trip) => {
      const tripMonths = trip.seasonMonths ?? [];
      const overlap = tripMonths.filter((m) => monthSet.has(m)).length;
      if (overlap === 0) return null;

      // Prefer trips tailored to this season over 12-month year-round tours,
      // while still elevating featured and flagship treks.
      const specificity = overlap / Math.max(tripMonths.length, 1);
      const score =
        specificity * 4 +
        overlap * 0.55 +
        (trip.isTopTrek ? 1.6 : 0) +
        (trip.isFeatured ? 1.3 : 0);

      return { trip, score };
    })
    .filter((item): item is { trip: TripDTO; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.trip);

  // Surface trips with distinct thumbnails first so cards in the 2x2 grid look varied.
  const seenImages = new Set<string>();
  const diverse: TripDTO[] = [];
  const remaining: TripDTO[] = [];
  for (const trip of ranked) {
    const key = (trip.image || "").trim().toLowerCase();
    if (key && !seenImages.has(key)) {
      seenImages.add(key);
      diverse.push(trip);
    } else {
      remaining.push(trip);
    }
  }
  return [...diverse, ...remaining];
}

export default function SeasonalRecommendationsSection({
  trips,
}: {
  trips: TripDTO[];
}) {
  const [activeSeasonId, setActiveSeasonId] =
    useState<SeasonTab["id"]>("spring");

  const tripsBySeason = useMemo(() => {
    const map: Record<SeasonTab["id"], TripDTO[]> = {
      spring: rankTripsForSeason(trips, SEASONS[0].months),
      summer: rankTripsForSeason(trips, SEASONS[1].months),
      autumn: rankTripsForSeason(trips, SEASONS[2].months),
      winter: rankTripsForSeason(trips, SEASONS[3].months),
    };
    return map;
  }, [trips]);

  if (trips.length === 0) {
    return null;
  }

  const activeSeason =
    SEASONS.find((s) => s.id === activeSeasonId) ?? SEASONS[0];
  const matchedTrips = tripsBySeason[activeSeason.id];
  const visibleTrips = matchedTrips.slice(0, 4);

  return (
    <section
      id="seasonal-recommendations"
      aria-labelledby="seasonal-recommendations-heading"
      className="relative z-30 w-full bg-[#eaf6ef] border-t border-[#cbe4d5] scroll-mt-20"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16 lg:py-20">
        {/* Centered Header matching site rhythm */}
        <ScrollReveal direction="up" distance={18}>
          <div className="text-center max-w-5xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2.5">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Trip For All Seasons
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="seasonal-recommendations-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.55rem,2.6vw,2.25rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Seasonal Recommendations by Our{" "}
              <span className="text-[#d4943a]">Experts</span>
            </h2>
          </div>
        </ScrollReveal>

        {/* Left Season Tabs + Right 2x2 Trip Grid */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
          {/* Season Selector List */}
          <div
            role="tablist"
            aria-label="Select trekking season"
            className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3"
          >
            {SEASONS.map((season) => {
              const Icon = season.icon;
              const isActive = season.id === activeSeason.id;
              const count = tripsBySeason[season.id].length;

              return (
                <button
                  key={season.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSeasonId(season.id)}
                  className={`relative w-full flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3.5 text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#d4943a] border-[#c08126] text-white shadow-[0_14px_30px_-14px_rgba(212,148,58,0.55)]"
                      : "bg-white border-[#cfe4d7] text-[#1e1915] hover:border-[#208048]/60 hover:bg-[#f7fcf9]"
                  }`}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`h-10 w-10 rounded-[10px] shrink-0 flex items-center justify-center transition-colors ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#eaf6ef] text-[#208048]"
                      }`}
                    >
                      <Icon className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block font-heading font-bold text-[15px] leading-tight ${
                          isActive ? "text-white" : "text-[#1e1915]"
                        }`}
                      >
                        {season.label}
                      </span>
                      <span
                        className={`mt-0.5 block text-[12px] font-medium ${
                          isActive ? "text-white/90" : "text-[#6b6258]"
                        }`}
                      >
                        {season.range}
                      </span>
                    </span>
                  </span>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#eaf6ef] text-[#208048]"
                    }`}
                  >
                    {count} {count === 1 ? "trip" : "trips"}
                  </span>

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute -right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 rotate-45 bg-[#d4943a]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* 2x2 Matched Trips Grid */}
          <div className="lg:col-span-8">
            <div
              role="tabpanel"
              aria-label={`${activeSeason.label} (${activeSeason.range}) recommendations`}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5"
            >
              {visibleTrips.map((trip) => {
                const usdPrice = nprToUsd(trip.price, trip.priceUsd);

                return (
                  <Link
                    key={trip.id}
                    href={`/destinations/${trip.slug}`}
                    className="group flex items-center gap-4 rounded-[14px] bg-white border border-[#cfe4d7] hover:border-[#208048] p-3.5 sm:p-4 shadow-[0_8px_24px_-16px_rgba(27,86,74,0.16)] hover:shadow-[0_16px_32px_-16px_rgba(32,128,72,0.24)] transition-all duration-300"
                  >
                    <div className="relative h-24 w-28 sm:h-28 sm:w-32 shrink-0 overflow-hidden rounded-[10px] bg-[#0d2418]">
                      <SafeImage
                        src={trip.image}
                        alt={trip.name}
                        fill
                        sizes="(min-width: 1024px) 140px, 120px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="min-w-0 flex-1 py-0.5">
                      <h3 className="font-heading font-bold text-[15px] sm:text-[16px] text-[#1e1915] group-hover:text-[#1b564a] leading-snug line-clamp-2 transition-colors">
                        {trip.name}
                      </h3>

                      {trip.area && (
                        <p className="mt-1 text-[11.5px] font-medium text-[#6b6258] truncate">
                          {trip.area} · {trip.difficulty}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#6b6258] tabular-nums">
                          <Calendar
                            className="h-3.5 w-3.5 text-[#1b564a] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {trip.days} {trip.days === 1 ? "Day" : "Days"}
                          </span>
                        </span>

                        <span className="font-heading font-bold text-[#d4943a] tabular-nums">
                          US$ {usdPrice.toLocaleString("en-US")}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-[#6b6258]">
                Showing top {visibleTrips.length} of {matchedTrips.length} expert-curated trips for{" "}
                <strong className="font-semibold text-[#1e1915]">
                  {activeSeason.label} ({activeSeason.range})
                </strong>
              </p>

              <Link
                href="/destinations?view=all"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors"
              >
                <span>Browse All Trips</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
