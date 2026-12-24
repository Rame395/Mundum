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
      className="group h-full flex flex-col overflow-hidden rounded-[18px] bg-white border border-[#cde4d6] hover:border-[#208048] shadow-[0_14px_34px_-22px_rgba(27,86,74,0.22)] hover:shadow-[0_22px_46px_-20px_rgba(32,128,72,0.28)] transition-all duration-300 hover:-translate-y-1"
    >
      {/* Top Expedition Photo */}
      <div className="relative h-[230px] sm:h-[248px] w-full overflow-hidden bg-[#13382c]">
        <SafeImage
          src={trip.image}
          alt={trip.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
        />

        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#13382c]/85 backdrop-blur-xs border border-white/20 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white">
            {trip.difficulty}
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-[#1b564a] shadow-sm transition-colors duration-300 group-hover:bg-[#d4943a] group-hover:text-white">
            <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
          </span>
        </div>
      </div>

      {/* Overlapping Crisp White Editorial Sheet */}
      <div className="-mt-5 relative z-10 flex flex-1 flex-col rounded-t-[18px] bg-white p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#d4943a] truncate">
          {trip.area}
        </p>

        <h3 className="mt-1 font-heading font-bold text-[18px] sm:text-[19px] leading-snug text-[#1e1915] group-hover:text-[#208048] line-clamp-2 transition-colors">
          {trip.name}
        </h3>

        <p className="mt-2 text-[13px] leading-[1.6] text-[#4a423a] line-clamp-2">
          {trip.tagline}
        </p>

        {/* Mint-Green Duration & Altitude Badges */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[11.5px] font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf6ef] px-2.5 py-1 text-[#1b564a]">
            <Clock className="h-3.5 w-3.5 text-[#208048]" />
            <span>
              {trip.days} {trip.days === 1 ? "Day" : "Days"}
            </span>
          </span>

          {trip.maxAltitude > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf6ef] px-2.5 py-1 text-[#1b564a]">
              <Mountain className="h-3.5 w-3.5 text-[#d4943a]" />
              <span>{trip.maxAltitude.toLocaleString("en-US")} m</span>
            </span>
          )}
        </div>

        {/* Bottom Pricing & CTA Row */}
        <div className="mt-auto pt-4 mt-4 border-t border-[#dfeee5] flex items-center justify-between gap-2 tabular-nums">
          <div>
            <span className="block text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#6b6258]">
              From per person
            </span>
            <span className="font-heading text-[18px] sm:text-[19px] font-extrabold text-[#208048]">
              {formatPriceUsd(trip.price, trip.priceUsd)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#d4943a] group-hover:text-[#1b564a] transition-colors">
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
