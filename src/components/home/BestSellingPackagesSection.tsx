"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BarChart2,
  Calendar,
  Heart,
  MapPin,
  Mountain,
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
      className="relative z-30 w-full bg-[#F4F9F6] border-t border-b border-[#DCE9E1]/80"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-8 lg:px-10 py-10 sm:py-16 lg:py-20">
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#138443] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Most Popular Journeys
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
            </span>
            <h2
              id="best-selling-packages-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Our Best Selling{" "}
              <span className="text-[#F47716]">Packages</span>
            </h2>
            <p className="mt-2 text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              Signature Himalayan treks and expeditions crafted with fixed departures and local expertise
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          distance={22}
          className="mt-7 sm:mt-11 flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 no-scrollbar"
        >
          {packages.map((trip, idx) => {
            const isSaved = savedSlugs.has(trip.slug);
            const usdPrice = nprToUsd(trip.price, trip.priceUsd);
            const showBadge = trip.isFeatured || idx < 3;

            return (
              <div
                key={trip.id}
                className="w-[88%] max-w-[330px] shrink-0 snap-start md:w-auto md:max-w-none"
              >
                <article className="group h-full rounded-[18px] bg-white border border-[#DCE9E1] hover:border-[#138443] shadow-[0_14px_34px_-22px_rgba(13,36,24,0.2)] hover:shadow-[0_24px_48px_-20px_rgba(20,94,53,0.24)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1">
                  {/* Top Photo Frame with Geographic Identity & Altitude */}
                  <div className="relative h-[210px] sm:h-[245px] md:h-[260px] w-full overflow-hidden bg-[#072413]">
                    <Link
                      href={`/destinations/${trip.slug}`}
                      aria-label={trip.name}
                      className="block relative h-full w-full"
                    >
                      <SafeImage
                        src={trip.image}
                        alt={trip.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 84vw"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </Link>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072413]/85 via-[#072413]/10 to-black/15"
                    />

                    {showBadge && (
                      <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-full bg-[#0B3D20]/80 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FDBA74]">
                        {idx === 0 ? "Signature Route" : "Most Popular"}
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
                      className={`absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-all cursor-pointer ${
                        isSaved
                          ? "border-[#F47716] bg-[#F47716] text-white"
                          : "border-white/35 bg-black/30 hover:bg-black/50 text-white"
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${isSaved ? "fill-white" : ""}`}
                      />
                    </button>

                    <div className="pointer-events-none absolute inset-x-3.5 bottom-3 z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FDBA74] truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {trip.area || "Nepal Himalaya"}
                        </span>
                      </span>

                      {trip.maxAltitude > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-xs border border-white/15 px-2 py-0.5 text-[10.5px] font-semibold text-white tabular-nums shrink-0">
                          <Mountain className="h-3 w-3 text-[#FDBA74]" />
                          <span>
                            {trip.maxAltitude.toLocaleString("en-US")} m
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Clean Structured White Editorial Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <Link href={`/destinations/${trip.slug}`}>
                      <h3 className="font-heading font-bold text-[16.5px] sm:text-[18.5px] text-[#1e1915] group-hover:text-[#138443] transition-colors leading-[1.28] line-clamp-2">
                        {trip.name}
                      </h3>
                    </Link>

                    {trip.tagline?.trim() && (
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5c5349] line-clamp-1 sm:line-clamp-2">
                        {trip.tagline}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
                      <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F4F9F6] border border-[#E6EFEA] px-2.5 py-1 text-[#138443]">
                        <Calendar className="h-3.5 w-3.5 text-[#138443] shrink-0" />
                        <span>
                          {trip.days} {trip.days === 1 ? "Day" : "Days"}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#FFF6EE] border border-[#FCD9B6]/70 px-2.5 py-1 text-[#C94E12]">
                        <BarChart2 className="h-3.5 w-3.5 text-[#F47716] shrink-0" />
                        <span>{trip.difficulty || "Moderate"}</span>
                      </span>
                    </div>

                    <div className="mt-auto pt-3.5 mt-3.5 border-t border-[#DCE9E1] flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7a7065]">
                          From
                        </span>
                        <p className="font-heading font-extrabold text-[17px] sm:text-[19px] text-[#0B3D20] tabular-nums leading-tight">
                          US$ {usdPrice.toLocaleString("en-US")}{" "}
                          <span className="font-sans font-normal text-[11px] text-[#6b6258]">
                            / person
                          </span>
                        </p>
                      </div>

                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9F6] group-hover:bg-[#138443] text-[#138443] group-hover:text-white px-3.5 py-2 text-[12px] font-bold transition-colors shrink-0"
                      >
                        <span>View Trip</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </ScrollReveal>

        {packages.length > 1 && (
          <div className="flex md:hidden items-center justify-end gap-1.5 mt-1 text-[11.5px] font-medium text-[#6b6258]">
            <span>Swipe for more</span>
            <ArrowRight className="h-3 w-3 text-[#F47716]" aria-hidden="true" />
          </div>
        )}

        <div className="mt-7 sm:mt-10 text-center">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B3D20] hover:bg-[#138443] px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-colors"
          >
            <span>Explore All Packages</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
