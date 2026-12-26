import { Suspense } from "react";
import type { Metadata } from "next";
import { TripComparePageClient } from "@/components/destinations/TripComparePageClient";
import { DirectoryGridSkeleton } from "@/components/site/PageSkeletons";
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
    <Suspense fallback={<DirectoryGridSkeleton />}>
      <CompareDataGate />
    </Suspense>
  );
}
