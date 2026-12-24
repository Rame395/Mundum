"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  BedDouble,
  BookOpen,
  Bus,
  CalendarRange,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Expand,
  FileText,
  Flag,
  Footprints,
  Gauge,
  Globe,
  Heart,
  HelpCircle,
  Images,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  MapPinned,
  Menu,
  Minus,
  Mountain,
  PenLine,
  PlayCircle,
  Share2,
  ShieldCheck,
  Star,
  Sun,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BookingPanel } from "@/components/destinations/BookingPanel";
import { ElevationProfile } from "@/components/destinations/ElevationProfile";
import { TripCard } from "@/components/destinations/TripCard";
import { TripCompareModal } from "@/components/destinations/TripCompareModal";
import WriteReviewModal from "@/components/reviews/WriteReviewModal";
import { TripVoiceoverPlayer } from "@/components/destinations/TripVoiceoverPlayer";
import { TripWeatherWidget } from "@/components/destinations/TripWeatherWidget";
import { CATEGORIES, REGIONS } from "@/data/trips";
import type {
  ComparableTripDTO,
  TripCustomSectionDTO,
  TripDTO,
} from "@/lib/types";
import {
  addCompareTripSlug,
  toggleSavedTripSlug,
  useCompareTripSlugs,
  useSavedTripSlugs,
} from "@/lib/trip-client-store";
import { downloadTripPdf } from "@/lib/trip-pdf";
import { formatPriceUsd } from "@/lib/booking";
import { trackViewTrip } from "@/lib/analytics";
import {
  matchTravelGuideForDayTitle,
  type TravelGuideSummaryDTO,
} from "@/lib/travel-guides";
import {
  formatSeasonRange,
  resolveTripWeatherLocation,
} from "@/lib/weather-locations";
import {
  buildResolvedEssentialGuides,
  extractWhyChooseSection,
  formatTripHeadline,
  resolveGearList,
  type EssentialGuideTopicKey,
} from "@/lib/trip-seo-sections";

function EssentialTopicIcon({
  topicKey,
  className = "h-4 w-4",
}: {
  topicKey: EssentialGuideTopicKey | "custom";
  className?: string;
}) {
  switch (topicKey) {
    case "difficulty":
      return <Gauge className={className} />;
    case "best-time":
      return <Sun className={className} />;
    case "accommodation":
      return <BedDouble className={className} />;
    case "food-meals":
      return <Utensils className={className} />;
    case "transportation":
      return <Bus className={className} />;
    case "permits":
      return <FileText className={className} />;
    case "altitude-sickness":
      return <AlertTriangle className={className} />;
    case "safety":
      return <ShieldCheck className={className} />;
    default:
      return <Info className={className} />;
  }
}

function CompareArrowsIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 3l4 4-4 4" />
      <path d="M4 7h16" />
      <path d="M8 21l-4-4 4-4" />
      <path d="M20 17H4" />
    </svg>
  );
}

function PdfDocumentIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M12 18v-6" />
      <path d="M9.5 15.5L12 18l2.5-2.5" />
    </svg>
  );
}

function formatSlugLabel(slug: string, kind: "region" | "category"): string {
  if (kind === "region") {
    const found = REGIONS.find((r) => r.id === slug);
    if (found) return found.label;
  } else {
    const found = CATEGORIES.find((c) => c.id === slug);
    if (found) return found.label;
  }
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatStageLabel(day: string, unit: string): string {
  const trimmed = day.trim();
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `${unit} ${trimmed}`;
}

function formatPaddedStageLabel(day: string, unit: string): string {
  const trimmed = day.trim();
  const numMatch = /^(?:(?:day|stage)\s+)?(\d+)$/i.exec(trimmed);
  if (numMatch) {
    return `${unit} ${numMatch[1].padStart(2, "0")}`;
  }
  if (/^(day|stage)\b/i.test(trimmed)) return trimmed;
  return `${unit} ${trimmed}`;
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function departureStatusStyle(status: string): string {
  switch (status) {
    case "GUARANTEED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "LIMITED":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "SOLD_OUT":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "CANCELLED":
      return "bg-slate-100 text-[#4a423a] border-slate-200";
    default:
      return "bg-[#eaf6ef] text-[#1b564a] border-[#cde4d6]";
  }
}

function splitHighlight(text: string): { title: string | null; body: string } {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx <= 60) {
    const title = text.slice(0, colonIdx).trim();
    const body = text.slice(colonIdx + 1).trim();
    if (title && body) return { title, body };
  }
  return { title: null, body: text };
}

function renderInlineEmphasis(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#111827]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderTextBlockLines(lines: string[], key: number | string) {
  const allBullets =
    lines.length > 0 &&
    lines.every((l) => l.startsWith("- ") || l.startsWith("• "));

  if (allBullets) {
    return (
      <ul key={key} className="space-y-2.5 pl-1">
        {lines.map((line, lIdx) => (
          <li
            key={lIdx}
            className="flex items-start gap-2.5 text-[15px] font-[450] leading-[1.78] text-[#1e1915]"
          >
            <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#208048] shrink-0" />
            <span>{renderInlineEmphasis(line.replace(/^[-•]\s+/, ""))}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p
      key={key}
      className="text-[15.5px] sm:text-[16px] font-[450] leading-[1.82] text-[#2f2822] whitespace-pre-line"
    >
      {renderInlineEmphasis(lines.join("\n"))}
    </p>
  );
}

function renderFormattedRichText(content: string) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3.5">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length === 0) return null;

        const first = lines[0];
        if (first.startsWith("## ") || first.startsWith("### ")) {
          const isH5 = first.startsWith("### ");
          const headingText = first.slice(isH5 ? 4 : 3).trim();
          const restLines = lines.slice(1);
          const headingEl = isH5 ? (
            <h5
              key={`${bIdx}-h`}
              className="font-heading text-lg font-bold text-[#1e1915] pt-2 first:pt-0"
            >
              {renderInlineEmphasis(headingText)}
            </h5>
          ) : (
            <h4
              key={`${bIdx}-h`}
              className="font-heading text-xl sm:text-[22px] font-bold text-[#1b564a] pt-3 first:pt-0 tracking-tight"
            >
              {renderInlineEmphasis(headingText)}
            </h4>
          );

          if (restLines.length === 0) return headingEl;
          return (
            <div key={bIdx} className="space-y-2.5">
              {headingEl}
              {renderTextBlockLines(restLines, `${bIdx}-body`)}
            </div>
          );
        }

        return renderTextBlockLines(lines, bIdx);
      })}
    </div>
  );
}

