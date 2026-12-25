import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TaxonomyLandingView } from "@/components/destinations/TaxonomyLandingView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCategoryBySlug,
  getDestinationTaxonomy,
  getPublishedTripsByFilter,
  getSiteSettings,
} from "@/lib/data";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

interface CategorySeoProfile {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  faqs: { question: string; answer: string }[];
  seoContent: string;
}

const CATEGORY_SEO_PROFILES: Record<string, CategorySeoProfile> = {
  trekking: {
    metaTitle:
      "Nepal Trekking Packages (Everest, Annapurna, Manaslu & Bhutan) | Mundum Travels",
    metaDescription:
      "Compare Nepal's best guided trekking packages—Everest Base Camp, Annapurna Base Camp, Annapurna Circuit, Manaslu Circuit, Upper Mustang, Langtang & Druk Path Bhutan—with licensed Sherpa guides.",
    keywords: [
      "Nepal trekking packages",
      "Best treks in Nepal",
      "Everest Base Camp Trek",
      "Annapurna Base Camp Trek",
      "Manaslu Circuit Trek",
      "Upper Mustang Trek",
      "Druk Path Trek Bhutan",
    ],
    eyebrow: "High Himalayan Trails",
    heroTitle: "Nepal & Himalayan Trekking Packages",
    heroSubtitle:
      "Curated multi-day teahouse and camp treks across Everest, Annapurna, Manaslu, Langtang, Upper Mustang, Kailash Kora, and Bhutan with experienced Sherpa guides.",
    faqs: [
      {
        question: "Which Nepal trek is best for first-time Himalayan trekkers?",
        answer:
          "Ghorepani Poon Hill (4 days), Mardi Himal (5 days), Langtang Valley (8 days), and Annapurna Base Camp (10 days) offer sweeping snow-peak views with moderate daily stages.",
      },
      {
        question: "Do Mundum trekking packages include permits and mountain guides?",
        answer:
          "Yes—every multi-day trek includes official national park permits, restricted-area/TIMS documentation where required, a government-licensed English-speaking mountain guide, and porters.",
      },
    ],
    seoContent: `
      <h2>Curated Himalayan Trekking Routes with Local Sherpa Leadership</h2>
      <p>From gentle teahouse trails below Annapurna to 5,416-meter Thorong La, 5,106-meter Larkya La, Everest Base Camp (5,364 m), and Bhutan's Druk Path, every trek operated by Mundum Travels is built around sensible acclimatization, verified village teahouses, and dependable Kathmandu operations.</p>
    `,
  },
  tours: {
    metaTitle:
      "Nepal, Bhutan & Tibet Cultural Tours | Mundum Travels",
    metaDescription:
      "Discover guided cultural heritage tours across Kathmandu Valley, Pokhara, Bhutan (Paro, Thimphu & Tiger's Nest), and Lhasa Tibet—handpicked hotels, private transport, and visa support.",
    keywords: [
      "Nepal tour packages",
      "Kathmandu Pokhara tour",
      "Bhutan cultural tour",
      "Lhasa Tibet cultural tour",
      "Himalayan holiday packages",
    ],
    eyebrow: "Culture, Heritage & Valleys",
    heroTitle: "Nepal, Tibet & Bhutan Cultural Tours",
    heroSubtitle:
      "Comfortable road and air journeys uniting UNESCO heritage cities in Nepal, cliffside dzongs in Bhutan, and Potala Palace monasteries in Tibet.",
    faqs: [
      {
        question: "Can cultural tours be customized for families and senior travellers?",
        answer:
          "Yes—all cultural tours in Nepal, Bhutan, and Lhasa run with private vehicles, leisurely sightseeing pacing, and optional hotel upgrades.",
      },
    ],
    seoContent: `
      <h2>Private Heritage Tours Across Nepal, Bhutan &amp; Tibet</h2>
      <p>Explore Nepal's living Newari courtyards and Pokhara lakeside views, combine Bhutan's Dochula Pass and Tiger's Nest Monastery, or fly directly from Kathmandu into Lhasa with smooth visa and permit handling.</p>
    `,
  },
  "peak-climbing": {
    metaTitle:
      "Nepal 6,000m Peak Climbing (Island Peak & Mera Peak) | Mundum Travels",
    metaDescription:
      "Book NMA-guided 6,000m trekking peak climbs in Nepal—Island Peak (6,189 m), Mera Peak (6,476 m), and Ama Dablam—with IFMGA/NMA Sherpa guides, permits, fixed ropes & high camp included.",
    keywords: [
      "Peak climbing Nepal",
      "Island Peak Climbing 6189m",
      "Mera Peak Climbing 6476m",
      "Nepal 6000m peaks",
      "NMA climbing permit Nepal",
    ],
    eyebrow: "Himalayan Mountaineering",
    heroTitle: "Peak Climbing Expeditions in Nepal",
    heroSubtitle:
      "Guided 6,000-meter NMA trekking peaks and technical alpine summits led by veteran IFMGA/NMA Sherpa climbing guides with full base/high camp support.",
    faqs: [
      {
        question: "Are NMA climbing permits included on Island Peak and Mera Peak?",
        answer:
          "Yes—your NMA climbing royalty permit, compulsory garbage deposit, national park entry, and climbing hardware/high camp setup are all included.",
      },
    ],
    seoContent: `
      <h2>Climb Nepal's Iconic 6,000m+ Summits Safely</h2>
      <p>Whether choosing Island Peak (6,189 m) paired with Everest Base Camp acclimatization or Mera Peak (6,476 m) overlooking five 8,000-meter giants from the Hinku Valley, Mundum Travels equips every expedition with certified climbing Sherpas and pre-climb fixed-line instruction.</p>
    `,
  },
};

