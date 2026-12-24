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
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2.5">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Most Popular Journeys
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="best-selling-packages-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.65rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Our Best Selling{" "}
              <span className="text-[#d4943a]">Packages</span>
            </h2>
            <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-[#4a423a]">
              Signature Himalayan treks and expeditions crafted with fixed departures and local expertise
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {packages.map((trip, idx) => {
            const isSaved = savedSlugs.has(trip.slug);
            const usdPrice = nprToUsd(trip.price, trip.priceUsd);
            const showBadge = trip.isFeatured || idx < 3;

            return (
              <ScrollReveal
                key={trip.id}
                direction="up"
                distance={22}
                delay={idx * 0.04}
              >
                <article className="group h-full rounded-[18px] bg-white border border-[#cde4d6]/80 shadow-[0_12px_30px_-16px_rgba(30,25,21,0.14)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(13,36,24,0.24)]">
                  {/* Top Photo Frame */}
                  <div className="relative h-[270px] sm:h-[295px] w-full overflow-hidden bg-[#0d2418]">
                    <Link
                      href={`/destinations/${trip.slug}`}
                      aria-label={trip.name}
                      className="block relative h-full w-full"
                    >
                      <SafeImage
                        src={trip.image}
                        alt={trip.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </Link>

                    {showBadge && (
                      <span className="pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-[#d4943a] px-3.5 py-1 text-[11.5px] font-semibold text-white shadow-sm">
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
                      className={`absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all cursor-pointer ${
                        isSaved
                          ? "border-[#d4943a] bg-[#d4943a] text-white"
                          : "border-white/40 bg-black/30 hover:bg-black/50 text-white"
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${isSaved ? "fill-white" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Overlapping Curved White Content Sheet */}
                  <div className="-mt-5 relative z-10 rounded-t-[18px] bg-white px-5 pt-4 pb-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div
                        aria-label="5 out of 5 stars"
                        className="flex items-center gap-0.5 mb-2"
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]"
                          />
                        ))}
                      </div>

                      <Link href={`/destinations/${trip.slug}`}>
                        <h3 className="font-heading font-bold text-[17.5px] sm:text-[18.5px] text-[#1e1915] group-hover:text-[#1b564a] transition-colors leading-snug line-clamp-1">
                          {trip.name}
                        </h3>
                      </Link>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-[#4a423a]">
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

                    <div className="mt-4 pt-3.5 border-t border-[#dfeee5] flex items-baseline justify-between gap-2">
                      <p className="font-heading font-bold text-[16.5px] text-[#d4943a] tabular-nums">
                        US$ {usdPrice.toLocaleString("en-US")}{" "}
                        <span className="font-sans font-normal text-[12.5px] text-[#6b6258]">
                          per person
                        </span>
                      </p>

                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors shrink-0"
                      >
                        <span>Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-10 text-center">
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
