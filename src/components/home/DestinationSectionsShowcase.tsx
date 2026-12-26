"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Compass, Mountain } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import { formatPriceUsd } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

const TREK_PRIORITY_SLUGS: readonly string[] = [
  "everest-base-camp-trek",
  "annapurna-base-camp-trek",
  "annapurna-circuit-trek",
  "manaslu-circuit-trek",
  "langtang-valley-trek",
  "mardi-himal-trek",
];

const TREK_PRIORITY_RANK = new Map(
  TREK_PRIORITY_SLUGS.map((slug, idx) => [slug, idx])
);

const TOUR_CATEGORIES = new Set([
  "tours",
  "day-tours",
  "wildlife-safari",
  "helicopter-tours",
]);

interface PillarConfig {
  id: string;
  anchorLabel: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  trips: TripDTO[];
}

export default function DestinationSectionsShowcase({
  trips,
}: {
  trips: TripDTO[];
}) {
  const nepalTreks = trips
    .filter(
      (t) =>
        t.country === "nepal" &&
        (t.categories.includes("trekking") ||
          t.categories.includes("peak-climbing") ||
          t.categories.includes("short-trek"))
    )
    .slice()
    .sort((a, b) => {
      const rankA = TREK_PRIORITY_RANK.get(a.slug);
      const rankB = TREK_PRIORITY_RANK.get(b.slug);
      if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.featuredOrder - b.featuredOrder || a.name.localeCompare(b.name);
    })
    .slice(0, 3);

  const nepalTours = trips
    .filter(
      (t) =>
        t.country === "nepal" &&
        t.categories.some((cat) => TOUR_CATEGORIES.has(cat))
    )
    .slice()
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.featuredOrder - b.featuredOrder || a.name.localeCompare(b.name);
    })
    .slice(0, 3);

  const kailashTrips = trips
    .filter((t) => t.country === "tibet" || /kailash|mansarovar/i.test(t.name))
    .slice()
    .sort((a, b) => {
      const aKailash = /kailash|mansarovar/i.test(a.name) ? 0 : 1;
      const bKailash = /kailash|mansarovar/i.test(b.name) ? 0 : 1;
      return aKailash - bKailash || a.name.localeCompare(b.name);
    })
    .slice(0, 3);

  const bhutanTrips = trips
    .filter((t) => t.country === "bhutan")
    .slice()
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.featuredOrder - b.featuredOrder || a.name.localeCompare(b.name);
    })
    .slice(0, 3);

  const pillars: PillarConfig[] = [
    {
      id: "section-nepal-trekking",
      anchorLabel: "Nepal Trekking",
      eyebrow: "High Himalayan Trails",
      titlePrefix: "Nepal",
      titleAccent: "Trekking",
      subtitle:
        "Teahouse trails, high passes, and Sherpa-led expeditions across Everest, Annapurna, Manaslu, and Langtang.",
      ctaLabel: "View All Nepal Trekking",
      ctaHref: "/destinations/category/trekking",
      trips: nepalTreks,
    },
    {
      id: "section-nepal-tour",
      anchorLabel: "Nepal Tour",
      eyebrow: "Culture, Heritage & Safari",
      titlePrefix: "Nepal",
      titleAccent: "Tour",
      subtitle:
        "UNESCO Kathmandu Valley heritage, lakeside Pokhara, Chitwan wildlife safaris, and scenic Himalayan flights.",
      ctaLabel: "View All Nepal Tours",
      ctaHref: "/destinations/category/tours",
      trips: nepalTours,
    },
    {
      id: "section-kailash-yatra",
      anchorLabel: "Kailash Mansarovar Yatra",
      eyebrow: "Sacred Pilgrimage & Tibet",
      titlePrefix: "Kailash Mansarovar",
      titleAccent: "Yatra",
      subtitle:
        "Overland and helicopter yatra routes from Kathmandu to Holy Mount Kailash and Lake Mansarovar.",
      ctaLabel: "Explore Kailash & Tibet",
      ctaHref: "/destinations/country/tibet",
      trips: kailashTrips,
    },
    {
      id: "section-bhutan",
      anchorLabel: "Bhutan",
      eyebrow: "Kingdom of the Thunder Dragon",
      titlePrefix: "Bhutan",
      titleAccent: "Journeys",
      subtitle:
        "Tiger's Nest Monastery, Punakha Dzong, and pristine Himalayan valleys arranged seamlessly from Kathmandu.",
      ctaLabel: "Explore All Bhutan",
      ctaHref: "/destinations/country/bhutan",
      trips: bhutanTrips,
    },
  ].filter((pillar) => pillar.trips.length > 0);

  if (pillars.length === 0) return null;

  return (
    <div id="destination-pillars" className="relative z-30 w-full bg-white">
      {/* Compact Header & Quick Jump Pills */}
      <div className="border-t border-[#DCE9E1]/80 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-6 sm:pb-8 text-center">
          <ScrollReveal direction="up" distance={16}>
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#138443] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Dedicated Regional Collections
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
            </span>
            <h2 className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]">
              Explore By <span className="text-[#F47716]">Destination</span>
            </h2>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              {pillars.map((pillar) => (
                <a
                  key={pillar.id}
                  href={`#${pillar.id}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-[#DCE9E1] bg-[#F8FBF9] hover:border-[#138443] hover:bg-[#138443] px-4 py-2 text-[12.5px] sm:text-[13px] font-semibold text-[#1e1915] hover:text-white transition-colors"
                >
                  <Compass className="h-3.5 w-3.5 text-[#F47716] group-hover:text-white shrink-0" />
                  <span>{pillar.anchorLabel}</span>
                </a>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Four Dedicated Pillar Sections */}
      {pillars.map((pillar, sectionIdx) => {
        const isTintBand = sectionIdx % 2 === 1;
        const count = pillar.trips.length;
        const gridColsClass =
          count >= 3
            ? "md:grid-cols-2 lg:grid-cols-3"
            : "md:grid-cols-2";

        return (
          <section
            key={pillar.id}
            id={pillar.id}
            aria-labelledby={`${pillar.id}-heading`}
            className={`w-full border-t border-[#DCE9E1]/80 ${
              isTintBand ? "bg-[#F8FBF9]" : "bg-white"
            }`}
          >
            <div className="max-w-[1220px] mx-auto px-4 sm:px-8 lg:px-10 py-10 sm:py-14 lg:py-16">
              <ScrollReveal direction="up" distance={16}>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#138443] mb-1.5">
                      <span className="h-[2px] w-4 rounded-full bg-[#F47716]" />
                      {pillar.eyebrow}
                    </span>
                    <h3
                      id={`${pillar.id}-heading`}
                      className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.4rem,2.4vw,2.1rem)] leading-[1.15] tracking-[-0.02em]"
                    >
                      {pillar.titlePrefix}{" "}
                      <span className="text-[#F47716]">
                        {pillar.titleAccent}
                      </span>
                    </h3>
                    <p className="mt-1.5 text-[13.5px] sm:text-[15px] text-[#4a423a]">
                      {pillar.subtitle}
                    </p>
                  </div>

                  <Link
                    href={pillar.ctaHref}
                    className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-[#138443]/30 bg-white hover:bg-[#138443] px-5 py-2.5 text-[13px] font-semibold text-[#138443] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              </ScrollReveal>

              <ScrollReveal
                direction="up"
                distance={20}
                className={`mt-6 sm:mt-8 flex md:grid ${gridColsClass} gap-3.5 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 no-scrollbar`}
              >
                {pillar.trips.map((trip) => {
                  const isWideSingle = count === 1;
                  return (
                    <div
                      key={trip.id}
                      className={`shrink-0 snap-start md:w-auto md:max-w-none ${
                        isWideSingle
                          ? "w-full md:col-span-2"
                          : "w-[88%] max-w-[330px]"
                      }`}
                    >
                      <Link
                        href={`/destinations/${trip.slug}`}
                        className={`group h-full rounded-[18px] bg-white border border-[#DCE9E1] hover:border-[#138443] shadow-[0_10px_28px_-16px_rgba(19,132,67,0.22)] hover:shadow-[0_22px_44px_-20px_rgba(19,132,67,0.26)] overflow-hidden transition-all duration-300 hover:-translate-y-1 flex ${
                          isWideSingle
                            ? "flex-col md:grid md:grid-cols-12"
                            : "flex-col"
                        }`}
                      >
                        <div
                          className={`relative overflow-hidden bg-[#F4F9F6] ${
                            isWideSingle
                              ? "aspect-[16/10] md:aspect-auto md:min-h-[270px] md:col-span-6"
                              : "aspect-[16/10] w-full"
                          }`}
                        >
                          <SafeImage
                            src={trip.image}
                            alt={trip.name}
                            fill
                            sizes={
                              isWideSingle
                                ? "(min-width: 768px) 50vw, 84vw"
                                : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 84vw"
                            }
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                          />
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11.5px] font-semibold text-white">
                            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-1">
                              <Calendar className="h-3 w-3 text-[#FFAD5C]" />
                              <span>{trip.days} Days</span>
                            </span>
                            {trip.maxAltitude > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-xs px-2.5 py-1 tabular-nums">
                                <Mountain className="h-3 w-3 text-[#FFAD5C]" />
                                <span>
                                  {trip.maxAltitude.toLocaleString("en-US")} m
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div
                          className={`p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 ${
                            isWideSingle ? "md:col-span-6 md:p-7" : ""
                          }`}
                        >
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#138443] truncate">
                              {trip.area}
                            </p>
                            <h4 className="mt-1 font-heading text-[17px] font-bold text-[#1e1915] group-hover:text-[#C94E12] leading-snug line-clamp-2 transition-colors">
                              {trip.name}
                            </h4>
                            <p className="mt-2 text-[13px] text-[#4a423a] line-clamp-2 leading-relaxed">
                              {trip.tagline || `${trip.difficulty} Grade`}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#EAF1EC] flex items-center justify-between gap-3">
                            <div>
                              <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#6b6258]">
                                From
                              </span>
                              <span className="font-heading text-lg font-extrabold text-[#1e1915] tabular-nums">
                                {formatPriceUsd(trip.price, trip.priceUsd)}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] group-hover:bg-[#C94E12] px-4 py-2 text-xs font-semibold text-white transition-colors">
                              <span>View Details</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </ScrollReveal>

              {count > 1 && (
                <div className="flex md:hidden items-center justify-end gap-1.5 mt-1 text-[11.5px] font-medium text-[#6b6258]">
                  <span>Swipe for more</span>
                  <ArrowRight className="h-3 w-3 text-[#F47716]" aria-hidden="true" />
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
