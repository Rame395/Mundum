"use client";

import Link from "next/link";
import { useState } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import type { DestinationCountryDTO, TripDTO } from "@/lib/types";

interface DestinationsShowcaseProps {
  countries: DestinationCountryDTO[];
  trips: TripDTO[];
}

function formatCountryList(names: string[]): string {
  if (names.length === 0) return "the Himalayas";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export default function DestinationsShowcase({
  countries,
  trips,
}: DestinationsShowcaseProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const tripCounts = new Map<string, number>();
  for (const trip of trips) {
    tripCounts.set(trip.country, (tripCounts.get(trip.country) ?? 0) + 1);
  }

  const activeCountries = countries
    .filter((country) => country.isActive !== false)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  if (activeCountries.length === 0) return null;

  const isAnyHovered = hoveredSlug !== null;
  const countryNamesText = formatCountryList(activeCountries.map((c) => c.name));

  return (
    <section
      aria-labelledby="destinations-showcase-heading"
      className="relative z-30 w-full bg-[#eaf6ef] border-b border-[#cbe4d5]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20">
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Himalayan Regions
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="destinations-showcase-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.85vw,2.5rem)] leading-[1.15] tracking-[-0.02em] md:whitespace-nowrap"
            >
              Sacred Trails Across the{" "}
              <span className="text-[#d4943a]">Himalayas</span>
            </h2>
            <p className="mt-2 max-w-2xl mx-auto text-[13.5px] sm:text-[15.5px] text-[#4a423a]">
              Walk ancient caravan paths, high alpine passes, and monastery valleys across{" "}
              {countryNamesText}
            </p>
          </div>
        </ScrollReveal>

        {/* Desktop Expanding Accordion Strip with Sibling Blur */}
        <div
          onMouseLeave={() => setHoveredSlug(null)}
          className="mt-9 sm:mt-11 hidden md:flex items-stretch gap-3.5 h-[390px] lg:h-[440px] xl:h-[470px]"
        >
          {activeCountries.map((country) => {
            const count = tripCounts.get(country.slug) ?? 0;
            const imageSrc =
              country.heroImage?.trim() || `/images/trips/${country.slug}.jpg`;
            const isHovered = hoveredSlug === country.slug;
            const isOtherHovered = isAnyHovered && !isHovered;

            return (
              <Link
                key={country.id}
                href={`/destinations/country/${country.slug}`}
                onMouseEnter={() => setHoveredSlug(country.slug)}
                onFocus={() => setHoveredSlug(country.slug)}
                onBlur={(e) => {
                  if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                    setHoveredSlug(null);
                  }
                }}
                aria-label={`${country.name} — View ${count} ${
                  count === 1 ? "trip" : "trips"
                }`}
                style={{
                  flexGrow: isHovered ? 3.4 : isAnyHovered ? 0.65 : 1,
                  flexShrink: 1,
                  flexBasis: "0%",
                }}
                className="group relative min-w-0 overflow-hidden rounded-[12px] bg-[#0d2418] shadow-[0_14px_34px_-16px_rgba(30,25,21,0.28)] transition-[flex-grow,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4943a]"
              >
                <SafeImage
                  src={imageSrc}
                  alt={country.name}
                  fill
                  sizes="(min-width: 1024px) 55vw, 70vw"
                  className={`object-cover object-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOtherHovered
                      ? "blur-[5px] scale-105 brightness-75"
                      : isHovered
                      ? "blur-0 scale-[1.03] brightness-95"
                      : "blur-0 scale-100 brightness-95"
                  }`}
                />

                {/* Smooth dark gradient rising on active hover for crisp centered typography */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity duration-300 pointer-events-none ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Centered Lower Overlay: Country Title + Brand CTA Pill */}
                <div
                  className={`relative z-10 h-full flex flex-col items-center justify-end pb-9 sm:pb-11 px-6 text-center transition-all duration-300 ease-out ${
                    isHovered
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4 pointer-events-none"
                  }`}
                >
                  <h3 className="font-heading font-extrabold text-white text-[30px] lg:text-[38px] leading-none tracking-[-0.015em] drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]">
                    {country.name}
                  </h3>

                  <span className="mt-3.5 inline-flex items-center gap-2 rounded-[8px] bg-[#d4943a] hover:bg-[#b3751e] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_8px_22px_rgba(212,148,58,0.4)] transition-colors">
                    <span>View Trips</span>
                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                      {count}
                    </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile / Small Tablet 2-Column Grid (Compact — shows all countries together) */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:hidden">
          {activeCountries.map((country) => {
            const count = tripCounts.get(country.slug) ?? 0;
            const imageSrc =
              country.heroImage?.trim() || `/images/trips/${country.slug}.jpg`;

            return (
              <Link
                key={country.id}
                href={`/destinations/country/${country.slug}`}
                className="group relative aspect-[4/4.6] sm:aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#0d2418] shadow-md"
              >
                <SafeImage
                  src={imageSrc}
                  alt={country.name}
                  fill
                  sizes="(min-width: 640px) 50vw, 48vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/25 to-transparent"
                />
                <div className="relative z-10 h-full flex flex-col items-center justify-end pb-3.5 sm:pb-5 px-2.5 sm:px-4 text-center">
                  <h3 className="font-heading font-extrabold text-white text-[18px] sm:text-[24px] leading-tight drop-shadow-md">
                    {country.name}
                  </h3>
                  <span className="mt-1.5 sm:mt-2.5 inline-flex items-center gap-1.5 sm:gap-2 rounded-[8px] bg-[#d4943a] px-2.5 sm:px-4 py-1 sm:py-1.5 text-[11px] sm:text-[12px] font-bold text-white shadow-sm">
                    <span>Trips</span>
                    <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[10px] tabular-nums">
                      {count}
                    </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
