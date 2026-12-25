import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TaxonomyLandingView } from "@/components/destinations/TaxonomyLandingView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCountryBySlug,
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

interface CountrySeoProfile {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  faqs: { question: string; answer: string }[];
  seoContent: string;
}

const COUNTRY_SEO_PROFILES: Record<string, CountrySeoProfile> = {
  nepal: {
    metaTitle:
      "Nepal Trekking, Tours & Peak Climbing Packages | Mundum Travels",
    metaDescription:
      "Explore top Nepal trekking and adventure packages with Kathmandu experts: Everest Base Camp, Annapurna Base Camp, Annapurna Circuit, Manaslu Circuit, Upper Mustang, Island Peak & Nepal tours.",
    keywords: [
      "Nepal trekking packages",
      "Everest Base Camp Trek",
      "Annapurna Base Camp Trek",
      "Manaslu Circuit Trek",
      "Nepal cultural tours",
      "Peak climbing Nepal",
      "Mundum Travels Nepal",
    ],
    eyebrow: "Nepal Trekking & Adventure Hub",
    heroTitle: "Nepal Trekking, Peak Climbing & Tours",
    heroSubtitle:
      "From iconic Everest Base Camp, Annapurna, Manaslu, and Langtang teahouse trails to 6,000 m summits, Chitwan jungle safaris, and UNESCO heritage tours.",
    faqs: [
      {
        question: "What are the most popular trekking routes in Nepal?",
        answer:
          "Nepal's top treks include Everest Base Camp (14 days), Annapurna Base Camp (10 days), Annapurna Circuit (14 days), Manaslu Circuit (15 days), Langtang Valley, Mardi Himal, and Upper Mustang.",
      },
      {
        question: "When is the best season to trek in Nepal?",
        answer:
          "Spring (March–May) and Autumn (late September–November) offer the clearest Himalayan visibility, stable trails, and comfortable teahouse temperatures; Winter and Monsoon suit lower valleys and rain-shadow Upper Mustang.",
      },
    ],
    seoContent: `
      <h2>Why Trek &amp; Travel in Nepal with Mundum Travels?</h2>
      <p>Based in Gairidhara, Kathmandu, Mundum Travels organizes government-licensed teahouse treks, 6,000-meter NMA peak climbs, luxury helicopter returns, and cultural valley tours directly with veteran Sherpa and Himalayan mountain leaders.</p>
      <h3>Flagship Regions Across Nepal</h3>
      <ul>
        <li><strong>Everest &amp; Khumbu Region:</strong> Everest Base Camp Trek, EBC with Helicopter Return, Gokyo Lakes, Everest Three High Passes, Island Peak (6,189 m), and Mera Peak (6,476 m).</li>
        <li><strong>Annapurna &amp; Mustang:</strong> Annapurna Base Camp, Annapurna Circuit via Thorong La (5,416 m), Mardi Himal, Ghorepani Poon Hill, Tilicho Lake, and restricted Upper Mustang.</li>
        <li><strong>Manaslu &amp; Langtang:</strong> Manaslu Circuit via Larkya La (5,106 m), Tsum Valley monastery trail, and quick-access Langtang Valley north of Kathmandu.</li>
      </ul>
      <p>All Nepal packages include official national park permits, TIMS/local rural municipality fees, domestic Lukla/Pokhara/Jomsom air logistics, pulse-oximeter altitude checks, and transparent small-group pricing.</p>
    `,
  },
  tibet: {
    metaTitle:
      "Kailash Mansarovar Yatra & Tibet Tours from Kathmandu | Mundum Travels",
    metaDescription:
      "Book Kailash Mansarovar Yatra 2026/2027 overland from Kathmandu plus Lhasa Potala Palace & Tibet Everest Base Camp tours. China Group Visa, Tibet Travel Permits, pure veg Satvik meals & Sherpa crew included.",
    keywords: [
      "Kailash Mansarovar Yatra",
      "Kailash Yatra from Kathmandu",
      "Mount Kailash Kora 2026",
      "Lake Mansarovar Tour",
      "Lhasa Cultural Tour from Kathmandu",
      "Tibet Travel Permit China Group Visa",
      "Mundum Travels Tibet",
    ],
    eyebrow: "Sacred Kailash & Tibet Operations",
    heroTitle: "Kailash Mansarovar Yatra & Tibet Tours",
    heroSubtitle:
      "Overland pilgrimage journeys from Kathmandu via Kerung to Lake Mansarovar & Mount Kailash Kora (5,630 m), plus Lhasa Potala Palace flights—complete with China Group Visa & Tibet Permits.",
    faqs: [
      {
        question:
          "How are China Group Visa and Tibet Travel Permits handled from Kathmandu?",
        answer:
          "Mundum Travels obtains your Tibet Travel Permit, Alien's Travel Permit, and China Group Visa through the Chinese Embassy in Kathmandu—guests typically arrive 3–4 working days before departure.",
      },
      {
        question:
          "What are the best months for Kailash Mansarovar Yatra?",
        answer:
          "May through September offers open high passes across Dolma La (5,630 m), clear Lake Mansarovar mornings, and auspicious Full Moon & Saga Dawa departure windows.",
      },
    ],
    seoContent: `
      <h2>Kailash Mansarovar Yatra &amp; Tibet Specialist in Kathmandu</h2>
      <p>Mundum Travels operates fixed full-moon overland Kailash Mansarovar Yatra departures and private Lhasa cultural journeys directly from Kathmandu. Crossing overland via Syabrubesi and the Kerung border ensures gentle altitude gain onto the Ngari plateau while protecting against mountain flight cancellations.</p>
      <h3>Complete Permit, Visa &amp; Pure-Veg Yatra Logistics</h3>
      <ul>
        <li><strong>China Group Visa &amp; Tibet Permits:</strong> Arranged end-to-end by our Kathmandu visa desk prior to border departure.</li>
        <li><strong>Pure Vegetarian Satvik Meals:</strong> Travelling Nepali kitchen crew prepares hot, hygienic vegetarian meals and warm drinking water daily along the route.</li>
        <li><strong>Dolma La Kora &amp; Medical Backup:</strong> Guided 3-day Mount Kailash Parikrama via Dirapuk and Zutulphuk with portable oxygen cylinders, pulse oximeters, and Darchen support.</li>
      </ul>
    `,
  },
  bhutan: {
    metaTitle:
      "Bhutan Tours & Druk Path Trekking Packages (Visa & SDF Included) | Mundum Travels",
    metaDescription:
      "Explore curated Bhutan packages from Kathmandu including Druk Path Trek (8 days) and Bhutan Highlights Tour (6 days) covering Paro, Thimphu, Punakha & Tiger's Nest with Bhutan Visa and $100/night SDF included.",
    keywords: [
      "Bhutan trekking packages",
      "Druk Path Trek Bhutan",
      "Bhutan Highlights Tour",
      "Bhutan tour from Kathmandu",
      "Bhutan Sustainable Development Fee included",
      "Tiger's Nest Monastery hike",
      "Bhutan visa from Nepal",
    ],
    eyebrow: "Kingdom of the Thunder Dragon",
    heroTitle: "Bhutan Trekking & Cultural Tours",
    heroSubtitle:
      "Guided journeys across Paro Taktsang (Tiger's Nest), Thimphu, Dochula Pass, Punakha Dzong, and the high-altitude Druk Path Trek—with Bhutan Visa and Sustainable Development Fee ($100/night) included.",
    faqs: [
      {
        question:
          "Are Bhutan Visa and Sustainable Development Fee (SDF) included?",
        answer:
          "Yes—both your Bhutan Tourist Visa fee ($40) and mandatory Bhutan Sustainable Development Fee ($100 USD/night for international guests) are included cleanly in every Mundum Bhutan package.",
      },
      {
        question: "How long is the flight from Kathmandu to Paro, Bhutan?",
        answer:
          "Direct Drukair and Bhutan Airlines flights connect Kathmandu (KTM) with Paro (PBH) in roughly 1 hour with close-up left-side views of Mount Everest and Kangchenjunga.",
      },
    ],
    seoContent: `
      <h2>Seamless Bhutan Holidays &amp; Treks Managed from Kathmandu</h2>
      <p>Whether you choose our scenic 6-day <strong>Bhutan Highlights Tour</strong> (Paro, Thimphu, Punakha, and Tiger's Nest) or the 8-day high-altitude <strong>Druk Path Trek</strong> across glacial lakes and ridgelines, Mundum Travels takes care of your Bhutan e-Visa, $100/night Sustainable Development Fee (SDF), certified 3-star heritage hotels or camp teams, and Kathmandu–Paro flight coordination.</p>
      <h3>Highlights Across Western Bhutan</h3>
      <ul>
        <li><strong>Paro Taktsang (Tiger's Nest):</strong> Iconic cliffside monastery hike 900 meters above the Paro Valley floor.</li>
        <li><strong>Dochula Pass &amp; Punakha Dzong:</strong> 108 chortens overlooking eastern Himalayan snow peaks and Bhutan's grandest riverside fortress.</li>
        <li><strong>Druk Path Alpine Ridge:</strong> Yak pastures, sacred Jimilang Tsho trout lake, and Gangkar Puensum panoramas.</li>
      </ul>
    `,
  },
};

