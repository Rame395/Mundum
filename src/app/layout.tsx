import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RouteLoadingIndicator from "@/components/RouteLoadingIndicator";
import ExpeditionLoader from "@/components/ExpeditionLoader";
import FloatingWhatsApp from "@/components/site/FloatingWhatsApp";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getDestinationTaxonomy,
  getNavGuides,
  getNavTrips,
  getSiteSettings,
} from "@/lib/data";
import {
  absoluteUrl,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
} from "@/lib/seo";
import { Suspense } from "react";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  const ogImage = absoluteUrl(settings.defaultOgImage);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.defaultMetaTitle,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.defaultMetaDescription,
    keywords: [
      "Nepal trekking",
      "Nepal Tours",
      "Kailash Mansarovar Yatra",
      "Bhutan Travel",
      "Himalayan expeditions",
      "Everest Base Camp Trek",
      "Manaslu Circuit",
      "Langtang Valley",
      "Mundum Travels",
      "Mundum Travel",
    ],
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: settings.siteName,
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      url: siteUrl,
      images: [{ url: ogImage, width: 1200, height: 630, alt: settings.siteName }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    twitter: {
      card: "summary_large_image",
      title: settings.defaultMetaTitle,
      description: settings.defaultMetaDescription,
      images: [ogImage],
    },
    verification: {
      ...(settings.googleSiteVerification
        ? { google: settings.googleSiteVerification }
        : {}),
      ...(settings.bingSiteVerification
        ? { other: { "msvalidate.01": settings.bingSiteVerification } }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, navTrips, taxonomy, navGuides] = await Promise.all([
    getSiteSettings(),
    getNavTrips(),
    getDestinationTaxonomy(),
    getNavGuides(),
  ]);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${montserrat.variable} scroll-smooth`}
    >
      <body className="bg-white font-sans text-[#1e1915] antialiased selection:bg-[#F47716]/25 min-h-screen flex flex-col">
        <JsonLd data={buildOrganizationJsonLd(settings)} />
        <JsonLd data={buildWebSiteJsonLd(settings)} />
        <Suspense fallback={null}>
          <GoogleAnalytics
            gaMeasurementId={settings.gaMeasurementId}
            gtmContainerId={settings.gtmContainerId}
            facebookPixelId={settings.facebookPixelId}
          />
        </Suspense>
        <Suspense fallback={null}>
          <ExpeditionLoader />
        </Suspense>
        <Suspense fallback={null}>
          <RouteLoadingIndicator />
        </Suspense>
        <Suspense fallback={null}>
          <Header
            navTrips={navTrips}
            taxonomy={taxonomy}
            navGuides={navGuides}
            contactPhone={settings.contactPhone}
            contactEmail={settings.contactEmail}
            officeAddress={settings.officeAddress}
            tripadvisorUrl={settings.tripadvisorUrl}
          />
        </Suspense>
        <main className="w-full flex-1">{children}</main>
        <Suspense fallback={null}>
          <Footer settings={settings} />
        </Suspense>
        <Suspense fallback={null}>
          <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
        </Suspense>
      </body>
    </html>
  );
}
