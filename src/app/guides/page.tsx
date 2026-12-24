import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { GuidesDirectoryClient } from "@/components/guides/GuidesDirectoryClient";
import { TripCard } from "@/components/destinations/TripCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { SafeImage } from "@/components/site/SafeImage";
import { getPublishedTrips } from "@/lib/data";
import prisma from "@/lib/prisma";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: "Himalayan Travel Guides & Trail Stop Wikis",
  description:
    "Explore in-depth guides for Kathmandu, Lukla, Namche Bazaar, Pokhara, and iconic Himalayan trail stops written by local expedition leads.",
};

function estimateReadingMinutes(html: string): number {
  const plain = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(2, Math.round(words / 200));
}

export default async function GuidesIndexPage() {
  await connection();

  const [rawGuides, allTrips] = await Promise.all([
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
    }),
    getPublishedTrips(),
  ]);

  const guides = rawGuides.map((g) => ({
    id: g.id,
    slug: g.slug,
    title: g.title,
    subtitle: g.subtitle || "",
    location: g.location || "Nepal",
    heroImage: g.heroImage || "/images/trips/kathmandu.jpg",
    readMins: estimateReadingMinutes(g.content || ""),
    updatedLabel: g.updatedAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }));

  const uniqueLocations = new Set(
    guides.map((g) => g.location.trim() || "Nepal")
  ).size;
  const featuredTrips = allTrips.slice(0, 3);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Travel Guides", path: "/guides" },
        ])}
      />

      <div className="min-h-screen bg-white text-[#1e1915]">
        {/* Split Editorial Hero with Vivid Bright Photography Collage (Zero Dark Wash) */}
        <section className="bg-[#f6fbf8] border-b border-[#cde4d6] pt-24 sm:pt-32 pb-10 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 text-xs text-[#6b6258]"
              >
                <Link href="/" className="hover:text-[#208048] transition-colors">
                  Home
                </Link>
                <span className="text-[#cde4d6]">/</span>
                <span className="font-semibold text-[#1b564a]">
                  Travel Guides
                </span>
              </nav>

              <span className="inline-flex items-center gap-2 rounded-full border border-[#cde4d6] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#b3751e]">
                <Compass className="h-3.5 w-3.5 text-[#d4943a]" />
                <span>Mundum Trail Encyclopaedia</span>
              </span>

              <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#1e1915]">
                Himalayan{" "}
                <span className="text-[#208048]">Travel Guides</span>
              </h1>

              <p className="text-sm sm:text-base text-[#4a423a] leading-relaxed">
                Cultural insights, permit advisories, altitude tips, and trail
                village guides across Nepal, Tibet, and Bhutan—curated directly by
                our Kathmandu operations team.
              </p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
                <div className="rounded-[12px] bg-white border border-[#cde4d6] px-2.5 py-2.5 sm:p-3.5 min-w-0">
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6b6258]">
                    <BookOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#208048] shrink-0" />
                    <span className="truncate">Guides</span>
                  </div>
                  <p className="font-heading text-[13.5px] sm:text-lg font-bold text-[#1e1915] mt-1 tabular-nums leading-tight truncate">
                    {guides.length > 0 ? guides.length : "Playbook"}
                  </p>
                </div>
                <div className="rounded-[12px] bg-white border border-[#cde4d6] px-2.5 py-2.5 sm:p-3.5 min-w-0">
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6b6258]">
                    <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#d4943a] shrink-0" />
                    <span className="truncate">Regions</span>
                  </div>
                  <p className="font-heading text-[13.5px] sm:text-lg font-bold text-[#1e1915] mt-1 tabular-nums leading-tight truncate">
                    {uniqueLocations > 0 ? uniqueLocations : 3} Countries
                  </p>
                </div>
                <div className="rounded-[12px] bg-white border border-[#cde4d6] px-2.5 py-2.5 sm:p-3.5 min-w-0">
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6b6258]">
                    <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#208048] shrink-0" />
                    <span className="truncate">Authored</span>
                  </div>
                  <p className="font-heading text-[13.5px] sm:text-lg font-bold text-[#1e1915] mt-1 leading-tight truncate">
                    Local Leads
                  </p>
                </div>
              </div>
            </div>

            {/* Right Dual Scenic Photo Frame — 100% Full Clarity Upright Photography */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
              <div className="col-span-7 relative min-h-[220px] sm:min-h-[340px] overflow-hidden rounded-[16px] sm:rounded-[20px] border border-[#cde4d6] shadow-md">
                <SafeImage
                  src="/images/hillary-bridge-namche.jpg"
                  alt="Trekkers crossing the Hillary suspension bridge in Khumbu"
                  fill
                  priority
                  sizes="(max-width: 1024px) 58vw, 360px"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <span className="absolute inset-x-3 bottom-2.5 text-[11px] sm:text-xs font-semibold leading-tight text-white">
                  Khumbu Trail Corridors
                </span>
              </div>

              <div className="col-span-5 flex flex-col gap-2.5 sm:gap-4">
                <div className="relative flex-1 min-h-[104px] sm:min-h-[160px] overflow-hidden rounded-[14px] sm:rounded-[18px] border border-[#cde4d6] shadow-sm">
                  <SafeImage
                    src="/images/trips/kathmandu.jpg"
                    alt="Kathmandu valley heritage stupa"
                    fill
                    priority
                    sizes="(max-width: 1024px) 42vw, 240px"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <span className="absolute inset-x-2.5 sm:inset-x-3 bottom-2 sm:bottom-2.5 text-[10.5px] sm:text-[11px] font-semibold leading-tight text-white">
                    Kathmandu &amp; Heritage
                  </span>
                </div>

                <div className="relative flex-1 min-h-[104px] sm:min-h-[160px] overflow-hidden rounded-[14px] sm:rounded-[18px] border border-[#e7cfa8] shadow-sm">
                  <SafeImage
                    src="/images/trips/langtang.jpg"
                    alt="Langtang alpine ridges and villages"
                    fill
                    sizes="(max-width: 1024px) 42vw, 240px"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <span className="absolute inset-x-2.5 sm:inset-x-3 bottom-2 sm:bottom-2.5 text-[10.5px] sm:text-[11px] font-semibold leading-tight text-white">
                    Alpine Passes &amp; Lodges
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Guides Directory + Interactive Himalayan Handbook */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
          <GuidesDirectoryClient guides={guides} />

          {/* Recommended Expeditions Preview */}
          {featuredTrips.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#cde4d6] pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b3751e]">
                    From Guide to Trail
                  </span>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915] mt-0.5">
                    Featured Himalayan Journeys
                  </h2>
                </div>
                <Link
                  href="/destinations"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#208048] hover:underline"
                >
                  <span>Browse All Packages</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredTrips.map((trip, i) => (
                  <TripCard key={trip.slug} trip={trip} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* Cross-Links to Companion Travel Guide Sections */}
          <div className="rounded-[20px] border border-[#cde4d6] bg-[#eaf6ef] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b3751e]">
                Continue Exploring
              </p>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#1e1915]">
                Explore Field Dispatches, Route Tables &amp; Booking Protection
              </h2>
              <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
                Read trail condition reports from active guides, compare trekking
                elevations, or review our 20% deposit flexibility guarantee.
              </p>
            </div>
            <div className="flex flex-wrap md:justify-end gap-2.5">
              <Link
                href="/journal"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#208048] hover:bg-[#1b564a] px-4 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <span>Field Journal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/treks"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-white hover:border-[#208048] px-4 py-2.5 text-xs font-bold text-[#1b564a] transition-colors"
              >
                <span>Trekking Routes</span>
              </Link>
              <Link
                href="/booking-policy"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e7cfa8] bg-[#fdf6eb] hover:bg-[#f8ebd5] px-4 py-2.5 text-xs font-bold text-[#9a6315] transition-colors"
              >
                <span>Booking Policy</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