function renderCustomSection(sec: TripCustomSectionDTO) {
  if (sec.style === "callout") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-[#cde4d6] bg-[#f6fbf8] px-5 py-4 sm:px-6 sm:py-5 space-y-2.5"
      >
        <div className="flex items-center gap-2">
          <Info className="h-4.5 w-4.5 text-[#208048] shrink-0" />
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#1e1915]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "note") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-[#cde4d6] border-l-4 border-l-[#208048] bg-[#f6fbf8] px-5 py-4 sm:px-6 sm:py-5 space-y-2"
      >
        <h3 className="font-heading text-lg sm:text-xl font-bold text-[#1e1915]">
          {sec.title}
        </h3>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  if (sec.style === "warning") {
    return (
      <div
        key={sec.id}
        className="rounded-[14px] border border-[#e7cfa8] bg-[#fdf6eb] px-5 py-4 sm:px-6 sm:py-5 space-y-2.5"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4.5 w-4.5 text-[#b3751e] shrink-0" />
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#1e1915]">
            {sec.title}
          </h3>
        </div>
        {renderFormattedRichText(sec.content)}
      </div>
    );
  }

  return (
    <div key={sec.id} className="space-y-4">
      <h3 className="font-heading text-2xl sm:text-[26px] font-bold text-[#1e1915] tracking-tight">
        {sec.title}
      </h3>
      {renderFormattedRichText(sec.content)}
    </div>
  );
}

export function TripDetailView({
  trip,
  related,
  comparableTrips = [],
  whatsappNumber,
  travelGuides = [],
}: {
  trip: TripDTO;
  related: TripDTO[];
  comparableTrips?: ComparableTripDTO[];
  whatsappNumber?: string;
  travelGuides?: TravelGuideSummaryDTO[];
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mapLightboxOpen, setMapLightboxOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShareTrip = async () => {
    if (typeof window === "undefined") return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: trip.name, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };
  const [activeDayImage, setActiveDayImage] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [mainNavHidden, setMainNavHidden] = useState(false);
  const [openDays, setOpenDays] = useState<Set<number>>(
    () => new Set(trip.itinerary.map((_, i) => i))
  );
  const resolvedEssentialGuides = useMemo(
    () => buildResolvedEssentialGuides(trip),
    [trip]
  );

  const [openGuideIds, setOpenGuideIds] = useState<Set<string>>(() => {
    const initialIds = buildResolvedEssentialGuides(trip)
      .slice(0, 2)
      .map((g) => g.id);
    return new Set(initialIds);
  });

  const savedSlugs = useSavedTripSlugs();
  const compareSlugs = useCompareTripSlugs();
  const isSaved = savedSlugs.includes(trip.slug);
  const isInCompare = compareSlugs.includes(trip.slug);
  const [requestedDeparture, setRequestedDeparture] = useState<{
    isoDate: string;
    token: number;
  } | null>(null);

  const handleOpenCompare = () => {
    addCompareTripSlug(trip.slug);
    setCompareModalOpen(true);
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await downloadTripPdf(trip);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  useEffect(() => {
    trackViewTrip({
      slug: trip.slug,
      name: trip.name,
      price: trip.price,
      country: trip.country,
      region: trip.region,
    });
  }, [trip.slug, trip.name, trip.price, trip.country, trip.region]);

  const unit = trip.days === 1 ? "Stage" : "Day";

  const allPhotos = useMemo(
    () =>
      Array.from(
        new Set([trip.image, ...(trip.gallery ?? [])].filter(Boolean))
      ),
    [trip.image, trip.gallery]
  );

  const profile = useMemo(
    () =>
      trip.itinerary.map((d) => ({
        label: d.title,
        sub: formatStageLabel(d.day, unit),
        altitude: d.altitude,
      })),
    [trip.itinerary, unit]
  );

  const resolvedDayGuides = useMemo(() => {
    const map = new Map<number, { label: string; href: string }>();
    const autoAttachedSlugs = new Set<string>();

    trip.itinerary.forEach((d, idx) => {
      const explicitLabel = d.guideLabel?.trim();
      const explicitHref = d.guideUrl?.trim() || "";
      if (explicitLabel) {
        map.set(idx, { label: explicitLabel, href: explicitHref });
        return;
      }

      if (travelGuides.length > 0) {
        const matched = matchTravelGuideForDayTitle(d.title, travelGuides);
        if (matched && !autoAttachedSlugs.has(matched.slug)) {
          autoAttachedSlugs.add(matched.slug);
          map.set(idx, {
            label: matched.title,
            href: `/guides/${matched.slug}`,
          });
        }
      }
    });

    return map;
  }, [trip.itinerary, travelGuides]);

  const avgRating = useMemo(() => {
    if (trip.reviews.length === 0) return null;
    const sum = trip.reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / trip.reviews.length;
  }, [trip.reviews]);

  const { whyChooseSection, remainingOverviewSections } = useMemo(
    () => extractWhyChooseSection(trip),
    [trip]
  );

  const overviewCustomSections = useMemo(
    () => [whyChooseSection, ...remainingOverviewSections],
    [whyChooseSection, remainingOverviewSections]
  );

  const itineraryCustomSections = useMemo(
    () =>
      (trip.customSections ?? []).filter((s) => s.placement === "itinerary"),
    [trip.customSections]
  );

  const bottomCustomSections = useMemo(
    () => (trip.customSections ?? []).filter((s) => s.placement === "bottom"),
    [trip.customSections]
  );

  const resolvedGearList = useMemo(() => resolveGearList(trip), [trip]);

  const knowBeforeYouGoSections = useMemo<TripCustomSectionDTO[]>(
    () =>
      resolvedEssentialGuides.map((g) => ({
        id: g.id,
        title: g.title,
        content: g.content,
        style: "article",
        placement: "know_before_you_go",
      })),
    [resolvedEssentialGuides]
  );

  const allGuidesOpen =
    resolvedEssentialGuides.length > 0 &&
    resolvedEssentialGuides.every((s) => openGuideIds.has(s.id));

  const toggleGuide = (id: string) => {
    setOpenGuideIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllGuides = () => {
    if (allGuidesOpen) {
      setOpenGuideIds(new Set());
    } else {
      setOpenGuideIds(new Set(resolvedEssentialGuides.map((s) => s.id)));
    }
  };

  const sections = useMemo(() => {
    const list: { id: string; label: string }[] = [
      { id: "overview", label: "Overview" },
    ];
    if (trip.highlights.length > 0) {
      list.push({ id: "highlights", label: "Highlights" });
    }
    if (allPhotos.length > 1) {
      list.push({ id: "trip-gallery", label: "Gallery" });
    }
    if (trip.itinerary.length > 0) {
      list.push({ id: "itinerary", label: "Itinerary" });
    }
    if (Boolean(trip.mapImage) || profile.length > 1) {
      list.push({ id: "map", label: "Map" });
    }
    list.push({ id: "cost", label: "Cost" });
    if (trip.includeGroups.length > 0 || trip.includes.length > 0) {
      list.push({ id: "includes", label: "Includes" });
    }
    if (trip.excludeGroups.length > 0 || trip.excludes.length > 0) {
      list.push({ id: "excludes", label: "Excludes" });
    }
    if (resolvedEssentialGuides.length > 0) {
      list.push({ id: "know-before-you-go", label: "Trekking Guide" });
    }
    if (resolvedGearList.length > 0 || bottomCustomSections.length > 0) {
      list.push({ id: "packing-list", label: "Packing" });
    }
    if (trip.faqs.length > 0) {
      list.push({ id: "faqs", label: "FAQs" });
    }
    list.push({ id: "reviews", label: "Reviews" });
    return list;
  }, [
    trip.highlights.length,
    allPhotos.length,
    trip.itinerary.length,
    trip.includeGroups.length,
    trip.includes.length,
    trip.excludeGroups.length,
    trip.excludes.length,
    trip.mapImage,
    profile.length,
    resolvedEssentialGuides.length,
    resolvedGearList.length,
    bottomCustomSections.length,
    trip.faqs.length,
  ]);

  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-84px 0px -60% 0px",
        threshold: 0.05,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    const onNavState = (e: Event) => {
      const detail = (
        e as CustomEvent<{ mainNavHidden?: boolean }>
      ).detail;
      if (typeof detail?.mainNavHidden === "boolean") {
        setMainNavHidden(detail.mainNavHidden);
      }
    };
    window.addEventListener("mt-trip-nav-state", onNavState);
    return () => window.removeEventListener("mt-trip-nav-state", onNavState);
  }, []);

  useEffect(() => {
    if (lightboxIndex === null && !mapLightboxOpen && !activeDayImage) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setMapLightboxOpen(false);
        setActiveDayImage(null);
        return;
      }
      if (lightboxIndex !== null && allPhotos.length > 1) {
        if (e.key === "ArrowLeft") {
          setLightboxIndex(
            (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
          );
        } else if (e.key === "ArrowRight") {
          setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, mapLightboxOpen, activeDayImage, allPhotos.length]);

  const primaryCategorySlug = trip.categories[0] ?? "trekking";
  const safeActivePhotoIndex =
    allPhotos.length > 0 ? Math.min(activePhotoIndex, allPhotos.length - 1) : 0;
  const activePhoto = allPhotos[safeActivePhotoIndex] || trip.image;

  const countryLabel =
    trip.country.charAt(0).toUpperCase() + trip.country.slice(1);
  const activityLabel = formatSlugLabel(primaryCategorySlug, "category");
  const cleanSummaryText = (raw: string) =>
    raw
      .replace(/^\*{0,2}\s*(Accommodation|Meals|Transport)\s*(Summary)?\s*:?\s*\*{0,2}\s*/i, "")
      .replace(/\*\*/g, "")
      .trim();

  const accommodationSummary = cleanSummaryText(
    trip.accommodationSummary?.trim() ||
      trip.itinerary.find((d) => d.accommodation?.trim())?.accommodation?.trim() ||
      "Hotel & Mountain Lodges"
  );
  const mealsSummary = cleanSummaryText(
    trip.mealsSummary?.trim() ||
      (trip.days > 1 ? "Breakfast, Lunch & Dinner" : "Meals as per itinerary")
  );
  const transportSummary = cleanSummaryText(
    trip.transportSummary?.trim() || "Private Vehicle & Transfers"
  );
  const startEndSummary =
    trip.start.trim().toLowerCase() === trip.end.trim().toLowerCase()
      ? trip.start
      : `${trip.start} – ${trip.end}`;
  const seasonsSummary = formatSeasonRange(trip.seasonMonths);

  const hasLongLogistics =
    accommodationSummary.length > 50 ||
    mealsSummary.length > 50 ||
    transportSummary.length > 50;

  const logisticsFacts = [
    { icon: BedDouble, label: "Accommodation", value: accommodationSummary },
    { icon: Utensils, label: "Meals", value: mealsSummary },
    { icon: Bus, label: "Transport", value: transportSummary },
  ];

  const tripFacts = [
    { icon: Globe, label: "Destination", value: countryLabel },
    {
      icon: Clock,
      label: "Duration",
      value: `${trip.days} ${trip.days === 1 ? "day" : "days"}`,
    },
    { icon: Gauge, label: "Difficulty", value: trip.difficulty },
    { icon: Footprints, label: "Activity", value: activityLabel },
    {
      icon: Mountain,
      label: "Max Altitude",
      value: `${trip.maxAltitude.toLocaleString("en-US")} m`,
    },
    { icon: Users, label: "Group Size", value: `Up to ${trip.groupMax}` },
    ...(!hasLongLogistics ? logisticsFacts : []),
    { icon: MapPin, label: "Start & End Point", value: startEndSummary },
    { icon: Sun, label: "Best Seasons", value: seasonsSummary },
  ];

  const weatherLoc = useMemo(() => resolveTripWeatherLocation(trip), [trip]);

  const allDaysExpanded =
    trip.itinerary.length > 0 && openDays.size >= trip.itinerary.length;

  const toggleDayOpen = (idx: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAllDays = () => {
    if (allDaysExpanded) {
      setOpenDays(new Set());
    } else {
      setOpenDays(new Set(trip.itinerary.map((_, i) => i)));
    }
  };

  const jumpToDetailedDay = (idx: number) => {
    setOpenDays((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    const target = document.getElementById(`detailed-day-${idx}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const topTriptychPhotos = allPhotos.slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-[#1e1915] font-sans">
      {/* 1. TOP 3-PANEL HORIZONTAL TRIPTYCH PHOTO STRIP + BREADCRUMB TRAIL */}
      <section
        id="gallery-top"
        className="bg-white pt-20 sm:pt-24 pb-4"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8 space-y-3.5">
          {/* 3-Panel Split Gallery Row on sm+ / Horizontal Swipe Row on mobile */}
          <div className="relative flex overflow-x-auto snap-x snap-mandatory gap-2.5 -mx-4 px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-12 sm:gap-2.5">
            {topTriptychPhotos.map((src, idx) => {
              const colClass =
                topTriptychPhotos.length === 1
                  ? "w-full sm:w-auto sm:col-span-12"
                  : topTriptychPhotos.length === 2
                  ? idx === 0
                    ? "w-[84vw] shrink-0 snap-start sm:w-auto sm:col-span-7"
                    : "w-[84vw] shrink-0 snap-start sm:w-auto sm:col-span-5"
                  : idx === 0
                  ? "w-[84vw] shrink-0 snap-start sm:w-auto sm:col-span-5"
                  : idx === 1
                  ? "w-[84vw] shrink-0 snap-start sm:w-auto sm:col-span-3"
                  : "w-[84vw] shrink-0 snap-start sm:w-auto sm:col-span-4";
              const isLastAndMore =
                idx === topTriptychPhotos.length - 1 && allPhotos.length > 3;
              const isFirstAndMobileMore = idx === 0 && allPhotos.length > 1;

              return (
                <button
                  key={`triptych-${src}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${trip.name} photo ${idx + 1}`}
                  className={`${colClass} relative h-[225px] sm:h-[340px] lg:h-[400px] overflow-hidden rounded-[10px] sm:rounded-[8px] bg-[#13382c] group cursor-pointer focus:outline-none`}
                >
                  <Image
                    src={src}
                    alt={`${trip.name} showcase ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 640px) 86vw, 45vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  {isFirstAndMobileMore && (
                    <span className="sm:hidden absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-xs border border-white/20 px-3 py-1 text-[11px] font-semibold text-white">
                      <Camera className="h-3 w-3 text-[#ecc077]" />
                      <span>1 / {allPhotos.length} Photos</span>
                    </span>
                  )}
                  {isLastAndMore && (
                    <span className="hidden sm:inline-flex absolute bottom-3 right-3 items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-xs border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white">
                      <Camera className="h-3.5 w-3.5 text-[#ecc077]" />
                      <span>+{allPhotos.length - 3} Photos</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Breadcrumb Strip Directly Below Photos */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <nav
              aria-label="Breadcrumb"
              className="text-xs font-medium flex flex-wrap items-center gap-1.5 text-[#4a423a]"
            >
              <Link href="/" className="hover:text-[#208048] transition-colors">
                Home
              </Link>
              <span className="text-[#9fc5ae]">→</span>
              <Link
                href="/destinations"
                className="hover:text-[#208048] transition-colors"
              >
                Destinations
              </Link>
              <span className="text-[#9fc5ae]">→</span>
              <Link
                href={`/destinations/country/${encodeURIComponent(trip.country)}`}
                className="hover:text-[#208048] transition-colors"
              >
                {countryLabel}
              </Link>
              <span className="text-[#9fc5ae]">→</span>
              {trip.region ? (
                <Link
                  href={`/destinations/region/${encodeURIComponent(trip.region)}`}
                  className="hover:text-[#208048] transition-colors"
                >
                  {formatSlugLabel(trip.region, "region")}
                </Link>
              ) : (
                <Link
                  href={`/destinations/category/${encodeURIComponent(
                    primaryCategorySlug
                  )}`}
                  className="hover:text-[#208048] transition-colors"
                >
                  {activityLabel}
                </Link>
              )}
              <span className="text-[#9fc5ae]">→</span>
              <span className="font-semibold text-[#1e1915] truncate">
                {trip.name}
              </span>
            </nav>
          </div>
        </div>
      </section>

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setLightboxIndex(null)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#d4943a] hover:border-[#d4943a] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {allPhotos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + allPhotos.length) % allPhotos.length
                  );
                }}
                className="absolute left-4 sm:left-8 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#d4943a] hover:border-[#d4943a] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
                }}
                className="absolute right-4 sm:right-8 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#d4943a] hover:border-[#d4943a] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allPhotos[lightboxIndex]}
              alt={`${trip.name} — photo ${lightboxIndex + 1}`}
              className="max-h-[72vh] w-auto max-w-full rounded-[16px] border border-white/15 object-contain shadow-2xl"
            />

            <div className="flex items-center justify-between w-full max-w-lg px-2 text-xs text-white/80">
              <span className="truncate font-medium">{trip.name}</span>
              <span className="text-[#ecc077] font-semibold shrink-0 tabular-nums">
                Photo {lightboxIndex + 1} of {allPhotos.length}
              </span>
            </div>

            {allPhotos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2">
                {allPhotos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-[8px] border-2 transition-all cursor-pointer ${
                      idx === lightboxIndex
                        ? "border-[#d4943a] scale-105"
                        : "border-white/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROUTE MAP LIGHTBOX MODAL */}
      {mapLightboxOpen && trip.mapImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setMapLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setMapLightboxOpen(false)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#d4943a] hover:border-[#d4943a] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-6xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={trip.mapImage}
              alt={`${trip.name} route map`}
              className="max-h-[82vh] w-auto max-w-full rounded-[16px] border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs font-medium text-white/80">
              {trip.name} — Trail &amp; Altitude Map
            </p>
          </div>
        </div>
      )}

      {/* DAY PHOTO LIGHTBOX MODAL */}
      {activeDayImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
          onClick={() => setActiveDayImage(null)}
        >
          <button
            type="button"
            aria-label="Close day photo"
            onClick={() => setActiveDayImage(null)}
            className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#d4943a] hover:border-[#d4943a] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeDayImage.src}
              alt={activeDayImage.caption}
              className="max-h-[82vh] w-auto max-w-full rounded-[16px] border border-white/15 bg-white object-contain shadow-2xl"
            />
            <p className="text-xs sm:text-sm font-medium text-white/85 text-center">
              {activeDayImage.caption}
            </p>
          </div>
        </div>
      )}

      {/* 2. STICKY MINT-TINT HORIZONTAL SECTION SUB-NAVIGATION */}
      <div id="trip-subnav-sentinel" aria-hidden="true" className="h-0 w-full" />
      <div
        style={{ top: "var(--mt-subnav-top, 0px)" }}
        className="sticky z-40 transition-[top] duration-300 border-y border-[#cde4d6] bg-[#eaf6ef]/95 lg:backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-3 px-4 sm:px-5 lg:px-8">
          <div className="flex w-full lg:w-auto min-w-0 lg:flex-1 items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar pr-6 [mask-image:linear-gradient(to_right,black_93%,transparent)]">
            {mainNavHidden && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent("mt-reveal-main-nav"))
                  }
                  title="Main website navbar is above — scroll up or click to show"
                  aria-label="Show main website navbar"
                  className="my-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#cde4d6] bg-white hover:border-[#208048] hover:bg-[#208048] hover:text-white px-3 py-1 text-xs font-semibold text-[#1b564a] transition-colors shrink-0 cursor-pointer group"
                >
                  <Menu className="h-3.5 w-3.5 text-[#208048] group-hover:text-white" />
                  <span>Menu</span>
                  <ChevronUp className="h-3 w-3 text-[#208048] group-hover:text-white" />
                </button>
                <span
                  aria-hidden="true"
                  className="h-4 w-px shrink-0 bg-[#cde4d6]"
                />
              </>
            )}
            {sections.map((s) => {
              const isActive = activeSection === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setActiveSection(s.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-1 py-3.5 text-xs sm:text-[13px] transition-colors ${
                    isActive
                      ? "border-[#1b564a] text-[#1e1915] font-bold"
                      : "border-transparent text-[#4a423a] font-medium hover:text-[#208048]"
                  }`}
                >
                  <span>{s.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex w-full lg:w-auto shrink-0 items-center justify-between lg:justify-end gap-1.5 sm:gap-2 border-t border-[#cde4d6] py-2 lg:border-t-0 lg:py-0 lg:border-l lg:border-[#cde4d6] lg:pl-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleOpenCompare}
                title="Compare expeditions"
                aria-label="Compare this expedition with other trips"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  isInCompare
                    ? "border-[#208048]/40 bg-white text-[#208048]"
                    : "border-[#cde4d6] bg-white text-[#1e1915] hover:border-[#208048] hover:text-[#208048]"
                }`}
              >
                <CompareArrowsIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Compare</span>
                {compareSlugs.length > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#208048] px-1 text-[10px] font-bold text-white tabular-nums">
                    {compareSlugs.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf}
                title="Download itinerary PDF"
                aria-label="Download itinerary PDF"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-[#1e1915] hover:border-[#208048] hover:text-[#208048] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isGeneratingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#208048] shrink-0" />
                ) : (
                  <PdfDocumentIcon className="h-3.5 w-3.5 text-[#208048] shrink-0" />
                )}
                <span>{isGeneratingPdf ? "PDF..." : "PDF"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleSavedTripSlug(trip.slug)}
                title={isSaved ? "Remove from saved" : "Save expedition"}
                aria-label={
                  isSaved
                    ? "Remove trip from saved wishlist"
                    : "Save trip to wishlist"
                }
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? "border-[#d4943a]/50 bg-[#fdf6eb] text-[#b3751e]"
                    : "border-[#cde4d6] bg-white text-[#1e1915] hover:border-[#208048] hover:text-[#208048]"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                    isSaved
                      ? "fill-[#d4943a] text-[#d4943a]"
                      : "text-[#4a423a]"
                  }`}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
            </div>

            <a
              href="#booking"
              className="shrink-0 whitespace-nowrap rounded-full bg-[#208048] hover:bg-[#165e36] px-3.5 py-1.5 text-xs font-bold text-white lg:hidden transition-colors"
            >
              Book This Trip
            </a>
          </div>
        </div>
      </div>

      {/* 3. REFERENCE EDITORIAL CONTENT LEFT + STICKY BOOKING PANEL RIGHT */}
      <div className="relative overflow-x-clip bg-white">
        <div className="relative z-10 mx-auto grid grid-cols-1 max-w-7xl gap-8 lg:gap-10 px-4 sm:px-5 pt-7 sm:pt-9 pb-20 lg:grid-cols-[minmax(0,1fr)_350px] lg:px-8">

        {/* LEFT MAIN EDITORIAL COLUMN */}
        <div className="min-w-0 space-y-10">
          {/* HERO TITLE + REVIEWS BAR + LEAD SUMMARY */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2.5 min-w-0 flex-1">
                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#1e1915] tracking-tight leading-[1.12]">
                  {formatTripHeadline(trip.name, trip.days)}
                </h1>

                {/* Ratings & Wishlist Strip directly under H1 */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#4a423a]">
                  {avgRating !== null && (
                    <a
                      href="#reviews"
                      className="inline-flex items-center gap-1.5 hover:text-[#208048] transition-colors"
                    >
                      <span className="inline-flex items-center gap-0.5 text-[#208048]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={`ta-${i}`} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </span>
                      <span className="tabular-nums">
                        {avgRating.toFixed(1)} · {trip.reviews.length}{" "}
                        {trip.reviews.length === 1 ? "Review" : "Reviews"}
                      </span>
                    </a>
                  )}

                  <span className="inline-flex items-center gap-1.5 text-[#4a423a]">
                    <span className="inline-flex items-center gap-0.5 text-[#d4943a]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={`gg-${i}`} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                    <span>4.9 Verified</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleSavedTripSlug(trip.slug)}
                    className="inline-flex items-center gap-1.5 hover:text-[#208048] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isSaved
                          ? "fill-[#d4943a] text-[#d4943a]"
                          : "text-[#4a423a]"
                      }`}
                    />
                    <span>{isSaved ? "Saved to Wishlist" : "Save to Wishlist"}</span>
                  </button>
                </div>
              </div>

              {/* Compact Video & Share Icon Strip (Top-Right of Title Row) */}
              <div className="flex items-center gap-2 shrink-0 pt-1">
                {trip.videoUrl && (
                  <a
                    href={trip.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Watch trip video"
                    aria-label="Watch trip video"
                    className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#cde4d6] bg-[#f6fbf8] text-[#208048] hover:border-[#208048] hover:bg-[#208048] hover:text-white transition-colors"
                  >
                    <PlayCircle className="h-4.5 w-4.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleShareTrip}
                  title="Share this trip"
                  aria-label="Share this trip"
                  className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#cde4d6] bg-[#f6fbf8] text-[#4a423a] hover:border-[#208048] hover:text-[#208048] transition-colors cursor-pointer"
                >
                  {copiedShare ? (
                    <Check className="h-4 w-4 text-[#208048]" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {trip.tagline && (
              <p className="text-[15.5px] sm:text-base text-[#2f2822] leading-[1.78]">
                {trip.tagline}
              </p>
            )}
          </div>

          {/* SECTION 1: LEFT-GUTTER BADGE -> TRIP FACTS + WEATHER */}
          <section
            aria-label="Trip facts"
            className="sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
          >
            <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] text-[#208048]">
                <FileText className="h-5 w-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                Trip Facts
              </span>
            </div>

            <div className="space-y-6 min-w-0">
              <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                Trip Facts
              </h2>

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-5">
                {tripFacts.map((fact) => (
                  <div key={fact.label} className="flex items-start gap-2.5 min-w-0">
                    <fact.icon className="mt-0.5 h-5 w-5 shrink-0 text-[#d4943a] stroke-[1.6]" />
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-[#6b6258] leading-snug">
                        {fact.label}
                      </dt>
                      <dd className="mt-0.5 text-[14px] font-bold text-[#1e1915] leading-snug break-words tabular-nums">
                        {fact.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              {hasLongLogistics && (
                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  {logisticsFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-[12px] border border-[#dfeee5] bg-[#f6fbf8] p-3.5 space-y-1"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#208048]">
                        {fact.label}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[#4a423a] leading-relaxed">
                        {fact.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <TripWeatherWidget
                locationLabel={weatherLoc.label}
                maxAltitude={trip.maxAltitude}
                lat={weatherLoc.lat}
                lon={weatherLoc.lon}
                query={weatherLoc.query}
                country={weatherLoc.country}
              />
            </div>
          </section>

          {/* SECTION 2: LEFT-GUTTER BADGE -> OVERVIEW + AUDIO + HIGHLIGHTS + WHY CHOOSE */}
          <section
            id="overview"
            className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
          >
            <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#fdf6eb] text-[#d4943a]">
                <BookOpen className="h-5 w-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                Overview
              </span>
            </div>

            <div className="space-y-8 min-w-0">
              <div className="space-y-4">
                <TripVoiceoverPlayer
                  tripSlug={trip.slug}
                  overview={trip.overview}
                  overviewCustomSections={overviewCustomSections}
                  highlights={trip.highlights}
                  itineraryIntro={trip.itineraryIntro}
                  itinerary={trip.itinerary}
                  includes={trip.includes}
                  includeGroups={trip.includeGroups}
                  excludes={trip.excludes}
                  excludeGroups={trip.excludeGroups}
                  knowBeforeYouGoSections={knowBeforeYouGoSections}
                  gearList={trip.gearList}
                  bottomCustomSections={bottomCustomSections}
                  faqs={trip.faqs}
                />

                {renderFormattedRichText(trip.overview)}
              </div>

              {/* Highlights with Gold Star Badges */}
              {trip.highlights.length > 0 && (
                <div id="highlights" className="scroll-mt-28 lg:scroll-mt-20 space-y-4">
                  <h2 className="font-heading text-2xl sm:text-[26px] text-[#1e1915] font-bold tracking-tight">
                    Highlights
                  </h2>

                  <ul className="space-y-3">
                    {trip.highlights.map((h, i) => {
                      const parts = splitHighlight(h);
                      return (
                        <li
                          key={`${h}-${i}`}
                          className="flex items-start gap-3 text-[15px] leading-[1.72] text-[#2f2822]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-[5px] bg-[#d4943a] text-white"
                          >
                            <Star className="h-3 w-3 fill-current" />
                          </span>
                          <div className="min-w-0">
                            {parts.title ? (
                              <>
                                <strong className="font-semibold text-[#1e1915]">
                                  {parts.title}:
                                </strong>{" "}
                                <span>{parts.body}</span>
                              </>
                            ) : (
                              <span>{parts.body}</span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Why Choose & Admin Custom Overview Sections */}
              {overviewCustomSections.length > 0 && (
                <div id="why-choose" className="scroll-mt-28 lg:scroll-mt-20 space-y-6">
                  {overviewCustomSections.map(renderCustomSection)}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 3: FULL-WIDTH OUTLINE ITINERARY + ROUTE MAP */}
          {(trip.itinerary.length > 0 || Boolean(trip.mapImage) || profile.length > 1) && (
            <section
              id="map"
              className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
            >
              <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef] text-[#208048]">
                  <MapPinned className="h-5 w-5 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                  Roadmap
                </span>
              </div>

              <div className="space-y-5 min-w-0">
                {/* Full-Width Outline Itinerary Mint Card (2-column compact grid) */}
                {trip.itinerary.length > 0 && (
                  <div className="rounded-[12px] bg-[#eaf6ef] border border-[#cde4d6] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-heading text-xl sm:text-[22px] font-bold text-[#1e1915]">
                        Outline Itinerary
                      </h2>
                      <span className="inline-flex items-center rounded-full bg-white/80 border border-[#cde4d6] px-3 py-0.5 text-xs font-semibold text-[#1b564a] tabular-nums">
                        {trip.itinerary.length}{" "}
                        {trip.itinerary.length === 1 ? unit : `${unit}s`}
                      </span>
                    </div>
                    <div
                      className={`grid grid-cols-1 ${
                        trip.itinerary.length > 1 ? "md:grid-cols-2" : ""
                      } gap-x-6 gap-y-1`}
                    >
                      {trip.itinerary.map((d, idx) => (
                        <button
                          key={`outline-${d.day}-${idx}`}
                          type="button"
                          onClick={() => jumpToDetailedDay(idx)}
                          className="w-full py-2.5 border-b border-[#cde4d6]/70 flex items-start justify-between gap-4 text-left hover:bg-white/60 rounded px-1.5 transition-colors cursor-pointer group"
                        >
                          <div className="border-l-2 border-[#d4943a] pl-3 min-w-0">
                            <span className="block text-xs font-bold text-[#1b564a] group-hover:text-[#208048]">
                              {formatPaddedStageLabel(d.day, unit)}
                            </span>
                            <span className="block text-xs sm:text-[13px] font-medium text-[#2f2822] leading-snug">
                              {d.title}
                            </span>
                          </div>
                          {d.altitude > 0 && (
                            <div className="text-right shrink-0">
                              <span className="block text-[10px] font-semibold uppercase text-[#6b6258]">
                                Max. Altitude
                              </span>
                              <span className="text-xs font-bold text-[#1e1915] tabular-nums">
                                {d.altitude.toLocaleString("en-US")}m
                              </span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full-Width Route Map Card (image when uploaded, compact summary bar otherwise) */}
                {trip.mapImage ? (
                  <div className="rounded-[12px] bg-[#fdf6eb] border border-[#e7cfa8] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-heading text-xl sm:text-[22px] font-bold text-[#1e1915]">
                          Route Map
                        </h2>
                        {startEndSummary && (
                          <p className="text-xs font-medium text-[#6b6258] mt-0.5">
                            {startEndSummary}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center rounded-full bg-white border border-[#e7cfa8] px-3 py-0.5 text-xs font-bold text-[#9a6315] tabular-nums">
                        Peak {trip.maxAltitude.toLocaleString("en-US")}m
                      </span>
                    </div>

                    <div className="relative group overflow-hidden rounded-[10px] border border-[#e7cfa8] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={trip.mapImage}
                        alt={`${trip.name} route map`}
                        className="w-full max-h-[460px] object-contain cursor-pointer mx-auto"
                        onClick={() => setMapLightboxOpen(true)}
                      />
                      <button
                        type="button"
                        onClick={() => setMapLightboxOpen(true)}
                        className="w-full border-t border-[#e7cfa8] bg-white hover:bg-[#eaf6ef] py-2.5 text-xs font-bold text-[#1b564a] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Expand className="h-3.5 w-3.5" />
                        <span>Expand Full Route Map</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[12px] bg-[#fdf6eb] border border-[#e7cfa8] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-lg font-bold text-[#1e1915]">
                          Route &amp; Elevation Summary
                        </h2>
                        <span className="inline-flex items-center rounded-full bg-white border border-[#e7cfa8] px-2.5 py-0.5 text-[11px] font-bold text-[#9a6315] tabular-nums">
                          Peak {trip.maxAltitude.toLocaleString("en-US")}m
                        </span>
                      </div>
                      <p className="text-xs text-[#4a423a] leading-relaxed">
                        <span className="font-semibold text-[#1e1915]">
                          {startEndSummary}
                        </span>
                        {profile.length > 1
                          ? " — Stage-by-stage camps and elevation profile are charted in the itinerary below."
                          : ""}
                      </p>
                    </div>
                    {profile.length > 1 && (
                      <a
                        href="#itinerary"
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-[8px] border border-[#e7cfa8] bg-white hover:bg-[#eaf6ef] hover:border-[#cde4d6] px-3.5 py-2 text-xs font-bold text-[#1b564a] transition-colors"
                      >
                        <span>View Elevation Profile</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SECTION 4: FEATURED STAGE + INLINE TRIP GALLERY */}
          {allPhotos.length > 0 && (
            <section
              id="trip-gallery"
              className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
            >
              <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] text-[#208048]">
                  <Images className="h-5 w-5 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                  Gallery
                </span>
              </div>

              <div className="space-y-4 min-w-0">
                {/* Featured Large Slider / Video Cover (Matches Screenshot 7) */}
                <div className="relative h-[240px] sm:h-[360px] w-full overflow-hidden rounded-[12px] bg-[#13382c] group">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeActivePhotoIndex)}
                    className="relative block h-full w-full cursor-pointer focus:outline-none"
                    aria-label="Inspect photo in lightbox"
                  >
                    <Image
                      key={`stage-${activePhoto}`}
                      src={activePhoto}
                      alt={`${trip.name} featured photo`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 760px"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-black/15" />
                  </button>

                  {allPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex(
                            (safeActivePhotoIndex - 1 + allPhotos.length) %
                              allPhotos.length
                          )
                        }
                        aria-label="Previous gallery photo"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-[#1e1915] shadow-md hover:bg-[#d4943a] hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-4.5 w-4.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex(
                            (safeActivePhotoIndex + 1) % allPhotos.length
                          )
                        }
                        aria-label="Next gallery photo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-[#1e1915] shadow-md hover:bg-[#d4943a] hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-4.5 w-4.5" />
                      </button>
                    </>
                  )}

                  {trip.videoUrl && (
                    <a
                      href={trip.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Watch route video"
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-14 w-14 place-items-center rounded-full bg-white/85 text-[#1b564a] shadow-lg hover:bg-[#d4943a] hover:text-white transition-all"
                    >
                      <PlayCircle className="h-7 w-7" />
                    </a>
                  )}
                </div>

                {/* Thumbnail Strip on mobile / 4-Col Thumbnail Grid on sm+ */}
                {allPhotos.length > 1 && (
                  <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 no-scrollbar sm:overflow-visible sm:grid sm:grid-cols-4 sm:gap-3">
                    {allPhotos.map((src, idx) => (
                      <button
                        key={`gallery-grid-${src}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        aria-label={`View ${trip.name} photo ${idx + 1}`}
                        className="group relative w-[42vw] max-w-[168px] shrink-0 snap-start sm:w-auto sm:max-w-none aspect-[4/3] overflow-hidden rounded-[10px] border border-[#dfeee5] bg-[#13382c] cursor-pointer focus:outline-none"
                      >
                        <Image
                          src={src}
                          alt={`${trip.name} gallery photo ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 44vw, 220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SECTION 5: DETAILED ITINERARY + ELEVATION + NEED ASSISTANCE EMERALD BANNER */}
          {trip.itinerary.length > 0 && (
            <section
              id="itinerary"
              className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
            >
              <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef] text-[#208048]">
                  <CalendarRange className="h-5 w-5 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                  Itinerary
                </span>
              </div>

              <div className="space-y-6 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                    {trip.name} Itinerary
                  </h2>
                  <button
                    type="button"
                    onClick={toggleAllDays}
                    className="text-xs font-bold text-[#208048] hover:text-[#d4943a] transition-colors cursor-pointer"
                  >
                    {allDaysExpanded ? "Collapse All" : "Expand All"}
                  </button>
                </div>

                {trip.itineraryIntro && (
                  <div className="rounded-[12px] bg-[#eaf6ef]/70 border border-[#cde4d6] px-5 py-4">
                    {renderFormattedRichText(trip.itineraryIntro)}
                  </div>
                )}

                {itineraryCustomSections.length > 0 && (
                  <div className="space-y-6">
                    {itineraryCustomSections.map(renderCustomSection)}
                  </div>
                )}

                {profile.length > 1 && (
                  <div className="rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] p-4 sm:p-5">
                    <ElevationProfile
                      points={profile}
                      height={210}
                      showLabels={profile.length <= 8}
                      animateKey={trip.slug}
                    />
                  </div>
                )}

                {/* Vertical Timeline Detailed Accordions (Matches Screenshot 7 & 8) */}
                <div className="relative pl-7 sm:pl-8 space-y-2">
                  <div
                    aria-hidden="true"
                    className="absolute left-[10px] top-4 bottom-6 w-px bg-[#cde4d6]"
                  />

                  {trip.itinerary.map((d, idx) => {
                    const isOpen = openDays.has(idx);
                    const isFirst = idx === 0;
                    const isLast = idx === trip.itinerary.length - 1;
                    const isPeak =
                      d.altitude === trip.maxAltitude && d.altitude > 0;
                    const prevAlt =
                      idx > 0 ? trip.itinerary[idx - 1]!.altitude : d.altitude;
                    const delta = d.altitude - prevAlt;

                    const daySpecs: Array<{
                      icon: typeof Mountain;
                      label: string;
                      value: string;
                    }> = [];
                    if (d.altitude > 0) {
                      const deltaLabel =
                        idx > 0 && delta !== 0
                          ? ` (${delta > 0 ? `+${delta}` : delta}m)`
                          : "";
                      daySpecs.push({
                        icon: Mountain,
                        label: "Max Altitude",
                        value: `${d.altitude.toLocaleString("en-US")} m${deltaLabel}`,
                      });
                    }
                    if (d.durationHrs?.trim()) {
                      daySpecs.push({
                        icon: Clock,
                        label: "Duration",
                        value: d.durationHrs.trim(),
                      });
                    }
                    if (d.transport?.trim()) {
                      daySpecs.push({
                        icon: Bus,
                        label: "Mode of Transportation",
                        value: d.transport.trim(),
                      });
                    }
                    if (d.meals?.trim()) {
                      daySpecs.push({
                        icon: Utensils,
                        label: "Meals",
                        value: d.meals.trim(),
                      });
                    }
                    if (d.accommodation?.trim()) {
                      daySpecs.push({
                        icon: BedDouble,
                        label: "Accommodation",
                        value: d.accommodation.trim(),
                      });
                    }
                    if (d.distanceKm !== null && d.distanceKm !== undefined) {
                      daySpecs.push({
                        icon: Footprints,
                        label: "Distance",
                        value: `${d.distanceKm} km`,
                      });
                    }

                    const resolvedGuide = resolvedDayGuides.get(idx);
                    const guideLabelText = resolvedGuide?.label;
                    const guideHref = resolvedGuide?.href || "";
                    const isExternalGuide = Boolean(
                      guideHref && /^https?:\/\//i.test(guideHref)
                    );

                    return (
                      <div
                        key={`detail-${d.day}-${idx}`}
                        id={`detailed-day-${idx}`}
                        className="relative scroll-mt-28 lg:scroll-mt-20 border-b border-[#dfeee5]/80 last:border-b-0 pb-2"
                      >
                        {isFirst ? (
                          <span
                            aria-hidden="true"
                            className="absolute -left-7 sm:-left-8 top-3.5 grid h-5.5 w-5.5 place-items-center rounded-full bg-white border border-[#cde4d6] text-[#208048]"
                          >
                            <MapPin className="h-3 w-3" />
                          </span>
                        ) : isLast ? (
                          <span
                            aria-hidden="true"
                            className="absolute -left-7 sm:-left-8 top-3.5 grid h-5.5 w-5.5 place-items-center rounded-full bg-white border border-[#e7cfa8] text-[#d4943a]"
                          >
                            <Flag className="h-3 w-3" />
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[22px] sm:-left-[26px] top-4.5 h-2.5 w-2.5 rounded-full ring-4 ring-white transition-colors ${
                              isPeak
                                ? "bg-[#d4943a]"
                                : isOpen
                                ? "bg-[#208048]"
                                : "bg-[#9fc5ae]"
                            }`}
                          />
                        )}

                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleDayOpen(idx)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer group"
                        >
                          <div className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <span className="font-heading text-[15.5px] font-bold text-[#1e1915] group-hover:text-[#208048] transition-colors">
                              <span className={isPeak ? "text-[#b3751e]" : "text-[#208048]"}>
                                {formatPaddedStageLabel(d.day, unit)}:
                              </span>{" "}
                              {d.title}
                            </span>
                          </div>

                          <ChevronDown
                            className={`h-4 w-4 text-[#4a423a] shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-[#208048]" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="pb-4 pt-1 space-y-3">
                            {d.note ? (
                              renderFormattedRichText(d.note)
                            ) : (
                              <p className="text-sm font-[450] text-[#4a423a]">
                                Guided stage following our acclimatization
                                schedule along {trip.area}.
                              </p>
                            )}

                            {daySpecs.length > 0 && (
                              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#4a423a] pt-1">
                                {daySpecs.map((spec) => (
                                  <div
                                    key={spec.label}
                                    className="inline-flex items-center gap-1.5 tabular-nums"
                                  >
                                    <spec.icon className="h-3.5 w-3.5 text-[#208048] shrink-0" />
                                    <span className="text-[#6b6258]">
                                      {spec.label}:
                                    </span>
                                    <span className="font-semibold text-[#1e1915]">
                                      {spec.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {guideLabelText &&
                              (guideHref ? (
                                isExternalGuide ? (
                                  <a
                                    href={guideHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-[#eaf6ef] px-3.5 py-1 text-xs font-semibold text-[#1b564a] hover:bg-[#208048] hover:text-white transition-colors"
                                  >
                                    <Info className="h-3.5 w-3.5 shrink-0" />
                                    <span>{guideLabelText}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                  </a>
                                ) : (
                                  <Link
                                    href={guideHref}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-[#eaf6ef] px-3.5 py-1 text-xs font-semibold text-[#1b564a] hover:bg-[#208048] hover:text-white transition-colors"
                                  >
                                    <Info className="h-3.5 w-3.5 shrink-0" />
                                    <span>{guideLabelText}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                  </Link>
                                )
                              ) : (
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-[#eaf6ef] px-3.5 py-1 text-xs font-semibold text-[#1b564a]">
                                  <Info className="h-3.5 w-3.5 shrink-0" />
                                  <span>{guideLabelText}</span>
                                </div>
                              ))}

                            {d.tips && d.tips.length > 0 && (
                              <div className="rounded-[10px] border border-[#e7cfa8] bg-[#fdf6eb] px-4 py-3 space-y-1.5">
                                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9a6315]">
                                  <Lightbulb className="h-3.5 w-3.5" />
                                  <span>Trail Notes</span>
                                </div>
                                <ul className="space-y-1">
                                  {d.tips.map((tip, tipIdx) => (
                                    <li
                                      key={tipIdx}
                                      className="flex items-start gap-2 text-sm text-[#2f2822] leading-relaxed"
                                    >
                                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#d4943a] shrink-0" />
                                      <span>{renderInlineEmphasis(tip)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {d.image && (
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveDayImage({
                                    src: d.image!,
                                    caption: `${formatPaddedStageLabel(
                                      d.day,
                                      unit
                                    )} — ${d.title}`,
                                  })
                                }
                                className="block rounded-[10px] overflow-hidden border border-[#cde4d6] max-w-[300px] w-full aspect-[16/10] relative group cursor-pointer focus:outline-none"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={d.image}
                                  alt={`${formatPaddedStageLabel(
                                    d.day,
                                    unit
                                  )} — ${d.title}`}
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Full-Width Emerald Need Assistance CTA Banner (Matches Screenshot 8) */}
                <div className="rounded-[12px] bg-[#208048] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  <div>
                    <p className="font-heading text-lg font-bold">
                      Need Assistance? Reach Out!
                    </p>
                    <p className="text-xs sm:text-sm text-[#eaf6ef] mt-0.5">
                      Have questions or need trip planning help? Contact us anytime — our Kathmandu travel experts are here to assist you!
                    </p>
                  </div>
                  <Link
                    href="/contact"
                    className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    <span>Customize Trip</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 6: LEFT-GUTTER BADGE -> COST DETAILS, INCLUDES & EXCLUDES */}
          <section
            id="cost"
            className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
          >
            <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#fdf6eb] text-[#d4943a]">
                <Banknote className="h-5 w-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                Cost Details
              </span>
            </div>

            <div className="space-y-8 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                  {trip.name} Cost Details
                </h2>
                <span className="text-sm font-bold text-[#208048] tabular-nums">
                  From US{formatPriceUsd(trip.price, trip.priceUsd)}
                </span>
              </div>

              {(trip.includeGroups.length > 0 || trip.includes.length > 0) && (
                <div id="includes" className="scroll-mt-28 lg:scroll-mt-20 space-y-4">
                  <h3 className="font-heading text-xl font-bold text-[#1e1915]">
                    Includes
                  </h3>

                  {trip.includeGroups.length > 0 ? (
                    <div className="grid gap-5 md:grid-cols-2">
                      {trip.includeGroups.map((grp) => (
                        <div key={grp.id} className="space-y-2.5">
                          <h4 className="text-sm font-bold text-[#1b564a] border-b border-[#dfeee5] pb-1.5">
                            {grp.title}
                          </h4>
                          <ul className="space-y-2">
                            {grp.items.map((item, idx) => (
                              <li
                                key={`${grp.id}-${idx}`}
                                className="flex items-start gap-2.5 text-[14.5px] text-[#2f2822] leading-relaxed"
                              >
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#208048]/60 text-[#208048]">
                                  <Check className="h-3 w-3 stroke-[2.2]" />
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {trip.includes.map((x, idx) => (
                        <li
                          key={`${x}-${idx}`}
                          className="flex items-start gap-2.5 text-[15px] text-[#2f2822] leading-relaxed"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#208048]/60 text-[#208048]">
                            <Check className="h-3 w-3 stroke-[2.2]" />
                          </span>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(trip.excludeGroups.length > 0 || trip.excludes.length > 0) && (
                <div id="excludes" className="scroll-mt-28 lg:scroll-mt-20 space-y-4">
                  <h3 className="font-heading text-xl font-bold text-[#1e1915]">
                    Excludes
                  </h3>

                  {trip.excludeGroups.length > 0 ? (
                    <div className="grid gap-5 md:grid-cols-2">
                      {trip.excludeGroups.map((grp) => (
                        <div key={grp.id} className="space-y-2.5">
                          <h4 className="text-sm font-bold text-[#1e1915] border-b border-red-100 pb-1.5">
                            {grp.title}
                          </h4>
                          <ul className="space-y-2">
                            {grp.items.map((item, idx) => (
                              <li
                                key={`${grp.id}-${idx}`}
                                className="flex items-start gap-2.5 text-[14.5px] text-[#4a423a] leading-relaxed"
                              >
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#dc2626]/55 text-[#dc2626]">
                                  <Minus className="h-3 w-3 stroke-[2.2]" />
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {trip.excludes.map((x, idx) => (
                        <li
                          key={`${x}-${idx}`}
                          className="flex items-start gap-2.5 text-[15px] text-[#4a423a] leading-relaxed"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#dc2626]/55 text-[#dc2626]">
                            <Minus className="h-3 w-3 stroke-[2.2]" />
                          </span>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Upcoming Departures (when present) */}
              {trip.departures.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="font-heading text-lg font-bold text-[#1e1915]">
                    Upcoming Group Departures ({trip.departures.length})
                  </h3>
                  <div className="divide-y divide-[#dfeee5] border-y border-[#dfeee5]">
                    {trip.departures.map((dep) => {
                      const seatsLeft = Math.max(
                        dep.seatsTotal - dep.seatsBooked,
                        0
                      );
                      const isClosed =
                        dep.status === "SOLD_OUT" ||
                        dep.status === "CANCELLED" ||
                        seatsLeft === 0;
                      const effectivePrice = dep.priceOverride ?? trip.price;
                      const depIsoDate = dep.startDate.slice(0, 10);
                      const isSelectedDep =
                        requestedDeparture?.isoDate === depIsoDate;

                      return (
                        <div
                          key={dep.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#1e1915]">
                              {formatShortDate(dep.startDate)}
                              {dep.endDate
                                ? ` → ${formatShortDate(dep.endDate)}`
                                : ""}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${departureStatusStyle(
                                  dep.status
                                )}`}
                              >
                                {dep.status.replace("_", " ")}
                              </span>
                              <span className="text-xs text-[#6b6258]">
                                {isClosed ? "Full" : `${seatsLeft} spots open`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-base font-bold text-[#208048] tabular-nums">
                              US{formatPriceUsd(
                                effectivePrice,
                                dep.priceOverride ? null : trip.priceUsd
                              )}
                            </span>
                            {!isClosed && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRequestedDeparture({
                                    isoDate: depIsoDate,
                                    token: Date.now(),
                                  });
                                  document
                                    .getElementById("booking")
                                    ?.scrollIntoView({
                                      behavior: "smooth",
                                      block: "start",
                                    });
                                }}
                                className={`rounded-[8px] px-4 py-1.5 text-xs font-bold text-white cursor-pointer transition-colors ${
                                  isSelectedDep
                                    ? "bg-[#208048]"
                                    : "bg-[#d4943a] hover:bg-[#b3751e]"
                                }`}
                              >
                                {isSelectedDep ? "Selected" : "Book Date"}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 7: LEFT-GUTTER BADGE -> ESSENTIAL INFO + PACKING LIST */}
          {(resolvedEssentialGuides.length > 0 ||
            resolvedGearList.length > 0 ||
            bottomCustomSections.length > 0) && (
            <section
              id="know-before-you-go"
              className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
            >
              <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] text-[#208048]">
                  <ShieldCheck className="h-5 w-5 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                  Essential Info
                </span>
              </div>

              <div className="space-y-8 min-w-0">
                {resolvedEssentialGuides.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                        Essential Info
                      </h2>
                      <button
                        type="button"
                        onClick={toggleAllGuides}
                        className="text-xs font-bold text-[#208048] hover:text-[#d4943a] transition-colors cursor-pointer"
                      >
                        {allGuidesOpen ? "Collapse All" : "Expand All"}
                      </button>
                    </div>

                    <div className="divide-y divide-[#dfeee5] border-y border-[#dfeee5]">
                      {resolvedEssentialGuides.map((sec) => {
                        const isOpen = openGuideIds.has(sec.id);
                        return (
                          <div key={sec.id}>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => toggleGuide(sec.id)}
                              className="flex w-full items-center justify-between gap-4 py-3.5 text-left cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <EssentialTopicIcon
                                  topicKey={sec.topicKey}
                                  className="h-4 w-4 text-[#208048] shrink-0"
                                />
                                <h3 className="font-heading text-base sm:text-[17px] font-bold text-[#1e1915] group-hover:text-[#208048] transition-colors">
                                  {sec.title}
                                </h3>
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 text-[#4a423a] shrink-0 transition-transform duration-200 ${
                                  isOpen ? "rotate-180 text-[#208048]" : ""
                                }`}
                              />
                            </button>

                            <div className={isOpen ? "block pb-5 pt-1" : "hidden"}>
                              {renderFormattedRichText(sec.content)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {resolvedGearList.length > 0 && (
                  <div
                    id="packing-list"
                    className="scroll-mt-28 lg:scroll-mt-20 space-y-4"
                  >
                    <h2 className="font-heading text-2xl sm:text-[26px] text-[#1e1915] font-bold tracking-tight">
                      {trip.name} Packing List
                    </h2>
                    <ul className="space-y-2.5">
                      {resolvedGearList.map((item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="flex items-start gap-3 text-[15px] text-[#2f2822] leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-[5px] bg-[#d4943a] text-white"
                          >
                            <Star className="h-3 w-3 fill-current" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {bottomCustomSections.map(renderCustomSection)}
              </div>
            </section>
          )}

          {/* SECTION 8: LEFT-GUTTER BADGE -> FAQS */}
          {trip.faqs.length > 0 && (
            <section
              id="faqs"
              className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
            >
              <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#cde4d6] bg-[#fdf6eb] text-[#d4943a]">
                  <HelpCircle className="h-5 w-5 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                  FAQs
                </span>
              </div>

              <div className="space-y-4 min-w-0">
                <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                  Frequently Asked Questions
                </h2>

                <div className="divide-y divide-[#dfeee5] border-y border-[#dfeee5]">
                  {trip.faqs.map((faq) => (
                    <details key={faq.id} className="group py-3.5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-bold text-[#1e1915] group-open:text-[#208048]">
                        <span>{faq.question}</span>
                        <ChevronDown className="h-4 w-4 text-[#4a423a] transition-transform duration-200 group-open:rotate-180 group-open:text-[#208048] shrink-0" />
                      </summary>
                      <p className="mt-3 text-sm sm:text-[15px] text-[#4a423a] leading-[1.78] whitespace-pre-line">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 9: LEFT-GUTTER BADGE -> REVIEWS */}
          <section
            id="reviews"
            className="scroll-mt-28 lg:scroll-mt-20 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] gap-5 items-start"
          >
            <div className="hidden sm:flex flex-col items-center text-center pt-1.5 gap-1.5">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#e7cfa8] bg-[#fdf6eb] text-[#d4943a]">
                <Star className="h-5 w-5 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-bold text-[#1e1915] leading-tight">
                Reviews
              </span>
            </div>

            <div className="space-y-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-2xl sm:text-[28px] text-[#1e1915] font-bold tracking-tight">
                  Traveller Reviews
                </h2>

                <button
                  type="button"
                  onClick={() => setReviewModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#208048] hover:bg-[#165e36] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Write a Review</span>
                </button>
              </div>

              {trip.reviews.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#cde4d6] bg-[#f6fbf8] p-7 text-center space-y-3">
                  <p className="text-sm text-[#4a423a]">
                    No reviews yet for {trip.name}. Share your expedition experience with future travellers.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#208048] px-4 py-2 text-xs font-bold text-[#208048] hover:bg-[#208048] hover:text-white transition-colors cursor-pointer"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>Be the First to Review</span>
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {trip.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] p-5 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-[#d4943a]">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="h-3.5 w-3.5 fill-current"
                              />
                            ))}
                          </div>
                          {rev.verified && (
                            <span className="text-[11px] font-semibold text-[#208048] bg-white border border-[#cde4d6] px-2.5 py-0.5 rounded-full">
                              Verified
                            </span>
                          )}
                        </div>
                        {rev.title && (
                          <h3 className="font-heading text-sm sm:text-base font-bold text-[#1e1915]">
                            {rev.title}
                          </h3>
                        )}
                        <p className="text-sm text-[#4a423a] leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#6b6258] pt-2 border-t border-[#dfeee5]">
                        <strong className="font-semibold text-[#1e1915]">
                          {rev.authorName}
                        </strong>
                        {rev.authorCountry ? ` · ${rev.authorCountry}` : ""}
                        {rev.tripDate
                          ? ` · ${formatShortDate(rev.tripDate)}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT STICKY REFERENCE BOOKING PANEL */}
        <aside
          id="booking"
          style={{ top: "calc(var(--mt-subnav-top, 0px) + 64px)" }}
          className="min-w-0 scroll-mt-28 lg:scroll-mt-20 lg:sticky transition-[top] duration-300 lg:self-start lg:max-h-[calc(100vh-80px)] lg:overflow-y-auto no-scrollbar"
        >
          <BookingPanel
            trip={trip}
            whatsappNumber={whatsappNumber}
            requestedDeparture={requestedDeparture}
            onDownloadPdf={handleDownloadPdf}
            isGeneratingPdf={isGeneratingPdf}
          />
        </aside>
        </div>
      </div>

      {/* 4. SIMILAR / RELATED JOURNEYS ON MINT BACKDROP */}
      {related.length > 0 && (
        <section className="bg-[#eaf6ef] border-t border-[#cbe4d5] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#208048]">
                  Keep Exploring
                </p>
                <h2 className="mt-1 font-heading text-3xl sm:text-4xl text-[#1e1915] font-bold tracking-tight">
                  Similar Trips You May <span className="text-[#d4943a]">Like</span>
                </h2>
              </div>
              <Link
                href="/destinations"
                className="group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[#cde4d6] bg-white pl-5 pr-2 py-2 text-[13px] font-semibold text-[#1e1915] shadow-xs transition-all duration-200 hover:border-[#208048] hover:bg-[#208048] hover:text-white active:scale-[0.98]"
              >
                <span>View All Trips</span>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eaf6ef] text-[#208048] transition-all duration-200 group-hover:bg-white/20 group-hover:text-white group-hover:translate-x-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2]" />
                </span>
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t, i) => (
                <TripCard key={t.slug} trip={t} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <TripCompareModal
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        currentTripSlug={trip.slug}
        catalog={comparableTrips.length > 0 ? comparableTrips : [trip]}
      />

      <WriteReviewModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        fixedTrip={{ id: trip.id, name: trip.name }}
      />
    </div>
  );
}
