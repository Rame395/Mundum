"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Nav from "@/components/site/Nav";
import type {
  DestinationTaxonomyDTO,
  NavGuideDTO,
  NavTripDTO,
} from "@/lib/types";

export default function Header({
  navTrips,
  taxonomy,
  navGuides,
  contactPhone,
  contactEmail,
  officeAddress,
  tripadvisorUrl,
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  navGuides?: NavGuideDTO[];
  contactPhone?: string;
  contactEmail?: string;
  officeAddress?: string;
  tripadvisorUrl?: string | null;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  // Pages that already have a full-bleed dark hero canvas starting below the utility bar
  const isHeroPage =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/our-team" ||
    pathname === "/gallery" ||
    pathname === "/our-vision" ||
    pathname === "/legal-documents" ||
    pathname === "/why-mundum-travels" ||
    pathname === "/responsible-travel" ||
    pathname === "/terms-and-conditions" ||
    pathname === "/payment-procedure" ||
    pathname === "/privacy-policy" ||
    pathname.startsWith("/destinations") ||
    pathname.startsWith("/route");

  return (
    <>
      <Suspense fallback={null}>
        <Nav
          navTrips={navTrips}
          taxonomy={taxonomy}
          navGuides={navGuides}
          contactPhone={contactPhone}
          contactEmail={contactEmail}
          officeAddress={officeAddress}
          tripadvisorUrl={tripadvisorUrl}
        />
      </Suspense>
      {/* Spacer for fixed white navbar + desktop utility bar */}
      {pathname === "/" || !isHeroPage ? (
        <div
          className="h-[74px] lg:h-[114px] w-full shrink-0"
          aria-hidden="true"
        />
      ) : (
        <div
          className="hidden lg:block h-[38px] w-full shrink-0"
          aria-hidden="true"
        />
      )}
    </>
  );
}
