"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TripCard } from "@/components/destinations/TripCard";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { TripDTO } from "@/lib/types";

function getPaginationRange(
  current: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function LoadMoreTripsGrid({
  trips,
  initialCount = 9,
  withReveal = true,
}: {
  trips: TripDTO[];
  initialCount?: number;
  stepCount?: number;
  withReveal?: boolean;
}) {
  const pageSize = Math.max(1, initialCount);
  const totalPages = Math.max(1, Math.ceil(trips.length / pageSize));
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement | null>(null);

  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visibleTrips = trips.slice(startIdx, startIdx + pageSize);
  const range = getPaginationRange(safePage, totalPages);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setPage(clamped);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={topRef} className="space-y-10 scroll-mt-28">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTrips.map((trip, i) =>
          withReveal ? (
            <ScrollReveal
              key={trip.slug}
              delay={(i % 3) * 80}
              distance={40}
              duration={720}
              className="h-full"
            >
              <TripCard trip={trip} index={i} />
            </ScrollReveal>
          ) : (
            <TripCard key={trip.slug} trip={trip} index={i} />
          )
        )}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#E6EFEA]"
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
              aria-label="Previous page"
              className="inline-flex items-center gap-1 rounded-full border border-[#DCE9E1] bg-white hover:border-[#138443] hover:text-[#138443] disabled:opacity-45 disabled:pointer-events-none px-3.5 py-2 text-xs font-semibold text-[#1e1915] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            {range.map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-xs font-semibold text-[#6b6258]"
                  aria-hidden="true"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToPage(item)}
                  aria-label={`Page ${item}`}
                  aria-current={item === safePage ? "page" : undefined}
                  className={`min-w-[36px] h-9 rounded-full px-3 text-xs font-bold tabular-nums transition-all cursor-pointer ${
                    item === safePage
                      ? "bg-[#138443] text-white shadow-sm"
                      : "border border-[#DCE9E1] bg-white text-[#1e1915] hover:border-[#F47716] hover:text-[#C94E12]"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              aria-label="Next page"
              className="inline-flex items-center gap-1 rounded-full border border-[#DCE9E1] bg-white hover:border-[#138443] hover:text-[#138443] disabled:opacity-45 disabled:pointer-events-none px-3.5 py-2 text-xs font-semibold text-[#1e1915] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
