"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Mountain } from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";
import { formatPriceUsd } from "@/lib/booking";
import type { TripDTO } from "@/lib/types";

export function TripCard({ trip }: { trip: TripDTO; index?: number }) {
  return (
    <Link
      href={`/destinations/${trip.slug}`}
      className="group h-full flex flex-row sm:flex-col overflow-hidden rounded-[16px] sm:rounded-[18px] bg-white border border-[#cde4d6] hover:border-[#208048] shadow-[0_10px_24px_-18px_rgba(27,86,74,0.22)] sm:shadow-[0_14px_34px_-22px_rgba(27,86,74,0.22)] hover:shadow-[0_22px_46px_-20px_rgba(32,128,72,0.28)] transition-all duration-300 sm:hover:-translate-y-1"
    >
      {/* Left Thumbnail on Mobile / Top Photo on Desktop */}
      <div className="relative w-[124px] min-h-[138px] shrink-0 sm:w-full sm:h-[248px] overflow-hidden bg-[#13382c]">
        <SafeImage
          src={trip.image}
          alt={trip.name}
          fill
          sizes="(max-width: 640px) 140px, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
        />

        <div className="absolute inset-x-2.5 top-2.5 sm:inset-x-4 sm:top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#13382c]/85 backdrop-blur-xs border border-white/20 px-2 py-0.5 sm:px-3 sm:py-1 text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] text-white truncate max-w-full">
            {trip.difficulty}
          </span>
          <span className="hidden sm:grid h-9 w-9 place-items-center rounded-full bg-white/95 text-[#1b564a] shadow-sm transition-colors duration-300 group-hover:bg-[#d4943a] group-hover:text-white">
            <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
          </span>
        </div>
      </div>

      {/* Editorial Body */}
      <div className="relative z-10 flex flex-1 min-w-0 flex-col bg-white p-3.5 sm:p-6 sm:-mt-5 sm:rounded-t-[18px]">
        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#d4943a] truncate">
          {trip.area}
        </p>

        <h3 className="mt-0.5 sm:mt-1 font-heading font-bold text-[15px] sm:text-[19px] leading-snug text-[#1e1915] group-hover:text-[#208048] line-clamp-2 transition-colors">
          {trip.name}
        </h3>

        <p className="hidden sm:line-clamp-2 mt-2 text-[13px] leading-[1.6] text-[#4a423a]">
          {trip.tagline}
        </p>

        {/* Mint-Green Duration & Altitude Badges */}
        <div className="mt-2 sm:mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-[11.5px] font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf6ef] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[#1b564a]">
            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#208048]" />
            <span>
              {trip.days} {trip.days === 1 ? "Day" : "Days"}
            </span>
          </span>

          {trip.maxAltitude > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf6ef] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[#1b564a]">
              <Mountain className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#d4943a]" />
              <span>{trip.maxAltitude.toLocaleString("en-US")} m</span>
            </span>
          )}
        </div>

        {/* Bottom Pricing & CTA Row */}
        <div className="mt-auto pt-2.5 sm:pt-4 mt-2.5 sm:mt-4 border-t border-[#dfeee5] flex items-center justify-between gap-2 tabular-nums">
          <div>
            <span className="hidden sm:block text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#6b6258]">
              From per person
            </span>
            <span className="font-heading text-[15.5px] sm:text-[19px] font-extrabold text-[#208048]">
              {formatPriceUsd(trip.price, trip.priceUsd)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[11.5px] sm:text-[12.5px] font-bold text-[#d4943a] group-hover:text-[#1b564a] transition-colors shrink-0">
            <span>View Details</span>
            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
