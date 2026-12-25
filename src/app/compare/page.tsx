import { Suspense } from "react";
import type { Metadata } from "next";
import { TripComparePageClient } from "@/components/destinations/TripComparePageClient";
import { getComparableTrips } from "@/lib/data";

export const metadata: Metadata = {
  title: "Compare Nepal Treks & Expeditions",
  description:
    "Compare Himalayan treks and expeditions in Nepal side by side — evaluate duration, maximum altitude, trail difficulty, best seasons, and all-inclusive tariffs.",
  alternates: {
    canonical: "/compare",
  },
};

async function CompareDataGate() {
  const catalog = await getComparableTrips();
  return <TripComparePageClient catalog={catalog} />;
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9FAF9] pt-28 pb-20 px-4">
          <div className="mx-auto max-w-7xl rounded-[18px] border border-[#E2E8E4] bg-white p-12 text-center text-sm font-semibold text-[#138443]">
            Loading expedition comparison...
          </div>
        </div>
      }
    >
      <CompareDataGate />
    </Suspense>
  );
}
