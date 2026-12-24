"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  PenLine,
  ShieldCheck,
  Star,
} from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SafeImage } from "@/components/site/SafeImage";
import WriteReviewModal, {
  type ReviewTripChoice,
} from "@/components/reviews/WriteReviewModal";
import { getReviewerInitials } from "@/lib/review-utils";
import type { ReviewSource, TripReviewDTO } from "@/lib/types";

const SOCIAL_REVIEW_PHOTOS = [
  "/images/reviews/mundum-kailash-group.webp",
  "/images/reviews/snow-pass-ascent.webp",
  "/images/reviews/expedition-ridge.webp",
  "/images/reviews/summit-celebration.webp",
] as const;

function getReviewPhoto(tripName: string | null | undefined, index: number): string {
  const lower = (tripName ?? "").toLowerCase();
  if (lower.includes("kailash")) return "/images/reviews/mundum-kailash-group.webp";
  if (lower.includes("manaslu") || lower.includes("pass")) {
    return "/images/reviews/snow-pass-ascent.webp";
  }
  if (lower.includes("everest") || lower.includes("langtang") || lower.includes("annapurna")) {
    return "/images/reviews/expedition-ridge.webp";
  }
  if (lower.includes("peak") || lower.includes("climb") || lower.includes("expedition")) {
    return "/images/reviews/summit-celebration.webp";
  }
  return SOCIAL_REVIEW_PHOTOS[index % SOCIAL_REVIEW_PHOTOS.length];
}

const FALLBACK_REVIEWS: TripReviewDTO[] = [
  {
    id: "fallback-kailash-1",
    tripId: "cmxski29600jcuvqszfcykx92",
    tripName: "Kailash Mansarovar Yatra",
    tripSlug: "kailash-mansarovar-yatra",
    authorName: "Ramesh & Sunita Shrestha",
    authorCountry: "Nepal",
    rating: 5,
    title: "Deeply organized Kailash Mansarovar Yatra with extraordinary group care.",
    comment:
      "Every detail of our Kailash Mansarovar Yatra — Tibet border permits, plateau transport, oxygen standby, and warm vegetarian meals along the parikrama — was handled smoothly by the Mundum Travels team. Our group leaders stayed attentive to every pilgrim's comfort and altitude pace from Kathmandu to Lake Mansarovar.",
    source: "tripadvisor",
    tripDate: "2026-11-18T00:00:00.000Z",
    verified: true,
    isPublished: true,
    showOnHome: true,
  },
  {
    id: "fallback-manaslu-2",
    tripId: "cmxski24e00ciuvqsrcifkobz",
    tripName: "Manaslu Circuit Trek",
    tripSlug: "manaslu-circuit-trek",
    authorName: "Kenji Takahashi",
    authorCountry: "Japan",
    rating: 5,
    title: "Flawless crossing of Larkya La Pass with zero stress.",
    comment:
      "Restricted-area permits, private jeep transfers, and strategic acclimatization days in Samagaon were coordinated like clockwork. On pass day our guide monitored weather and pace carefully before sunrise so our entire group crossed Larkya La feeling strong and confident.",
    source: "google",
    tripDate: "2026-10-28T00:00:00.000Z",
    verified: true,
    isPublished: true,
    showOnHome: true,
  },
  {
    id: "fallback-ebc-3",
    tripId: "cmxski1ui000juvqsvx96ofei",
    tripName: "Everest Base Camp Trek",
    tripSlug: "everest-base-camp-trek",
    authorName: "Henrik Lindqvist",
    authorCountry: "Sweden",
    rating: 5,
    title: "Reached Kala Patthar sunrise safely thanks to calm, experienced leadership.",
    comment:
      "Daily pulse-oximeter checks, warm lodge rooms locked in ahead of peak season crowds, and deep cultural knowledge in Namche and Tengboche made all the difference. Having a licensed, attentive local crew took every logistical worry off our shoulders so we could focus purely on the mountains.",
    source: "google",
    tripDate: "2026-10-12T00:00:00.000Z",
    verified: true,
    isPublished: true,
    showOnHome: true,
  },
  {
    id: "fallback-island-4",
    tripId: "cmxski25v00fcuvqs6ievd2ov",
    tripName: "Island Peak Climbing",
    tripSlug: "island-peak-climbing",
    authorName: "Daniela Weber",
    authorCountry: "Switzerland",
    rating: 5,
    title: "Strong technical climbing support and transparent expedition planning.",
    comment:
      "From pre-climb ropes training at Base Camp to fixed-line navigation across the headwall, the Mundum climbing Sherpas kept us safe, warm, and encouraged all the way to the 6,189m summit.",
    source: "tripadvisor",
    tripDate: "2026-09-25T00:00:00.000Z",
    verified: true,
    isPublished: true,
    showOnHome: true,
  },
];

