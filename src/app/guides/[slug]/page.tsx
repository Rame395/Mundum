import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  ListChecks,
  MapPin,
} from "lucide-react";
import { TripCard } from "@/components/destinations/TripCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { SafeImage } from "@/components/site/SafeImage";
import { getPublishedTrips, getSiteSettings } from "@/lib/data";
import { sanitizeRichHtml } from "@/lib/html-sanitize";
import { normalizeImageSrc } from "@/lib/image-src";
import prisma from "@/lib/prisma";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { matchTravelGuideForDayTitle } from "@/lib/travel-guides";

export const instant = false;

function estimateReadingMinutes(html: string): number {
  const plain = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(2, Math.round(words / 200));
}

function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "section"
  );
}

/**
 * Adds deterministic `id` anchors to <h2> and <h3> elements so the sticky guide TOC
 * can jump smoothly without mutating visible wording.
 */
function injectHeadingAnchors(html: string): {
  htmlWithIds: string;
  headings: Array<{ id: string; text: string; level: 2 | 3 }>;
} {
  const headings: Array<{ id: string; text: string; level: 2 | 3 }> = [];
  const used = new Map<string, number>();

  const htmlWithIds = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_full, levelStr: string, attrs: string, inner: string) => {
      const level = levelStr === "2" ? 2 : 3;
      const plainText = inner.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      if (!plainText) return `<h${level}${attrs}>${inner}</h${level}>`;

      const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      let id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(plainText);
      const count = used.get(id) ?? 0;
      used.set(id, count + 1);
      if (count > 0 && !existingIdMatch) {
        id = `${id}-${count + 1}`;
      }

      headings.push({ id, text: plainText, level });
      if (existingIdMatch) {
        return `<h${level}${attrs}>${inner}</h${level}>`;
      }
      return `<h${level}${attrs} id="${id}" class="scroll-mt-28">${inner}</h${level}>`;
    }
  );

  return { htmlWithIds, headings };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [guide, settings] = await Promise.all([
    prisma.travelGuide.findUnique({ where: { slug } }),
    getSiteSettings(),
  ]);

  if (!guide || !guide.isPublished) {
    return {
      title: "Travel Guide Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = guide.metaTitle?.trim() || guide.title;
  const description =
    guide.metaDescription?.trim() ||
    guide.subtitle?.trim() ||
    `Explore ${guide.location} travel tips, attractions, altitude advice, and trek routes with ${settings.siteName}.`;
  const canonical = absoluteUrl(`/guides/${guide.slug}`);
  const ogImage = absoluteUrl(guide.heroImage || settings.defaultOgImage);

  return {
    title,
    description,
    keywords: guide.focusKeyword
      ? [guide.focusKeyword, guide.location, settings.siteName]
      : [guide.title, guide.location, settings.siteName],
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: guide.createdAt.toISOString(),
      modifiedTime: guide.updatedAt.toISOString(),
      images: [{ url: ogImage, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function TravelGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const [guide, allTrips, otherGuides, settings] = await Promise.all([
    prisma.travelGuide.findUnique({ where: { slug } }),
    getPublishedTrips(),
    prisma.travelGuide.findMany({
      where: { isPublished: true, slug: { not: slug } },
      orderBy: { updatedAt: "desc" },
      take: 3,
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        location: true,
        heroImage: true,
      },
    }),
    getSiteSettings(),
  ]);

  if (!guide || !guide.isPublished) {
    notFound();
  }

  const safeHtml = sanitizeRichHtml(guide.content);
  const { htmlWithIds, headings } = injectHeadingAnchors(safeHtml);
  const readMins = estimateReadingMinutes(safeHtml);
  const guidePath = `/guides/${guide.slug}`;

  const matchingTrips = allTrips.filter((t) =>
    t.itinerary.some(
      (day) =>
        day.guideUrl?.trim() === guidePath ||
        matchTravelGuideForDayTitle(day.title, [guide]) !== null
    )
  );
  const relatedTrips =
    matchingTrips.length > 0 ? matchingTrips.slice(0, 3) : allTrips.slice(0, 3);

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.metaTitle?.trim() || guide.title,
    description: guide.metaDescription?.trim() || guide.subtitle || guide.title,
    image: absoluteUrl(guide.heroImage),
    datePublished: guide.createdAt.toISOString(),
    dateModified: guide.updatedAt.toISOString(),
    mainEntityOfPage: absoluteUrl(guidePath),
    author: {
      "@type": "Organization",
      name: settings.siteName,
    },
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
    },
  };

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Travel Guides", path: "/guides" },
          { name: guide.title, path: guidePath },
        ])}
      />
      <JsonLd data={articleJsonLd} />

      <div className="min-h-screen bg-white text-[#1e1915]">
        {/* Top Breadcrumb & Title Header with fixed-navbar clearance */}
        <section className="bg-[#F8FBF9] border-b border-[#DCE9E1] pt-24 sm:pt-28 pb-10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#4a423a]">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
                <Link href="/" className="hover:text-[#138443] transition-colors">
                  Home
                </Link>
                <span className="text-[#DCE9E1]">/</span>
                <Link
                  href="/guides"
                  className="hover:text-[#138443] transition-colors"
                >
                  Travel Guides
                </Link>
                <span className="text-[#DCE9E1]">/</span>
                <span className="text-[#138443] font-semibold truncate max-w-[240px] sm:max-w-md">
                  {guide.location}
                </span>
              </nav>

              <Link
                href="/guides"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9E1] bg-white hover:border-[#138443] px-3.5 py-1.5 text-xs font-semibold text-[#138443] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Travel Guides</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F9F6] border border-[#DCE9E1] px-3 py-1 text-[#138443]">
                    <MapPin className="h-3.5 w-3.5 text-[#F47716]" />
                    <span>{guide.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE9E1] px-3 py-1 text-[#4a423a]">
                    <Clock className="h-3.5 w-3.5 text-[#138443]" />
                    <span>{readMins} min read</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-3 py-1 text-[#C94E12]">
                    <Calendar className="h-3.5 w-3.5 text-[#F47716]" />
                    <span>
                      Updated{" "}
                      {guide.updatedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </span>
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1e1915] leading-[1.12] tracking-tight">
                  {guide.title}
                </h1>

                {guide.subtitle && (
                  <p className="text-sm sm:text-base text-[#4a423a] leading-relaxed">
                    {guide.subtitle}
                  </p>
                )}
              </div>

              {guide.heroImage && (
                <div className="lg:col-span-5 relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[#DCE9E1] bg-white shadow-sm">
                  <SafeImage
                    src={normalizeImageSrc(guide.heroImage, "/images/trips/kathmandu.jpg")}
                    alt={guide.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content + Sticky Sidebar TOC */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <article className="lg:col-span-8 rounded-[18px] border border-[#DCE9E1] bg-white p-6 sm:p-10 shadow-[0_6px_24px_-18px_rgba(19,56,44,0.18)]">
            {htmlWithIds ? (
              <div
                className="region-seo-prose"
                dangerouslySetInnerHTML={{ __html: htmlWithIds }}
              />
            ) : (
              <p className="text-sm text-[#4a423a]">
                Our editorial team is finalizing detailed trail notes for{" "}
                {guide.location}. Contact our Kathmandu leads for customized
                trip planning.
              </p>
            )}
          </article>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            {headings.length > 0 && (
              <div className="rounded-[16px] border border-[#DCE9E1] bg-[#F8FBF9] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#138443]">
                  <ListChecks className="h-4 w-4 text-[#138443]" />
                  <span>Inside This Guide</span>
                </div>
                <nav aria-label="Table of contents" className="space-y-1.5">
                  {headings.slice(0, 12).map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`block rounded-lg px-2.5 py-1.5 text-xs leading-snug transition-colors hover:bg-white hover:text-[#138443] ${
                        h.level === 2
                          ? "font-semibold text-[#1e1915]"
                          : "pl-5 text-[#4a423a]"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="rounded-[16px] border border-[#FCD9B6] bg-[#FFF6EE] p-5 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C94E12]">
                <Compass className="h-3.5 w-3.5 text-[#F47716]" />
                <span>Plan With Local Leads</span>
              </span>
              <h2 className="font-heading text-lg font-bold text-[#1e1915]">
                Visiting {guide.location}?
              </h2>
              <p className="text-xs text-[#4a423a] leading-relaxed">
                Ask our Kathmandu team about permits, best seasonal windows, or
                customizing a private itinerary through {guide.location}.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-2 text-xs font-bold text-white transition-colors"
                >
                  <span>Ask an Expert</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/booking-policy"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FCD9B6] bg-white hover:bg-[#F4F9F6] px-4 py-2 text-xs font-semibold text-[#1e1915] transition-colors"
                >
                  <span>Booking Policy</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Trips Visiting This Stop */}
        {relatedTrips.length > 0 && (
          <section className="bg-[#F8FBF9] border-t border-[#DCE9E1] py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C94E12]">
                    Guided Departures
                  </p>
                  <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#1e1915] tracking-tight">
                    {matchingTrips.length > 0
                      ? `Explore Treks Visiting ${guide.location}`
                      : "Explore Popular Himalayan Journeys"}
                  </h2>
                </div>

                <Link
                  href="/destinations"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#138443] hover:text-[#0D5C2E] transition-colors"
                >
                  <span>View All Trips</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedTrips.map((trip, i) => (
                  <TripCard key={trip.slug} trip={trip} index={i} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* More Travel Guides */}
        {otherGuides.length > 0 && (
          <section className="bg-white border-t border-[#DCE9E1] py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#138443]">
                    Trail Encyclopaedia
                  </p>
                  <h2 className="font-heading text-2xl font-bold text-[#1e1915] mt-0.5">
                    More Himalayan Travel Guides
                  </h2>
                </div>
                <Link
                  href="/guides"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#138443] hover:underline"
                >
                  <span>All Guides</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                {otherGuides.map((og) => (
                  <Link
                    key={og.id}
                    href={`/guides/${og.slug}`}
                    className="group rounded-[16px] border border-[#DCE9E1] bg-[#F8FBF9] hover:bg-white hover:border-[#138443] p-4 flex items-start gap-3.5 transition-all"
                  >
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] border border-[#DCE9E1] bg-white">
                      <SafeImage
                        src={normalizeImageSrc(og.heroImage, "/images/trips/kathmandu.jpg")}
                        alt={og.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#C94E12]">
                        <BookOpen className="h-3 w-3" />
                        {og.location}
                      </span>
                      <h3 className="font-heading text-sm font-bold text-[#1e1915] group-hover:text-[#138443] line-clamp-2 leading-snug">
                        {og.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