export async function generateStaticParams() {
  try {
    const taxonomy = await getDestinationTaxonomy();
    if (taxonomy.categories.length === 0) return [{ slug: "__placeholder__" }];
    return taxonomy.categories.map((c) => ({ slug: c.slug }));
  } catch {
    return [{ slug: "__placeholder__" }];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [category, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getSiteSettings(),
  ]);

  if (!category) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const profile = CATEGORY_SEO_PROFILES[category.slug];
  const title =
    profile?.metaTitle ||
    `${category.name} in Nepal & the Himalayas | ${settings.siteName}`;
  const description =
    profile?.metaDescription ||
    category.blurb?.trim() ||
    `Compare curated ${category.name} packages across Nepal, Tibet, and Bhutan with certified local guides and transparent all-inclusive pricing.`;
  const canonical = absoluteUrl(`/destinations/category/${category.slug}`);
  const ogImage = absoluteUrl(category.heroImage || settings.defaultOgImage);

  return {
    title: { absolute: title },
    description,
    keywords: profile?.keywords || [
      `${category.name} Nepal`,
      `${category.name} Himalayas`,
      "Nepal adventure",
      settings.siteName,
    ],
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, alt: category.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

async function CategoryLandingContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, trips, taxonomy] = await Promise.all([
    getCategoryBySlug(slug),
    getPublishedTripsByFilter({ category: slug }),
    getDestinationTaxonomy(),
  ]);

  if (!category) {
    notFound();
  }

  const siblings = taxonomy.categories.map((cat) => ({
    label: cat.name,
    href: `/destinations/category/${cat.slug}`,
    active: cat.slug === category.slug,
  }));

  const profile = CATEGORY_SEO_PROFILES[category.slug];
  const description =
    profile?.heroSubtitle ||
    category.blurb?.trim() ||
    `Explore curated ${category.name} itineraries across the Himalayas, built for proper acclimatization, local immersion, and reliable field logistics.`;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
          {
            name: category.name,
            path: `/destinations/category/${category.slug}`,
          },
        ])}
      />
      <JsonLd
        data={buildCollectionItemListJsonLd({
          name: profile?.heroTitle || `${category.name} Packages`,
          description,
          path: `/destinations/category/${category.slug}`,
          trips,
        })}
      />
      {profile?.faqs && <JsonLd data={buildFaqJsonLd(profile.faqs)} />}
      <TaxonomyLandingView
        eyebrow={profile?.eyebrow || "Expedition Style"}
        title={profile?.heroTitle || category.name}
        description={description}
        heroImage={category.heroImage}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Destinations", href: "/destinations" },
          { label: category.name },
        ]}
        trips={trips}
        siblingTitle="Browse Expedition Categories"
        siblings={siblings}
        seoContent={profile?.seoContent}
      />
    </>
  );
}

export default function CategoryLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9FAF9] flex items-center justify-center font-mono text-sm text-[#138443]">
          Loading Category Packages…
        </div>
      }
    >
      <CategoryLandingContent params={params} />
    </Suspense>
  );
}