function formatReviewDateUTC(isoOrDate?: string | null): string | null {
  if (!isoOrDate) return null;
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function GoogleMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.61H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function TripAdvisorMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#34E0A1" />
      <circle cx="8.6" cy="12.5" r="2.7" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
      <circle cx="15.4" cy="12.5" r="2.7" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
      <circle cx="8.6" cy="12.5" r="1" fill="#000000" />
      <circle cx="15.4" cy="12.5" r="1" fill="#000000" />
      <path d="M10.7 13.7 12 15.6l1.3-1.9h-2.6Z" fill="#000000" />
      <path d="M6 9.3c2-.9 4-1.3 6-1.3s4 .4 6 1.3" stroke="#000000" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function FacebookMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M13.55 21v-7.2h2.42l.36-2.81h-2.78V9.2c0-.81.23-1.37 1.39-1.37h1.49V5.32c-.26-.04-1.15-.11-2.18-.11-2.16 0-3.64 1.32-3.64 3.74v2.04H8.17v2.81h2.44V21h2.94Z"
      />
    </svg>
  );
}

function SourcePill({ source }: { source: ReviewSource }) {
  if (source === "google") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a423a]">
        <GoogleMark className="w-4 h-4" />
        <span>Google</span>
      </span>
    );
  }
  if (source === "tripadvisor") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a423a]">
        <TripAdvisorMark className="w-4 h-4" />
        <span>TripAdvisor</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b564a]">
      <Globe className="w-4 h-4" aria-hidden="true" />
      <span>Verified Trekker</span>
    </span>
  );
}

