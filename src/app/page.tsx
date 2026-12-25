import type { Metadata } from "next";
import BestSellingPackagesSection from "@/components/home/BestSellingPackagesSection";
import ClientReviewsSection from "@/components/home/ClientReviewsSection";
import CompanyStatsAboutSection from "@/components/home/CompanyStatsAboutSection";
import DestinationSectionsShowcase from "@/components/home/DestinationSectionsShowcase";
import DestinationsShowcase from "@/components/home/DestinationsShowcase";
import HomeFaqSection from "@/components/home/HomeFaqSection";
import LatestBlogSection from "@/components/home/LatestBlogSection";
import PopularActivitiesSection from "@/components/home/PopularActivitiesSection";
import SeasonalRecommendationsSection from "@/components/home/SeasonalRecommendationsSection";
import TrustedPartnersSection from "@/components/home/TrustedPartnersSection";
import { Hero, type HeroSlideItem } from "@/components/hero/Hero";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getDestinationTaxonomy,
  getHomeReviews,
  getPublishedHeroSlides,
  getPublishedHomeFaqs,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildFaqJsonLd, buildHomeJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/", {
    title: "Mundum Travels | Nepal Trekking, Tours, Kailash Yatra & Bhutan",
    keywords: [
      "Mundum Travels",
      "Mundum Travel",
      "Nepal trekking",
      "Nepal Tour",
      "Kailash Mansarovar Yatra",
      "Bhutan Tours",
      "Himalayan expeditions",
      "Everest Base Camp Trek",
      "Annapurna Circuit",
      "Manaslu Circuit",
    ],
  });
}

export default async function HomePage() {
  const [
    allTrips,
    homeReviews,
    taxonomy,
    settings,
    dbHeroSlides,
    homeFaqs,
    journalPosts,
  ] = await Promise.all([
    getPublishedTrips(),
    getHomeReviews(),
    getDestinationTaxonomy(),
    getSiteSettings(),
    getPublishedHeroSlides(),
    getPublishedHomeFaqs(),
    getPublishedJournalPosts(),
  ]);
  const featured = allTrips.filter((t) => t.isFeatured);
  const featuredIds = new Set(featured.map((t) => t.id));
  const extraTreks = allTrips.filter(
    (t) => !featuredIds.has(t.id) && t.categories.includes("trekking")
  );
  let spotlightTrips = [...featured, ...extraTreks].slice(0, 10);
  if (spotlightTrips.length < 6) {
    const usedIds = new Set(spotlightTrips.map((t) => t.id));
    spotlightTrips = [
      ...spotlightTrips,
      ...allTrips.filter((t) => !usedIds.has(t.id)),
    ].slice(0, 10);
  }

  const FALLBACK_HERO_SLIDES: HeroSlideItem[] = [
    {
      id: "hero-ama-dablam",
      title: "Ama Dablam Expedition",
      altitude: "6,812 M",
      imageUrl: "/images/trips/hero-ama-dablam.jpg",
      linkUrl: "/destinations/ama-dablam-expedition",
      ctaLabel: "View Trip Details",
    },
    {
      id: "hero-island-peak",
      title: "Island Peak Climbing",
      altitude: "6,189 M",
      imageUrl: "/images/booking-bg-alpine-snow-peak.jpg",
      linkUrl: "/destinations/island-peak-climbing",
      ctaLabel: "View Trip Details",
    },
    {
      id: "hero-ebc-gokyo",
      title: "EBC & Gokyo Heli Return",
      altitude: "5,644 M",
      imageUrl: "/images/trips/gokyo.jpg",
      linkUrl: "/destinations/everest-base-camp-trek-helicopter-return",
      ctaLabel: "View Trip Details",
    },
    {
      id: "hero-manaslu",
      title: "Manaslu Circuit Trek",
      altitude: "5,106 M",
      imageUrl: "/images/trips/manaslu.jpg",
      linkUrl: "/destinations/manaslu-circuit-trek",
      ctaLabel: "View Trip Details",
    },
  ];

  const heroSlides: HeroSlideItem[] =
    dbHeroSlides.length > 0
      ? dbHeroSlides.map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: s.subtitle?.trim() || "",
          duration: s.duration?.trim() || "",
          altitude: s.altitude?.trim() || "",
          imageUrl: s.imageUrl,
          linkUrl: s.linkUrl,
          ctaLabel: s.ctaLabel,
        }))
      : FALLBACK_HERO_SLIDES;

  const ratingValue = "4.9";
  const verifiedReviewCount = 847;

  return (
    <div className="flex flex-col w-full relative">
      <JsonLd data={buildHomeJsonLd(spotlightTrips, homeReviews, settings)} />
      {homeFaqs.length > 0 && (
        <JsonLd
          data={buildFaqJsonLd(
            homeFaqs.map((faq) => ({
              question: faq.question,
              answer: faq.answer,
            }))
          )}
        />
      )}
      {/* SECTION 1: FULL-BLEED PHOTOGRAPHIC EXPEDITION HERO SLIDER */}
      <Hero
        slides={heroSlides}
        initialIndex={0}
        trustStats={{
          ratingValue,
          reviewCount: verifiedReviewCount,
          tripadvisorUrl: settings.tripadvisorUrl,
        }}
      />

      {/* SECTION 1B: HIMALAYAN DESTINATION COUNTRIES (BACKEND TAXONOMY) */}
      <DestinationsShowcase
        countries={taxonomy.countries}
        trips={allTrips}
      />

      {/* SECTION 1C: COMPANY STATS, CREDENTIALS & ABOUT STORY */}
      <CompanyStatsAboutSection ratingValue={ratingValue} />

      {/* SECTION 1D: BEST SELLING PACKAGES GRID */}
      <BestSellingPackagesSection trips={spotlightTrips} />

      {/* SECTION 1D-2: DEDICATED PILLAR SECTIONS (NEPAL TREKKING, NEPAL TOUR, KAILASH, BHUTAN) */}
      <DestinationSectionsShowcase trips={allTrips} />

      {/* SECTION 1E: POPULAR ACTIVITIES GRID (BACKEND CATEGORIES) */}
      <PopularActivitiesSection
        categories={taxonomy.categories}
        trips={allTrips}
      />

      {/* SECTION 1F: TRUSTED PARTNERS & OFFICIAL ACCREDITATIONS */}
      <TrustedPartnersSection />

      {/* SECTION 1G: SEASONAL RECOMMENDATIONS BY MONTH */}
      <SeasonalRecommendationsSection trips={allTrips} />

      {/* SECTION 1H: CLIENT REVIEWS & EXPERIENCE TALES */}
      <ClientReviewsSection
        reviews={homeReviews}
        tripOptions={allTrips.map((t) => ({ id: t.id, name: t.name }))}
        tripadvisorUrl={settings.tripadvisorUrl}
      />

      {/* SECTION 1I: LATEST TRAVEL JOURNAL & GUIDES */}
      <LatestBlogSection posts={journalPosts} />

      {/* SECTION 1J: FREQUENTLY ASKED QUESTIONS */}
      <HomeFaqSection faqs={homeFaqs} settings={settings} />
    </div>
  );
}
