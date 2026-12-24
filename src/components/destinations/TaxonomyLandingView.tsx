import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Compass,
  MapPin,
  Mountain,
  ShieldCheck,
  Users,
} from "lucide-react";
import { RegionSeoContentSection } from "@/components/destinations/RegionSeoContentSection";
import { TaxonomyTripsExplorer } from "@/components/destinations/TaxonomyTripsExplorer";
import { SafeImage } from "@/components/site/SafeImage";
import { normalizeImageSrc } from "@/lib/image-src";
import type { TripDTO } from "@/lib/types";

export interface TaxonomySiblingLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface TaxonomyBreadcrumb {
  label: string;
  href?: string;
}

const MONTH_SHORT = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function summarizePeakMonths(trips: TripDTO[]): string {
  const counts = new Map<number, number>();
  for (const trip of trips) {
    for (const m of trip.seasonMonths ?? []) {
      counts.set(m, (counts.get(m) ?? 0) + 1);
    }
  }
  if (counts.size === 0) return "Mar–May & Sep–Nov";
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([m]) => m)
    .sort((a, b) => a - b);
  return top.map((m) => MONTH_SHORT[m]).filter(Boolean).join(", ");
}

export function TaxonomyLandingView({
  eyebrow,
  title,
  description,
  heroImage,
  breadcrumbs,
  trips,
  siblingTitle,
  siblings,
  seoContent,
}: {
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  breadcrumbs: TaxonomyBreadcrumb[];
  trips: TripDTO[];
  siblingTitle: string;
  siblings: TaxonomySiblingLink[];
  seoContent?: string | null;
}) {
  const maxAlt =
    trips.length > 0 ? Math.max(...trips.map((t) => t.maxAltitude)) : 0;
  const minDays =
    trips.length > 0 ? Math.min(...trips.map((t) => t.days)) : 0;
  const maxDays =
    trips.length > 0 ? Math.max(...trips.map((t) => t.days)) : 0;
  const peakMonthsLabel = summarizePeakMonths(trips);

  return (
    <div className="min-h-screen bg-white text-[#1e1915]">
      {/* 1. Full-Clarity Photographic Panorama Hero */}
      <section className="relative min-h-[430px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col justify-end overflow-hidden bg-[#13382c] text-white">
        <SafeImage
          src={normalizeImageSrc(heroImage, "/images/trips/everest.jpg")}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Top Navbar Protection Only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent"
        />

        {/* Bottom Text Legibility Scrim — keeps middle & upper background 100% open */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/80 via-black/40 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12 pb-14 sm:pb-16 pt-28">
          <div className="max-w-3xl space-y-3.5">
            <nav
              aria-label="Breadcrumb"
              className="font-heading text-[11.5px] uppercase tracking-[0.2em] font-semibold flex flex-wrap items-center gap-2 text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]"
            >
              {breadcrumbs.map((bc, idx) => (
                <span
                  key={`${bc.label}-${idx}`}
                  className="inline-flex items-center gap-2"
                >
                  {idx > 0 && <span className="text-white/45">/</span>}
                  {bc.href ? (
                    <Link
                      href={bc.href}
                      className="hover:text-[#ecc077] transition-colors"
                    >
                      {bc.label}
                    </Link>
                  ) : (
                    <span className="text-[#ecc077] font-bold">
                      {bc.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>

            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 backdrop-blur-xs px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#ecc077]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </p>

            <h1 className="font-heading font-extrabold text-[clamp(2.15rem,4.2vw,3.5rem)] text-white tracking-[-0.02em] leading-[1.06] drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
              {title}
            </h1>

            <p className="max-w-2xl text-[14.5px] sm:text-[16px] text-white/95 leading-[1.65] drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              {description}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Docked Overlap Telemetry & Action Ribbon (Zero obstruction over Hero photo) */}
      <div className="relative z-20 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 -mt-7">
        <div className="rounded-[18px] border border-[#cde4d6] bg-white px-5 py-4 sm:px-7 sm:py-5 shadow-[0_22px_50px_-24px_rgba(27,86,74,0.3)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <dl className="grid grid-cols-3 gap-4 sm:gap-8 lg:gap-10 flex-1">
            <div className="flex items-center gap-3 min-w-0">
              <span className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf6ef] text-[#208048]">
                <Compass className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6b6258] truncate">
                  Curated Routes
                </dt>
                <dd className="font-heading font-extrabold text-[17px] sm:text-[20px] text-[#1e1915] tabular-nums leading-tight">
                  {trips.length}{" "}
                  <span className="text-[12px] font-semibold text-[#6b6258]">
                    {trips.length === 1 ? "Trip" : "Trips"}
                  </span>
                </dd>
              </div>
            </div>

            <div className="flex items-center gap-3 min-w-0 border-l border-[#dfeee5] pl-4 sm:pl-8">
              <span className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf6ef] text-[#d4943a]">
                <Mountain className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6b6258] truncate">
                  Max Elevation
                </dt>
                <dd className="font-heading font-extrabold text-[17px] sm:text-[20px] text-[#1e1915] tabular-nums leading-tight">
                  {maxAlt > 0 ? `${maxAlt.toLocaleString("en-US")} m` : "—"}
                </dd>
              </div>
            </div>

            <div className="flex items-center gap-3 min-w-0 border-l border-[#dfeee5] pl-4 sm:pl-8">
              <span className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf6ef] text-[#208048]">
                <Calendar className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6b6258] truncate">
                  Duration
                </dt>
                <dd className="font-heading font-extrabold text-[17px] sm:text-[20px] text-[#1e1915] tabular-nums leading-tight">
                  {trips.length > 0
                    ? minDays === maxDays
                      ? `${minDays} Days`
                      : `${minDays}–${maxDays} Days`
                    : "Custom"}
                </dd>
              </div>
            </div>
          </dl>

          <Link
            href={`/contact?trip=${encodeURIComponent(title)}`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-colors shrink-0"
          >
            <span>Plan Custom Trip</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* 3. Mint-Green Regions / Sub-Destinations Strip */}
      {siblings.length > 0 && (
        <section
          aria-label={siblingTitle}
          className="mt-8 w-full bg-[#eaf6ef] border-t border-b border-[#cbe4d5]"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#208048]">
                {siblingTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {siblings.map((sib) => (
                <Link
                  key={sib.href}
                  href={sib.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold transition-all ${
                    sib.active
                      ? "bg-[#208048] text-white shadow-xs"
                      : "border border-[#cde4d6] bg-white text-[#1e1915] hover:border-[#208048] hover:bg-[#208048] hover:text-white"
                  }`}
                >
                  <span>{sib.label}</span>
                  <ArrowRight className="h-3 w-3 opacity-70" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Interactive Expedition Explorer Grid / List with Numbered Pagination */}
      <section className="w-full bg-white">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          {trips.length > 0 ? (
            <TaxonomyTripsExplorer title={title} trips={trips} />
          ) : (
            <div className="rounded-[20px] border border-[#cde4d6] bg-[#eaf6ef]/65 p-10 text-center space-y-4">
              <h2 className="font-heading font-bold text-2xl text-[#1e1915]">
                Bespoke {title} Departures Available
              </h2>
              <p className="text-sm text-[#4a423a] max-w-xl mx-auto">
                Our Kathmandu logistics team organizes custom guided departures
                across this corridor year-round. Explore all open routes or
                request a tailored itinerary.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/destinations"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#cde4d6] bg-white hover:border-[#208048] hover:text-[#208048] px-5 py-2.5 text-[13px] font-semibold text-[#1e1915] transition-colors"
                >
                  <span>Browse All Destinations</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  Request Custom Route
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Mint-Green Destination Essentials + Logo-Emerald Support Banner */}
      <section className="w-full bg-[#eaf6ef] border-t border-[#cbe4d5]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-[16px] border border-[#cde4d6] bg-white p-5 sm:p-6 space-y-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#eaf6ef] text-[#208048]">
                <Calendar className="h-5 w-5" />
              </span>
              <h3 className="font-heading font-bold text-[16px] text-[#1e1915]">
                Best Travel Windows
              </h3>
              <p className="text-[13.5px] text-[#4a423a] leading-relaxed">
                Peak trail visibility and stable weather typically fall in{" "}
                <strong className="font-semibold text-[#1b564a]">
                  {peakMonthsLabel}
                </strong>
                , with curated off-season cultural routes open year-round.
              </p>
            </div>

            <div className="rounded-[16px] border border-[#cde4d6] bg-white p-5 sm:p-6 space-y-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#eaf6ef] text-[#208048]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h3 className="font-heading font-bold text-[16px] text-[#1e1915]">
                Permits &amp; Local Licensing
              </h3>
              <p className="text-[13.5px] text-[#4a423a] leading-relaxed">
                TIMS cards, national park entries, restricted-area permits, and
                domestic mountain flights are arranged directly by our licensed
                Kathmandu team.
              </p>
            </div>

            <div className="rounded-[16px] border border-[#cde4d6] bg-white p-5 sm:p-6 space-y-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#eaf6ef] text-[#208048]">
                <Users className="h-5 w-5" />
              </span>
              <h3 className="font-heading font-bold text-[16px] text-[#1e1915]">
                Flexible Small-Group Pace
              </h3>
              <p className="text-[13.5px] text-[#4a423a] leading-relaxed">
                Join fixed departures or book private family and photography
                pacing with veteran guides trained in altitude safety.
              </p>
            </div>
          </div>

          {/* Rich Logo-Emerald Custom Operations Callout */}
          <div className="rounded-[20px] border border-[#19673c] bg-gradient-to-r from-[#1b6e40] via-[#208048] to-[#19673c] p-6 sm:p-8 lg:p-10 shadow-[0_20px_44px_-20px_rgba(32,128,72,0.42)] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ecc077]">
                Mundum Travels · Kathmandu Operations
              </p>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                Need a Custom Paced Itinerary in {title}?
              </h2>
              <p className="text-sm sm:text-[15px] text-[#e0f5ea] leading-relaxed">
                Every trek is led by licensed Nepali mountain guides with
                flexible acclimatization days, permit handling, and private
                departures built around your dates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors"
              >
                <span>Plan Custom Expedition</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/compare"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/15 hover:bg-white hover:text-[#1b6e40] px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>Compare Routes</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {seoContent && (
        <div className="bg-white pt-10">
          <RegionSeoContentSection regionName={title} seoContent={seoContent} />
        </div>
      )}
    </div>
  );
}