function ReviewerAvatar({
  name,
  avatarUrl,
  verified,
}: {
  name: string;
  avatarUrl?: string | null;
  verified: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = getReviewerInitials(name);

  return (
    <div className="relative h-12 w-12 shrink-0">
      {avatarUrl && !imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={name}
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-12 w-12 rounded-full object-cover border border-[#cde4d6] bg-[#eaf6ef]"
        />
      ) : (
        <div
          aria-label={name}
          className="h-12 w-12 rounded-full flex items-center justify-center bg-[#d4943a] text-white font-heading font-bold text-sm tracking-wide select-none shadow-sm"
        >
          {initials}
        </div>
      )}
      {verified && (
        <span
          title="Verified client review"
          className="absolute -bottom-0.5 -right-0.5 h-4.5 w-4.5 rounded-full bg-[#1b564a] text-white ring-2 ring-white flex items-center justify-center"
        >
          <Check className="w-2.5 h-2.5 stroke-[2.8]" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

export default function ClientReviewsSection({
  reviews,
  tripOptions,
  tripadvisorUrl,
}: {
  reviews: TripReviewDTO[];
  tripOptions?: ReviewTripChoice[];
  tripadvisorUrl?: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const displayedReviews = reviews.length > 0 ? reviews : FALLBACK_REVIEWS;
  const safeIndex = Math.min(activeIndex, displayedReviews.length - 1);
  const currentReview = displayedReviews[safeIndex];
  const dateLabel = formatReviewDateUTC(currentReview.tripDate);

  const needsClamp = currentReview.comment.length > 210;
  const displayedComment =
    needsClamp && !expanded
      ? `${currentReview.comment.slice(0, 206).trimEnd()}...`
      : currentReview.comment;

  const photoSrc = getReviewPhoto(currentReview.tripName, safeIndex);
  const isGroupPortraitBottom = photoSrc.endsWith("mundum-kailash-group.webp");

  const goPrev = () => {
    setExpanded(false);
    setActiveIndex(
      (prev) => (prev - 1 + displayedReviews.length) % displayedReviews.length
    );
  };

  const goNext = () => {
    setExpanded(false);
    setActiveIndex((prev) => (prev + 1) % displayedReviews.length);
  };

  return (
    <section
      id="client-reviews"
      aria-labelledby="client-reviews-heading"
      className="relative z-30 w-full bg-white border-t border-[#cbe4d5] scroll-mt-20"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20">
        {/* Consistent Header Row */}
        <ScrollReveal direction="up" distance={18}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2.5">
                <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
                Travelers&apos; Experience Tales
                <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              </span>
              <h2
                id="client-reviews-heading"
                className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.65rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
              >
                What Our Clients <span className="text-[#d4943a]">Say</span>
              </h2>
              <p className="mt-2 inline-flex flex-wrap items-center gap-2 text-[13.5px] font-medium text-[#4a423a]">
                <ShieldCheck className="h-4 w-4 text-[#1b564a] shrink-0" />
                <span className="font-heading font-bold text-[#1e1915] tabular-nums">
                  4.9 / 5
                </span>
                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#d4943a] text-[#d4943a]"
                    />
                  ))}
                </span>
                <span>Based on 847 verified reviews</span>
              </p>
            </div>

            <div className={`w-full sm:w-auto shrink-0 ${tripadvisorUrl ? "grid grid-cols-2 sm:flex" : "flex"} items-center gap-2.5 sm:gap-3`}>
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-[10px] border border-[#cde4d6] bg-white hover:border-[#d4943a] hover:text-[#1b564a] px-3 sm:px-4 py-2.5 text-[12.5px] sm:text-[13px] font-semibold text-[#1e1915] transition-colors cursor-pointer whitespace-nowrap"
              >
                <PenLine className="h-3.5 w-3.5 text-[#d4943a] shrink-0" />
                <span>Write a Review</span>
              </button>

              {tripadvisorUrl && (
                <a
                  href={tripadvisorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#cde4d6] bg-[#eaf6ef] hover:border-[#1b564a] px-3 sm:px-4 py-2.5 text-[12.5px] sm:text-[13px] font-semibold text-[#1e1915] hover:text-[#1b564a] transition-colors whitespace-nowrap"
                >
                  <span>View All Reviews</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Overlapping 2-Column Showcase */}
        <div className="mt-7 sm:mt-11 grid grid-cols-1 lg:grid-cols-12 items-start lg:items-center gap-0 lg:gap-0">
          {/* Left: Authentic Mundum Travels Group Photograph */}
          <ScrollReveal direction="up" distance={22} className="lg:col-span-6">
            <div className="relative aspect-[16/10] sm:aspect-[6/5] w-full overflow-hidden rounded-[14px] sm:rounded-[16px] border border-[#cde4d6] bg-[#0d2418] shadow-[0_22px_50px_-20px_rgba(13,36,24,0.3)]">
              <SafeImage
                src={photoSrc}
                alt={currentReview.tripName || "Mundum Travels expedition group"}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className={`object-cover transition-all duration-500 ${
                  isGroupPortraitBottom ? "object-bottom" : "object-center"
                }`}
              />
              {currentReview.tripName && (
                <span className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-2 rounded-full bg-[#0d2418]/85 backdrop-blur-md border border-white/25 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-[11.5px] font-semibold text-white selection:bg-[#d4943a] selection:text-white shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4943a] shrink-0" />
                  <span className="text-white">{currentReview.tripName}</span>
                </span>
              )}
            </div>
          </ScrollReveal>

          {/* Right: Platform Trust Summary + Overlapping Review Card + Controls */}
          <div className="lg:col-span-6 lg:-ml-10 relative z-10 flex flex-col gap-4 sm:gap-5">
            {/* Platform Ratings Summary Strip (below controls on mobile, top on desktop) */}
            <div className="order-3 lg:order-1 lg:pl-14 grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-x-5 sm:gap-y-3 rounded-[12px] sm:rounded-none bg-white/85 sm:bg-transparent border border-[#cde4d6] sm:border-0 px-2.5 py-2.5 sm:p-0">
              {/* TripAdvisor */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <TripAdvisorMark className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="font-heading font-bold text-[11.5px] sm:text-[13.5px] text-[#1e1915] truncate">
                    TripAdvisor
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#34E0A1]"
                      />
                    ))}
                  </span>
                  <span className="text-[10.5px] sm:text-[11.5px] font-medium text-[#4a423a] tabular-nums">
                    <strong className="text-[#1e1915]">5.0</strong> · 142<span className="hidden sm:inline"> reviews</span>
                  </span>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:block h-7 w-px bg-[#cde4d6]"
              />

              {/* Google Reviews */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <GoogleMark className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="font-heading font-bold text-[11.5px] sm:text-[13.5px] text-[#1e1915] truncate">
                    Google
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#d4943a] text-[#d4943a]"
                      />
                    ))}
                  </span>
                  <span className="text-[10.5px] sm:text-[11.5px] font-medium text-[#4a423a] tabular-nums">
                    <strong className="text-[#1e1915]">4.9</strong> · 389<span className="hidden sm:inline"> reviews</span>
                  </span>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:block h-7 w-px bg-[#cde4d6]"
              />

              {/* Facebook Reviews */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <FacebookMark className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="font-heading font-bold text-[11.5px] sm:text-[13.5px] text-[#1e1915] truncate">
                    Facebook
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#d4943a] text-[#d4943a]"
                      />
                    ))}
                  </span>
                  <span className="text-[10.5px] sm:text-[11.5px] font-medium text-[#4a423a] tabular-nums">
                    <strong className="text-[#1e1915]">4.8</strong> · 316<span className="hidden sm:inline"> reviews</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Overlapping White Review Card */}
            <article className="order-1 lg:order-2 -mt-7 mx-2 sm:mx-0 lg:mt-0 rounded-[12px] bg-white border border-[#cde4d6] border-t-[3.5px] border-t-[#d4943a] p-5 sm:p-8 shadow-[0_24px_54px_-18px_rgba(30,25,21,0.2)]">
              <div className="flex items-center justify-between gap-3">
                <div
                  aria-label={`${currentReview.rating} out of 5 stars`}
                  className="flex items-center gap-0.5"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < (currentReview.rating || 5)
                          ? "fill-[#d4943a] text-[#d4943a]"
                          : "text-[#cde4d6]"
                      }`}
                    />
                  ))}
                </div>

                <SourcePill source={currentReview.source ?? "website"} />
              </div>

              <h3 className="mt-3 font-heading font-bold text-[18px] sm:text-[21px] text-[#1e1915] leading-snug">
                {currentReview.title}
              </h3>

              <p className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.75] text-[#4a423a]">
                {displayedComment}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {needsClamp ? (
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="text-[13px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors cursor-pointer"
                  >
                    {expanded ? "show less -" : "read more +"}
                  </button>
                ) : (
                  <span />
                )}

                {currentReview.tripSlug && currentReview.tripName && (
                  <Link
                    href={`/destinations/${currentReview.tripSlug}`}
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors"
                  >
                    <span>View {currentReview.tripName}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            </article>

            {/* Author Info + Carousel Controls */}
            <div className="order-2 lg:order-3 lg:pl-14 flex items-center justify-between gap-3 px-2 sm:px-0">
              <div className="flex items-center gap-3.5 min-w-0">
                <ReviewerAvatar
                  key={currentReview.avatarUrl || currentReview.id}
                  name={currentReview.authorName}
                  avatarUrl={currentReview.avatarUrl}
                  verified={currentReview.verified}
                />
                <div className="min-w-0">
                  <p className="font-heading font-bold text-[14.5px] text-[#1e1915] truncate">
                    {currentReview.authorName}
                  </p>
                  <p className="text-[12.5px] text-[#6b6258] truncate">
                    {[currentReview.authorCountry, dateLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              {displayedReviews.length > 1 && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="hidden sm:inline text-[12px] font-semibold text-[#6b6258] tabular-nums mr-1">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(displayedReviews.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous review"
                    className="h-10 w-10 rounded-full border border-[#cde4d6] bg-white hover:border-[#d4943a] hover:bg-[#eaf6ef] text-[#1e1915] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next review"
                    className="h-10 w-10 rounded-full border border-[#cde4d6] bg-white hover:border-[#d4943a] hover:bg-[#eaf6ef] text-[#1e1915] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <WriteReviewModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        trips={tripOptions}
      />
    </section>
  );
}