export async function generateStaticParams() {
  try {
    const taxonomy = await getDestinationTaxonomy();
    if (taxonomy.countries.length === 0) return [{ slug: "__placeholder__" }];
    return taxonomy.countries.map((c) => ({ slug: c.slug }));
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
  const [country, settings] = await Promise.all([
    getCountryBySlug(slug),
    getSiteSettings(),
  ]);

  if (!country) {
    return {
      title: "Destination Not Found",
      robots: { index: false, follow: false },
    };
  }

  const profile = COUNTRY_SEO_PROFILES[country.slug];
  const title =
    profile?.metaTitle ||
    `${country.name} Trekking & Adventure Tours | ${settings.siteName}`;
  const description =
    profile?.metaDescription ||
    country.blurb?.trim() ||
    `Explore guided Himalayan trekking routes, cultural tours, and mountain expeditions across ${country.name} with licensed local guides.`;
  const canonical = absoluteUrl(`/destinations/country/${country.slug}`);
  const ogImage = absoluteUrl(country.heroImage || settings.defaultOgImage);

  return {
    title: { absolute: title },
    description,
    keywords: profile?.keywords || [
      `${country.name} trekking`,
      `${country.name} tours`,
      `${country.name} expeditions`,
      settings.siteName,
    ],
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, alt: country.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

async function CountryLandingContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [country, trips, taxonomy] = await Promise.all([
    getCountryBySlug(slug),
    getPublishedTripsByFilter({ country: slug }),
    getDestinationTaxonomy(),
  ]);

  if (!country) {
    notFound();
  }

  const countryRegions = taxonomy.regions.filter(
    (r) => r.countrySlug === country.slug
  );
  const siblings =
    countryRegions.length > 0
      ? countryRegions.map((r) => ({
          label: r.name,
          href: `/destinations/region/${r.slug}`,
        }))
      : taxonomy.countries.map((c) => ({
          label: c.name,
          href: `/destinations/country/${c.slug}`,
          active: c.slug === country.slug,
        }));

  const profile = COUNTRY_SEO_PROFILES[country.slug];
  const description =
    profile?.heroSubtitle ||
    country.blurb?.trim() ||
    `Guided trekking routes, alpine passes, and cultural journeys across ${country.name}, curated by our Kathmandu operations team.`;

  const faqItems = profile?.faqs || [
    {
      question: `What are the best trekking and tour options in ${country.name}?`,
      answer:
        trips.length > 0
          ? `We currently offer ${trips.length} curated ${country.name} routes including ${trips
              .slice(0, 4)
              .map((t) => `${t.name} (${t.days} days)`)
              .join(", ")}.`
          : description,
    },
    {
      question: `How do I book a ${country.name} trek or tour with Mundum Travels?`,
      answer: `You can book any ${country.name} departure directly with our Kathmandu operations team using a 20% advance deposit, with lifetime trip credit flexibility and the remaining 80% payable on arrival.`,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Destinations", path: "/destinations" },
          { name: country.name, path: `/destinations/country/${country.slug}` },
        ])}
      />
      <JsonLd
        data={buildCollectionItemListJsonLd({
          name: profile?.heroTitle || `${country.name} Trekking & Adventure Routes`,
          description,
          path: `/destinations/country/${country.slug}`,
          trips,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqItems)} />
      <TaxonomyLandingView
        eyebrow={profile?.eyebrow || "Himalayan Country Guide"}
        title={profile?.heroTitle || `${country.name} Expeditions & Treks`}
        description={description}
        heroImage={country.heroImage}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Destinations", href: "/destinations" },
          { label: country.name },
        ]}
        trips={trips}
        siblingTitle={
          countryRegions.length > 0
            ? `Explore Regions in ${country.name}`
            : "Other Destination Countries"
        }
        siblings={siblings}
        seoContent={profile?.seoContent}
      />
    </>
  );
}

export default function CountryLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F9F6] flex items-center justify-center font-heading font-semibold text-sm text-[#138443]">
          Loading Country Expeditions…
        </div>
      }
    >
      <CountryLandingContent params={params} />
    </Suspense>
  );
}
