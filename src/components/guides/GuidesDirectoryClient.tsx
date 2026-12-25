"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  FileCheck2,
  HeartPulse,
  MapPin,
  Search,
  Sun,
  X,
} from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";
import { normalizeImageSrc } from "@/lib/image-src";

export interface TravelGuideCardItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  heroImage: string;
  readMins: number;
  updatedLabel: string;
}

const HANDBOOK_TOPICS = [
  {
    id: "permits",
    icon: FileCheck2,
    tag: "Entry & Documentation",
    title: "Nepal Permits, TIMS & Restricted Zones",
    summary:
      "Every trek requires a valid passport, two passport photos, and region-specific conservation passes (Sagarmatha, ACAP, Langtang, or Manaslu RAP). Our Kathmandu office pre-issues all permits prior to trailhead departure.",
    highlights: [
      "Standard Parks: ACAP, Sagarmatha & Langtang (~NPR 3,000 per park)",
      "Restricted Trails: Manaslu, Upper Mustang & Dolpo require a licensed guide & min. 2 trekkers",
      "Peak Climbing: NMA permits required for Island Peak, Mera & Lobuche East",
    ],
  },
  {
    id: "altitude",
    icon: HeartPulse,
    tag: "Health & Safety",
    title: "Acclimatization & Altitude Pacing",
    summary:
      "Safe ascent above 3,000m relies on slow daily sleeping gains, scheduled rest days (e.g. Namche Bazaar & Dingboche), and 4+ liters of daily hydration with electrolytes.",
    highlights: [
      "Limit sleeping elevation gain to 300–500m per night above 3,000m",
      "Morning & evening pulse oximeter SpO₂ monitoring by lead guides",
      "Carry comprehensive high-altitude helicopter evacuation insurance",
    ],
  },
  {
    id: "seasons",
    icon: Sun,
    tag: "Climate Calendar",
    title: "Best Himalayan Trekking Windows",
    summary:
      "Nepal offers two flagship clear-sky windows—Spring (March–May) and Autumn (September–November)—while Upper Mustang & Dolpo remain dry even during summer monsoon.",
    highlights: [
      "Spring (Mar–May): Blooming rhododendrons, mild temps, 8,000m base camp season",
      "Autumn (Sep–Nov): Crisp post-monsoon air, festival season, sharpest mountain visibility",
      "Winter (Dec–Feb): Quiet lower trails (Poon Hill, Langtang, Mardi Himal)",
    ],
  },
  {
    id: "packing",
    icon: Backpack,
    tag: "Gear & Porters",
    title: "Layering System & Duffel Preparation",
    summary:
      "Temperatures swing from sunny 18°C valleys to -12°C pass mornings. Dress in breathable merino base layers, fleece mid-layers, a waterproof shell, and a -15°C down parka.",
    highlights: [
      "12–15 kg soft duffel limit per trekker carried by insured porters",
      "Broken-in waterproof trekking boots & merino wool socks prevent blisters",
      "UV400 glacier sunglasses, trekking poles & headlamps are mandatory above 4,000m",
    ],
  },
] as const;

