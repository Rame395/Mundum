"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BarChart2,
  Calendar,
  Heart,
  Star,
} from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import { nprToUsd } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

const SAVED_STORAGE_KEY = "mt_saved_trips";
const SAVED_EVENT_NAME = "mt-saved-trips-change";

function subscribeSavedTrips(callback: () => void) {
  window.addEventListener(SAVED_EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SAVED_EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSavedTripsSnapshot(): string {
  try {
    return window.localStorage.getItem(SAVED_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getSavedTripsServerSnapshot(): string {
  return "[]";
}

function toggleSavedTripSlug(slug: string) {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY) ?? "[]";
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
    const next = list.includes(slug)
      ? list.filter((x) => x !== slug)
      : [...list, slug];
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SAVED_EVENT_NAME));
  } catch {
    // Ignore storage failures in restricted browsing modes
  }
}

interface BestSellingPackagesSectionProps {
  trips: TripDTO[];
}

export default function BestSellingPackagesSection({
  trips,
}: BestSellingPackagesSectionProps) {
  const savedJson = useSyncExternalStore(
    subscribeSavedTrips,
    getSavedTripsSnapshot,
    getSavedTripsServerSnapshot
  );

  const savedSlugs = useMemo(() => {
    try {
      const parsed = JSON.parse(savedJson);
      return new Set<string>(
        Array.isArray(parsed)
          ? parsed.filter((x): x is string => typeof x === "string")
          : []
      );
    } catch {
      return new Set<string>();
    }
  }, [savedJson]);

  const packages = trips.slice(0, 6);
  if (packages.length === 0) return null;

  return (
    <section
      aria-labelledby="best-selling-packages-heading"
      className="relative z-30 w-full bg-[#eaf6ef] border-t border-b border-[#cde4d6]/80"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-8 lg:px-10 py-10 sm:py-16 lg:py-20">
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Most Popular Journeys
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="best-selling-packages-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Our Best Selling{" "}
              <span className="text-[#d4943a]">Packages</span>
            </h2>
            <p className="mt-2 text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              Signature Himalayan treks and expeditions crafted with fixed departures and local expertise
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-6 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1b564a] md:hidden">
          <span>{packages.length} Top Expeditions</span>
          <span className="inline-flex items-center gap-1 text-[#b3751e]">
            <span>Swipe</span>
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>

        <ScrollReveal
          direction="up"
          distance={22}
          className="mt-3 md:mt-10 flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar"
        >
          {packages.map((trip, idx) => {
            const isSaved = savedSlugs.has(trip.slug);
            const usdPrice = nprToUsd(trip.price, trip.priceUsd);
            const showBadge = trip.isFeatured || idx < 3;

            return (
              <div
                key={trip.id}
                className="w-[78vw] max-w-[305px] shrink-0 snap-start md:w-auto md:max-w-none"
              >
                <article className="group h-full rounded-[18px] bg-white border border-[#cde4d6]/80 shadow-[0_12px_30px_-16px_rgba(30,25,21,0.14)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(13,36,24,0.24)]">
                  {/* Top Photo Frame */}
                  <div className="relative h-[205px] sm:h-[250px] md:h-[285px] w-full overflow-hidden bg-[#0d2418]">
                    <Link
                      href={`/destinations/${trip.slug}`}
                      aria-label={trip.name}
                      className="block relative h-full w-full"
                    >
                      <SafeImage
                        src={trip.image}
                        alt={trip.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 78vw"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </Link>

                    {showBadge && (
                      <span className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 rounded-full bg-[#d4943a] px-3 py-1 text-[10.5px] sm:text-[11.5px] font-semibold text-white shadow-sm">
                        {idx % 2 === 1 ? "Best Selling" : "Bestseller"}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleSavedTripSlug(trip.slug)}
                      aria-label={
                        isSaved
                          ? `Remove ${trip.name} from saved trips`
                          : `Save ${trip.name}`
                      }
                      aria-pressed={isSaved}
                      className={`absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-20 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all cursor-pointer ${
                        isSaved
                          ? "border-[#d4943a] bg-[#d4943a] text-white"
                          : "border-white/40 bg-black/30 hover:bg-black/50 text-white"
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isSaved ? "fill-white" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Overlapping Curved White Content Sheet */}
                  <div className="-mt-4 sm:-mt-5 relative z-10 rounded-t-[16px] sm:rounded-t-[18px] bg-white px-4 sm:px-5 pt-3.5 sm:pt-4 pb-4 sm:pb-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div
                        aria-label="5 out of 5 stars"
                        className="flex items-center gap-0.5 mb-1.5 sm:mb-2"
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#f59e0b] text-[#f59e0b]"
                          />
                        ))}
                      </div>

                      <Link href={`/destinations/${trip.slug}`}>
                        <h3 className="font-heading font-bold text-[16px] sm:text-[18.5px] text-[#1e1915] group-hover:text-[#1b564a] transition-colors leading-snug line-clamp-1">
                          {trip.name}
                        </h3>
                      </Link>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1 text-[12px] sm:text-[13px] text-[#4a423a]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#1b564a] shrink-0" />
                          <span>
                            {trip.days} {trip.days === 1 ? "Day" : "Days"} Trip
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <BarChart2 className="h-3.5 w-3.5 text-[#1b564a] shrink-0" />
                          <span>{trip.difficulty || "Moderate"}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 sm:mt-4 pt-3 sm:pt-3.5 border-t border-[#dfeee5] flex items-baseline justify-between gap-2">
                      <p className="font-heading font-bold text-[15px] sm:text-[16.5px] text-[#d4943a] tabular-nums">
                        US$ {usdPrice.toLocaleString("en-US")}{" "}
                        <span className="font-sans font-normal text-[11.5px] sm:text-[12.5px] text-[#6b6258]">
                          / person
                        </span>
                      </p>

                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors shrink-0"
                      >
                        <span>Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </ScrollReveal>

        <div className="mt-8 sm:mt-10 text-center">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full bg-[#1b564a] hover:bg-[#134037] px-7 py-3.5 text-[13.5px] font-semibold text-white shadow-sm transition-colors"
          >
            <span>Explore All Packages</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