export function GuidesDirectoryClient({
  guides,
}: {
  guides: TravelGuideCardItem[];
}) {
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeHandbook, setActiveHandbook] = useState<string>("permits");

  const locations = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of guides) {
      const loc = g.location.trim() || "Nepal";
      counts.set(loc, (counts.get(loc) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [guides]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guides.filter((g) => {
      const loc = g.location.trim() || "Nepal";
      if (selectedLocation !== "All" && loc !== selectedLocation) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q)
      );
    });
  }, [guides, selectedLocation, searchQuery]);

  const currentTopic =
    HANDBOOK_TOPICS.find((t) => t.id === activeHandbook) ?? HANDBOOK_TOPICS[0];
  const CurrentTopicIcon = currentTopic.icon;

  return (
    <div className="space-y-14">
      {/* Published Travel Guides (or Clean Invite if Admin Hasn't Published Yet) */}
      {guides.length > 0 ? (
        <div className="space-y-7">
          {/* Interactive Search & Location Filter Strip */}
          <div className="rounded-[18px] border border-[#DCE9E1] bg-[#F8FBF9] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedLocation("All")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedLocation === "All"
                    ? "bg-[#138443] text-white shadow-xs"
                    : "bg-white border border-[#DCE9E1] text-[#138443] hover:border-[#138443]"
                }`}
              >
                All Stops ({guides.length})
              </button>
              {locations.map((loc) => (
                <button
                  key={loc.name}
                  type="button"
                  onClick={() => setSelectedLocation(loc.name)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    selectedLocation === loc.name
                      ? "bg-[#138443] text-white shadow-xs"
                      : "bg-white border border-[#DCE9E1] text-[#4a423a] hover:text-[#138443] hover:border-[#138443]"
                  }`}
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>
                    {loc.name} ({loc.count})
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80 shrink-0">
              <Search
                className="h-4 w-4 text-[#6b6258] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search towns, passes, or regions..."
                aria-label="Search travel guides"
                className="w-full rounded-full border border-[#DCE9E1] bg-white pl-10 pr-9 py-2 text-xs sm:text-sm text-[#1e1915] placeholder:text-[#8c8175] focus:border-[#138443] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear travel guide search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6258] hover:text-[#1e1915] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[#DCE9E1] bg-[#F8FBF9] p-10 text-center space-y-3">
              <BookOpen className="h-8 w-8 text-[#138443] mx-auto" />
              <p className="font-heading text-xl font-bold text-[#1e1915]">
                No guides match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLocation("All");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
              >
                Show All Guides
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Spotlight First Card + 2-Column Editorial Rows */}
              {filtered[0] && (
                <Link
                  href={`/guides/${filtered[0].slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[20px] border border-[#DCE9E1] bg-white shadow-sm hover:border-[#138443] hover:shadow-xl transition-all"
                >
                  <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[300px] overflow-hidden bg-[#F4F9F6]">
                    <SafeImage
                      src={normalizeImageSrc(
                        filtered[0].heroImage,
                        "/images/trips/kathmandu.jpg"
                      )}
                      alt={filtered[0].title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-[11px] font-bold text-[#138443] shadow-xs">
                      <MapPin className="h-3.5 w-3.5 text-[#F47716]" />
                      {filtered[0].location}
                    </span>
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#6b6258]">
                        <span className="rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-2.5 py-0.5 text-[11px] font-bold text-[#C94E12]">
                          Featured Stop Guide
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#138443]" />
                          {filtered[0].readMins} min read
                        </span>
                      </div>

                      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915] group-hover:text-[#138443] transition-colors leading-snug">
                        {filtered[0].title}
                      </h2>

                      {filtered[0].subtitle && (
                        <p className="text-sm text-[#4a423a] leading-relaxed line-clamp-3">
                          {filtered[0].subtitle}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F4F9F6] pt-4 text-xs font-bold text-[#138443]">
                      <span>Read Complete Stop Guide</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              )}

              {filtered.length > 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filtered.slice(1).map((g) => (
                    <Link
                      key={g.id}
                      href={`/guides/${g.slug}`}
                      className="group rounded-[18px] border border-[#DCE9E1] bg-white hover:border-[#138443] hover:shadow-md p-4 flex flex-col sm:flex-row gap-4 transition-all"
                    >
                      <div className="relative h-40 sm:h-auto sm:w-44 shrink-0 overflow-hidden rounded-[12px] bg-[#F4F9F6]">
                        <SafeImage
                          src={normalizeImageSrc(
                            g.heroImage,
                            "/images/trips/kathmandu.jpg"
                          )}
                          alt={g.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 180px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="flex flex-col justify-between gap-3 py-1 min-w-0 flex-1">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                            <span className="inline-flex items-center gap-1 text-[#C94E12]">
                              <MapPin className="h-3 w-3" />
                              {g.location}
                            </span>
                            <span className="text-[#DCE9E1]">·</span>
                            <span className="text-[#6b6258] inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-[#138443]" />
                              {g.updatedLabel}
                            </span>
                          </div>

                          <h3 className="font-heading text-lg font-bold text-[#1e1915] group-hover:text-[#138443] transition-colors leading-snug line-clamp-2">
                            {g.title}
                          </h3>

                          {g.subtitle && (
                            <p className="text-xs text-[#4a423a] line-clamp-2 leading-relaxed">
                              {g.subtitle}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#138443]">
                          <span>Read Guide ({g.readMins} min)</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Interactive Essential Himalayan Planning Playbook (Always Useful Even Before CMS Guides Are Added) */}
      <section className="rounded-[20px] sm:rounded-[22px] border border-[#DCE9E1] bg-[#F8FBF9] p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DCE9E1] pb-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#C94E12]">
              <Compass className="h-3.5 w-3.5 text-[#F47716]" />
              <span>Pre-Departure Field Handbook</span>
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915]">
              Essential Himalayan Planning Guide
            </h2>
            <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
              Practical preparation checklists covering trekking permits, altitude
              medicine, weather windows, and packing weights curated by our
              Kathmandu guides.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-2.5 text-xs font-bold text-white transition-colors shrink-0"
          >
            <span>Ask a Local Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Vertical Chapter Switcher */}
          <div className="lg:col-span-5 space-y-2.5">
            {HANDBOOK_TOPICS.map((topic, idx) => {
              const Icon = topic.icon;
              const active = topic.id === currentTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveHandbook(topic.id)}
                  className={`w-full text-left rounded-[14px] border p-3.5 sm:p-4 flex items-center gap-3 sm:gap-3.5 transition-all cursor-pointer ${
                    active
                      ? "bg-[#0B3D20] border-[#0B3D20] text-white shadow-sm"
                      : "bg-white border-[#DCE9E1] text-[#1e1915] hover:border-[#138443]"
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-[10px] ${
                      active
                        ? "bg-white/15 text-[#FDBA74]"
                        : "bg-[#F4F9F6] text-[#138443]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[10px] font-bold uppercase tracking-wider ${
                        active ? "text-[#FDBA74]" : "text-[#C94E12]"
                      }`}
                    >
                      Chapter 0{idx + 1} · {topic.tag}
                    </span>
                    <span className="block font-heading text-sm sm:text-base font-bold leading-snug line-clamp-2 sm:line-clamp-1">
                      {topic.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Brief Panel */}
          <div className="lg:col-span-7 rounded-[18px] border border-[#DCE9E1] bg-white p-5 sm:p-8 space-y-5 shadow-2xs">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-3 py-0.5 text-[11px] font-bold text-[#C94E12]">
                  {currentTopic.tag}
                </span>
                <h3 className="font-heading text-2xl font-bold text-[#1e1915]">
                  {currentTopic.title}
                </h3>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F4F9F6] border border-[#DCE9E1] text-[#138443]">
                <CurrentTopicIcon className="h-5 w-5" />
              </span>
            </div>

            <p className="text-sm text-[#4a423a] leading-relaxed">
              {currentTopic.summary}
            </p>

            <div className="space-y-2.5 pt-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#138443]">
                Key Field Rules
              </p>
              <ul className="space-y-2.5">
                {currentTopic.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1]/80 px-4 py-3 text-xs sm:text-sm text-[#1e1915]"
                  >
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-[#F47716] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
