"use client";

import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  ChevronDown,
  Compass,
  Globe,
  Mail,
  MapPin,
  Menu,
  Mountain,
  Phone,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SafeImage } from "@/components/site/SafeImage";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SearchModal } from "@/components/site/SearchModal";
import {
  GoogleTranslateEngine,
  LanguageSwitcher,
} from "@/components/site/LanguageSwitcher";
import { CATEGORIES, REGIONS } from "@/data/trips";
import { formatPriceUsd } from "@/lib/booking";
import type {
  DestinationRegionDTO,
  DestinationTaxonomyDTO,
  NavGuideDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

type ActiveDesktopMenu =
  | "nepal-trekking"
  | "nepal-tour"
  | "kailash"
  | "bhutan"
  | "guides"
  | null;

type MobileSection =
  | "nepal-trekking"
  | "nepal-tour"
  | "kailash"
  | "bhutan"
  | "guides"
  | null;

const PRIORITY_TREK_ORDER: readonly string[] = [
  "everest-base-camp-trek",
  "annapurna-base-camp-trek",
  "annapurna-circuit-trek",
  "manaslu-circuit-trek",
  "upper-mustang-trek",
  "mardi-himal-trek",
  "ghorepani-poon-hill-trek",
  "langtang-valley-trek",
  "gokyo-valley-trek",
  "everest-three-high-passes-trek",
  "everest-base-camp-via-gokyo-trek",
  "tilicho-lake-trek",
  "tsum-valley-trek",
  "kanchenjunga-base-camp-trek",
  "everest-view-trek",
];

const PRIORITY_TREK_INDEX = new Map(
  PRIORITY_TREK_ORDER.map((slug, idx) => [slug, idx])
);

const FALLBACK_CATEGORIES: TripCategoryDTO[] = CATEGORIES.map((c, i) => ({
  id: c.id,
  slug: c.id,
  name: c.label,
  blurb: c.blurb,
  heroImage: c.image,
  groupByRegion: c.id === "trekking",
  sortOrder: i + 1,
  isActive: true,
}));

const FALLBACK_REGIONS: DestinationRegionDTO[] = REGIONS.map((r, i) => ({
  id: r.id,
  slug: r.id,
  name: r.label,
  countryId: "nepal",
  countrySlug: "nepal",
  blurb: "",
  heroImage: r.image,
  sortOrder: i + 1,
  isActive: true,
}));

const NEPAL_TOUR_CATEGORY_SLUGS = [
  "tours",
  "day-tours",
  "wildlife-safari",
  "helicopter-tours",
] as const;

export function MundumMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M1 23 L14 6 L20 13 L27 3 L39 23"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 7.5 L27 3 L30 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        opacity="0.75"
      />
    </svg>
  );
}
export const KharkaMark = MundumMark;

function TripAdvisorOwl({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle cx="8.2" cy="13.2" r="3.4" fill="#FFFFFF" stroke="#072413" strokeWidth="1.5" />
      <circle cx="15.8" cy="13.2" r="3.4" fill="#FFFFFF" stroke="#072413" strokeWidth="1.5" />
      <circle cx="8.2" cy="13.2" r="1.2" fill="#072413" />
      <circle cx="15.8" cy="13.2" r="1.2" fill="#072413" />
      <path d="M12 14.3L10.6 17h2.8L12 14.3z" fill="#072413" />
      <path
        d="M5.5 8.5c2-1.4 4.2-2 6.5-2s4.5.6 6.5 2"
        stroke="#072413"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Nav({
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
  const phone = contactPhone?.trim() || "+977 9851137860";
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const email = contactEmail?.trim() || "info@ommundumtreks.com";
  const address =
    officeAddress?.trim() || "Nil Saraswoti Marg, Gairidhara, Kathmandu, Nepal";
  const taUrl = tripadvisorUrl?.trim() || null;

  const categories =
    taxonomy && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;
  const regions = taxonomy ? taxonomy.regions : FALLBACK_REGIONS;

  const nepalRegions = useMemo(
    () => regions.filter((r) => r.countrySlug === "nepal"),
    [regions]
  );

  const tripsSource = useMemo<NavTripDTO[]>(() => {
    if (navTrips && navTrips.length > 0) return navTrips;
    return [];
  }, [navTrips]);

  const nepalTreks = useMemo(() => {
    const filtered = tripsSource.filter(
      (t) =>
        t.country === "nepal" &&
        (t.categories.includes("trekking") ||
          t.categories.includes("peak-climbing") ||
          t.categories.includes("short-trek"))
    );
    return [...filtered].sort((a, b) => {
      const rankA = PRIORITY_TREK_INDEX.get(a.slug);
      const rankB = PRIORITY_TREK_INDEX.get(b.slug);
      if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [tripsSource]);

  const nepalTourCategories = useMemo(
    () =>
      categories.filter((c) =>
        (NEPAL_TOUR_CATEGORY_SLUGS as readonly string[]).includes(c.slug)
      ),
    [categories]
  );

  const nepalTours = useMemo(
    () =>
      tripsSource.filter(
        (t) =>
          t.country === "nepal" &&
          t.categories.some((c) =>
            (NEPAL_TOUR_CATEGORY_SLUGS as readonly string[]).includes(c)
          )
      ),
    [tripsSource]
  );

  const kailashTibetTrips = useMemo(() => {
    const list = tripsSource.filter(
      (t) => t.country === "tibet" || /kailash|mansarovar/i.test(t.name)
    );
    return [...list].sort((a, b) => {
      const aIsKailash = /kailash|mansarovar/i.test(a.name) ? 0 : 1;
      const bIsKailash = /kailash|mansarovar/i.test(b.name) ? 0 : 1;
      return aIsKailash - bIsKailash || a.name.localeCompare(b.name);
    });
  }, [tripsSource]);

  const bhutanTrips = useMemo(
    () => tripsSource.filter((t) => t.country === "bhutan"),
    [tripsSource]
  );

  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveDesktopMenu>(null);
  const [selectedTrekRegion, setSelectedTrekRegion] =
    useState<string>("popular");
  const [mobileSection, setMobileSection] =
    useState<MobileSection>("nepal-trekking");
  const [mobileRegionSlug, setMobileRegionSlug] = useState<string | null>(
    "everest"
  );
  const [scrolled, setScrolled] = useState(false);
  const [hideForTripSubnav, setHideForTripSubnav] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const maxScrollRef = useRef(0);
  const tripSentinelTopRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const forceShowMainNavRef = useRef(false);
  const closeTimer = useRef<number | null>(null);

  const pathname = usePathname();
  const isTripDetailPage =
    pathname.startsWith("/destinations/") &&
    !pathname.startsWith("/destinations/country/") &&
    !pathname.startsWith("/destinations/category/") &&
    !pathname.startsWith("/destinations/region/");
  const isHiddenForSubnav =
    isTripDetailPage && hideForTripSubnav && activeMenu === null && !open;

  const openMenu = (menu: ActiveDesktopMenu) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(menu);
  };

  const scheduleCloseMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveMenu(null), 180);
  };

  const closeAllMenus = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(null);
    setOpen(false);
  };

  useEffect(() => {
    let raf = 0;

    const measureMaxScroll = () => {
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (isTripDetailPage) {
        const sentinel = document.getElementById("trip-subnav-sentinel");
        tripSentinelTopRef.current = sentinel
          ? sentinel.getBoundingClientRect().top + window.scrollY
          : null;
      } else {
        tripSentinelTopRef.current = null;
      }
    };

    const updateBar = () => {
      const y = window.scrollY;
      const next = y > 24;
      setScrolled((prev) => (prev === next ? prev : next));

      if (isTripDetailPage) {
        const sentinelTop = tripSentinelTopRef.current;
        const pastSentinel =
          sentinelTop !== null ? sentinelTop - y <= 76 : y > 420;
        const delta = y - lastScrollYRef.current;
        lastScrollYRef.current = y;

        if (!pastSentinel) {
          forceShowMainNavRef.current = false;
          setHideForTripSubnav(false);
        } else if (delta < -10) {
          forceShowMainNavRef.current = true;
          setHideForTripSubnav(false);
        } else if (delta > 8) {
          forceShowMainNavRef.current = false;
          setHideForTripSubnav(true);
        } else {
          setHideForTripSubnav(!forceShowMainNavRef.current);
        }
      } else {
        forceShowMainNavRef.current = false;
        setHideForTripSubnav(false);
      }

      const max = maxScrollRef.current;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onRevealMainNav = () => {
      forceShowMainNavRef.current = true;
      setHideForTripSubnav(false);
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        updateBar();
      });
    };

    const onResize = () => {
      measureMaxScroll();
      updateBar();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setOpen(false);
        setSearchOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActiveMenu(null);
        setOpen(false);
        setSearchOpen((prev) => !prev);
      }
    };

    const onOpenSearch = () => {
      setActiveMenu(null);
      setOpen(false);
      setSearchOpen(true);
    };

    lastScrollYRef.current = window.scrollY;
    measureMaxScroll();
    updateBar();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureMaxScroll();
            updateBar();
          })
        : null;
    ro?.observe(document.body);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mt-reveal-main-nav", onRevealMainNav);
    window.addEventListener("mt-open-search", onOpenSearch);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mt-reveal-main-nav", onRevealMainNav);
      window.removeEventListener("mt-open-search", onOpenSearch);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isTripDetailPage, pathname]);

  useEffect(() => {
    const syncOffsets = () => {
      const navHeight = headerRef.current?.offsetHeight || 78;
      const topOffset = isTripDetailPage && !isHiddenForSubnav ? navHeight : 0;
      document.documentElement.style.setProperty(
        "--mt-subnav-top",
        `${topOffset}px`
      );
      window.dispatchEvent(
        new CustomEvent("mt-trip-nav-state", {
          detail: {
            mainNavHidden: isHiddenForSubnav,
            navHeight: topOffset,
          },
        })
      );
    };

    syncOffsets();
    window.addEventListener("resize", syncOffsets, { passive: true });
    return () => {
      window.removeEventListener("resize", syncOffsets);
      document.documentElement.style.setProperty("--mt-subnav-top", "0px");
    };
  }, [isTripDetailPage, isHiddenForSubnav, scrolled]);

  const activeRegion =
    selectedTrekRegion === "popular"
      ? null
      : nepalRegions.find((r) => r.slug === selectedTrekRegion) ?? null;

  const displayedTreks = useMemo(() => {
    if (!activeRegion) {
      return nepalTreks.slice(0, 14);
    }
    return nepalTreks.filter((t) => t.region === activeRegion.slug);
  }, [activeRegion, nepalTreks]);

  const isTrekkingActive =
    pathname === "/treks" ||
    pathname === "/destinations/category/trekking" ||
    pathname === "/destinations/category/peak-climbing" ||
    pathname === "/destinations/category/short-trek" ||
    pathname.startsWith("/destinations/region/");
  const isToursActive =
    pathname === "/destinations/category/tours" ||
    pathname === "/destinations/category/day-tours" ||
    pathname === "/destinations/category/wildlife-safari" ||
    pathname === "/destinations/category/helicopter-tours";
  const isKailashActive =
    pathname === "/destinations/country/tibet" ||
    pathname.includes("kailash");
  const isBhutanActive =
    pathname === "/destinations/country/bhutan" ||
    pathname.includes("bhutan") ||
    pathname.includes("druk-path");
  const isGuidesActive =
    pathname.startsWith("/guides") ||
    pathname.startsWith("/journal") ||
    pathname === "/booking-policy";

  const primaryKailashTrip = kailashTibetTrips[0] ?? null;
  const companionTibetTrips = kailashTibetTrips.slice(1);

  const navLinkClass = (isOpen: boolean, isRouteActive = false) => {
    const active = isOpen || isRouteActive;
    return `relative inline-flex items-center gap-1 py-2 text-[13px] xl:text-[14px] whitespace-nowrap transition-colors duration-150 cursor-pointer after:content-[''] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#F47716] after:origin-left after:transition-transform after:duration-200 ${
      active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
    } ${
      active
        ? "text-[#C94E12] font-semibold"
        : "text-[#1e1915] font-semibold hover:text-[#C94E12]"
    }`;
  };

  const navChevronClass = (isOpen: boolean) =>
    `w-3.5 h-3.5 transition-transform duration-200 ${
      isOpen ? "rotate-180 text-[#F47716]" : "text-[#6b6258]"
    }`;

  return (
    <header
      ref={headerRef}
      aria-hidden={isHiddenForSubnav}
      className={`fixed inset-x-0 top-0 z-50 w-full bg-white border-b border-[#DCE9E1] transition-[transform,opacity,box-shadow] duration-300 ${
        scrolled || activeMenu !== null || open
          ? "shadow-[0_6px_24px_-16px_rgba(7,36,19,0.14)]"
          : ""
      } ${
        isHiddenForSubnav
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
      onMouseLeave={scheduleCloseMenu}
    >
      <GoogleTranslateEngine />

      {/* Top Utility Bar (Desktop, collapses smoothly on scroll) */}
      <div
        className={`hidden lg:block bg-[#138443] text-white transition-[max-height,opacity] duration-200 ${
          scrolled
            ? "max-h-0 opacity-0 overflow-hidden pointer-events-none"
            : "max-h-[38px] opacity-100 overflow-visible"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-12 h-[38px] flex items-center justify-between gap-4 text-[12px]">
          <div className="flex items-center gap-6 min-w-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Phone className="h-3.5 w-3.5 text-[#FFE0B5] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#FFE0B5]">
                24/7 Emergency Support:
              </span>
              <a
                href={telHref}
                className="font-medium text-white hover:text-[#FFE0B5] transition-colors whitespace-nowrap"
              >
                {phone}
              </a>
            </span>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Mail className="h-3.5 w-3.5 text-[#FFE0B5] shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${email}`}
                className="text-white/95 hover:text-white transition-colors whitespace-nowrap"
              >
                {email}
              </a>
            </span>

            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="h-3.5 w-3.5 text-[#FFE0B5] shrink-0" aria-hidden="true" />
              <span className="text-white/90 truncate">{address}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {taUrl ? (
              <a
                href={taUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#FFF6EE] px-3 py-1 text-[11.5px] font-bold text-[#0D5C2E] shadow-xs transition-colors"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#34E0A1]">
                  <TripAdvisorOwl className="h-3 w-3 shrink-0" />
                </span>
                <span>Tripadvisor</span>
              </a>
            ) : (
              <Link
                href="/#client-reviews"
                className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#FFF6EE] px-3 py-1 text-[11.5px] font-bold text-[#0D5C2E] shadow-xs transition-colors"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#34E0A1]">
                  <TripAdvisorOwl className="h-3 w-3 shrink-0" />
                </span>
                <span>Tripadvisor</span>
              </Link>
            )}

            <LanguageSwitcher
              variant="topbar"
              forceClose={scrolled || activeMenu !== null}
            />
          </div>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#F47716] transition-opacity duration-150"
          style={{
            transform: "scaleX(0)",
            opacity: scrolled && activeMenu === null && !open ? 1 : 0,
          }}
        />
      </div>

      <div className="max-w-[1440px] mx-auto relative">
        <nav
          aria-label="Main navigation"
          className="w-full px-5 sm:px-8 lg:px-12 h-[74px] lg:h-[76px] grid grid-cols-[auto_1fr_auto] items-center gap-4"
        >
          {/* Left Zone: Exact Official Mundum Travels Logo directly on pure white */}
          <Link
            href="/"
            onClick={closeAllMenus}
            onMouseEnter={scheduleCloseMenu}
            className="group inline-flex items-center shrink-0 cursor-pointer"
            aria-label="Mundum Travels Home"
          >
            <Image
              src="/images/mundum_logo_official.png"
              alt="Mundum Travels — मुन्दुम ट्राभल्स"
              width={240}
              height={132}
              priority
              className="h-[52px] sm:h-[58px] w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Center Zone: Client's 4 Core Pillars + Travel Guide (Desktop) */}
          <div className="hidden lg:flex justify-self-center items-center">
            <div className="flex items-center gap-4 xl:gap-6">
              {/* 1. Nepal Trekking */}
              <button
                type="button"
                onMouseEnter={() => openMenu("nepal-trekking")}
                onFocus={() => openMenu("nepal-trekking")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "nepal-trekking" ? null : "nepal-trekking"
                  )
                }
                aria-expanded={activeMenu === "nepal-trekking"}
                className={navLinkClass(
                  activeMenu === "nepal-trekking",
                  isTrekkingActive
                )}
              >
                <span>Nepal Trekking</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "nepal-trekking")}
                />
              </button>

              {/* 2. Nepal Tour */}
              <button
                type="button"
                onMouseEnter={() => openMenu("nepal-tour")}
                onFocus={() => openMenu("nepal-tour")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "nepal-tour" ? null : "nepal-tour"
                  )
                }
                aria-expanded={activeMenu === "nepal-tour"}
                className={navLinkClass(
                  activeMenu === "nepal-tour",
                  isToursActive
                )}
              >
                <span>Nepal Tour</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "nepal-tour")}
                />
              </button>

              {/* 3. Kailash Mansarovar Yatra */}
              <button
                type="button"
                onMouseEnter={() => openMenu("kailash")}
                onFocus={() => openMenu("kailash")}
                onClick={() =>
                  setActiveMenu((m) => (m === "kailash" ? null : "kailash"))
                }
                aria-expanded={activeMenu === "kailash"}
                className={navLinkClass(
                  activeMenu === "kailash",
                  isKailashActive
                )}
              >
                <span>Kailash Mansarovar Yatra</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "kailash")}
                />
              </button>

              {/* 4. Bhutan */}
              <button
                type="button"
                onMouseEnter={() => openMenu("bhutan")}
                onFocus={() => openMenu("bhutan")}
                onClick={() =>
                  setActiveMenu((m) => (m === "bhutan" ? null : "bhutan"))
                }
                aria-expanded={activeMenu === "bhutan"}
                className={navLinkClass(
                  activeMenu === "bhutan",
                  isBhutanActive
                )}
              >
                <span>Bhutan</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "bhutan")}
                />
              </button>

              {/* 5. Travel Guide */}
              <button
                type="button"
                onMouseEnter={() => openMenu("guides")}
                onFocus={() => openMenu("guides")}
                onClick={() =>
                  setActiveMenu((m) => (m === "guides" ? null : "guides"))
                }
                aria-expanded={activeMenu === "guides"}
                className={navLinkClass(
                  activeMenu === "guides",
                  isGuidesActive
                )}
              >
                <span>Travel Guide</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "guides")}
                />
              </button>
            </div>
          </div>

          {/* Right Zone: Search Icon + Customize Trip CTA (Desktop) + Mobile Controls */}
          <div className="justify-self-end flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                closeAllMenus();
                setSearchOpen(true);
              }}
              onMouseEnter={scheduleCloseMenu}
              aria-label="Search treks, peaks, or regions (Ctrl+K)"
              title="Search treks (Ctrl+K)"
              className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE9E1] bg-white hover:bg-[#FFF6EE] hover:border-[#F47716] text-[#1e1915] hover:text-[#C94E12] transition-all cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0 stroke-[2]" />
            </button>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className="hidden lg:inline-flex items-center gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_18px_rgba(244,119,22,0.28)] transition-all whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Customize Trip</span>
            </Link>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  setSearchOpen(true);
                }}
                aria-label="Search treks and regions"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE9E1] bg-[#F8FBF9] text-[#1e1915] hover:border-[#F47716] hover:text-[#C94E12] transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F47716] text-white hover:bg-[#C94E12] transition-colors cursor-pointer"
              >
                {open ? (
                  <X className="h-4.5 w-4.5 stroke-[2]" />
                ) : (
                  <Menu className="h-4.5 w-4.5 stroke-[2]" />
                )}
              </button>
            </div>
          </div>
        </nav>

        {/* FLOATING MEGA-MENUS (Desktop) */}
        {activeMenu && activeMenu !== "guides" && (
          <div
            onMouseEnter={() => openMenu(activeMenu)}
            onMouseLeave={scheduleCloseMenu}
            className="hidden lg:block absolute inset-x-0 top-full z-50 px-8"
          >
            {/* 1. NEPAL TREKKING — Horizontal Visual Region Tabs + 3x2 Photo Route Grid */}
            {activeMenu === "nepal-trekking" && (
              <div className="mt-2.5 mx-auto max-w-[1080px] rounded-[20px] border border-[#DCE9E1] border-t-[3px] border-t-[#F47716] bg-[#F8FBF9] shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                {/* Top Horizontal Visual Region Tab Bar */}
                <div className="border-b border-[#DCE9E1] bg-[#F4F9F6] px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedTrekRegion("popular")}
                      onClick={() => setSelectedTrekRegion("popular")}
                      className={`inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                        selectedTrekRegion === "popular"
                          ? "bg-[#F47716] text-white shadow-sm"
                          : "bg-white text-[#1e1915] border border-[#DCE9E1] hover:border-[#F47716]"
                      }`}
                    >
                      <span className="relative h-6 w-6 rounded-full overflow-hidden shrink-0 bg-[#1e1915]">
                        <SafeImage
                          src="/images/trips/everest.jpg"
                          alt="Popular Treks"
                          fill
                          sizes="24px"
                          className="object-cover"
                        />
                      </span>
                      <span>Popular</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          selectedTrekRegion === "popular"
                            ? "bg-white/25 text-white"
                            : "bg-[#F4F9F6] text-[#4a423a]"
                        }`}
                      >
                        {Math.min(nepalTreks.length, 14)}
                      </span>
                    </button>

                    {nepalRegions.map((reg) => {
                      const isSel = selectedTrekRegion === reg.slug;
                      const count = nepalTreks.filter(
                        (t) => t.region === reg.slug
                      ).length;
                      return (
                        <button
                          key={reg.slug}
                          type="button"
                          onMouseEnter={() => setSelectedTrekRegion(reg.slug)}
                          onClick={() => setSelectedTrekRegion(reg.slug)}
                          className={`inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                            isSel
                              ? "bg-[#F47716] text-white shadow-sm"
                              : "bg-white text-[#1e1915] border border-[#DCE9E1] hover:border-[#F47716]"
                          }`}
                        >
                          <span className="relative h-6 w-6 rounded-full overflow-hidden shrink-0 bg-[#1e1915]">
                            <SafeImage
                              src={reg.heroImage || "/images/trips/everest.jpg"}
                              alt={reg.name}
                              fill
                              sizes="24px"
                              className="object-cover"
                            />
                          </span>
                          <span>{reg.name}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                              isSel
                                ? "bg-white/25 text-white"
                                : "bg-[#F4F9F6] text-[#4a423a]"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    href={
                      activeRegion
                        ? `/destinations/region/${activeRegion.slug}`
                        : "/destinations/category/trekking"
                    }
                    onClick={closeAllMenus}
                    className="shrink-0 text-xs font-semibold text-[#C94E12] hover:text-[#F47716] transition-colors"
                  >
                    View all →
                  </Link>
                </div>

                {/* Main 3x2 Photo Route Card Grid */}
                <div className="p-5 grid grid-cols-3 gap-3.5 bg-[#F8FBF9]">
                  {displayedTreks.slice(0, 6).map((trip) => (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={closeAllMenus}
                      className="group flex items-center gap-3.5 rounded-[14px] border border-[#DCE9E1] bg-white hover:border-[#F47716] hover:shadow-[0_12px_28px_-14px_rgba(244,119,22,0.28)] p-2.5 transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <div className="relative h-[70px] w-[78px] shrink-0 overflow-hidden rounded-[10px] bg-[#1e1915]">
                        <SafeImage
                          src={trip.image}
                          alt={trip.name}
                          fill
                          sizes="84px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading text-[13.5px] font-bold text-[#1e1915] group-hover:text-[#C94E12] leading-snug line-clamp-2 transition-colors">
                          {trip.name}
                        </h4>
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="text-[#4a423a] tabular-nums">
                            {trip.days}d ·{" "}
                            {trip.maxAltitude.toLocaleString("en-US")}m
                          </span>
                          <span className="font-bold text-[#F47716] tabular-nums">
                            {formatPriceUsd(trip.price, trip.priceUsd)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Overflow Quick-Jump Strip */}
                {displayedTreks.length > 6 && (
                  <div className="px-5 pb-4 bg-[#F8FBF9] flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6258] mr-1">
                      More routes:
                    </span>
                    {displayedTreks.slice(6, 14).map((trip) => (
                      <Link
                        key={trip.slug}
                        href={`/destinations/${trip.slug}`}
                        onClick={closeAllMenus}
                        className="rounded-full border border-[#DCE9E1] bg-[#F4F9F6] hover:border-[#F47716] hover:bg-[#F4F9F6] hover:text-[#C94E12] px-3 py-1 text-xs font-medium text-[#1e1915] transition-colors"
                      >
                        {trip.name} ·{" "}
                        <span className="text-[#6b6258] tabular-nums">
                          {trip.days}d
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Warm Sandstone-Orange Bottom Bar */}
                <div className="border-t border-[#DCE9E1] bg-[#F4F9F6]/75 px-6 py-3.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[#4a423a]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F47716] shrink-0"
                    />
                    <span>
                      {displayedTreks.length} curated routes · Direct Kathmandu
                      departures
                    </span>
                  </div>
                  <Link
                    href="/destinations/category/trekking"
                    onClick={closeAllMenus}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-4 py-1.5 font-semibold text-white transition-colors"
                  >
                    <span>Browse All Nepal Treks</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* 2. NEPAL TOUR — Cultural Tours, Wildlife Safaris, Day & Helicopter Trips */}
            {activeMenu === "nepal-tour" && (
              <div className="mt-2.5 mx-auto max-w-[1040px] rounded-[20px] border border-[#DCE9E1] border-t-[3px] border-t-[#138443] bg-white shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="grid grid-cols-12">
                  {/* Left: Curated Nepal Tour Styles */}
                  <div className="col-span-4 bg-[#FFF9F4] border-r border-[#DCE9E1] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#C94E12]">
                        <Compass className="h-3.5 w-3.5 text-[#F47716]" />
                        <span>Explore Nepal Beyond Trails</span>
                      </span>
                      <h3 className="font-heading text-xl font-bold text-[#1e1915] leading-snug">
                        Nepal Culture, Wildlife &amp; Helicopter Tours
                      </h3>
                      <div className="space-y-1.5 pt-1">
                        {nepalTourCategories.map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/destinations/category/${cat.slug}`}
                            onClick={closeAllMenus}
                            className="group flex items-center justify-between rounded-[10px] border border-[#DCE9E1] bg-white hover:border-[#F47716] px-3 py-2 text-xs font-semibold text-[#1e1915] hover:text-[#C94E12] transition-colors"
                          >
                            <span>{cat.name}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#F47716] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                          </Link>
                        ))}
                      </div>
                    </div>
                    <Link
                      href="/destinations/category/tours"
                      onClick={closeAllMenus}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <span>View All Nepal Tours</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Right: Featured Nepal Tour Trips */}
                  <div className="col-span-8 p-5 bg-white grid grid-cols-2 gap-3.5 content-start">
                    {nepalTours.slice(0, 6).map((trip) => (
                      <Link
                        key={trip.slug}
                        href={`/destinations/${trip.slug}`}
                        onClick={closeAllMenus}
                        className="group flex items-center gap-3 rounded-[14px] border border-[#DCE9E1] bg-[#F8FBF9] hover:bg-white hover:border-[#F47716] hover:shadow-md p-2.5 transition-all"
                      >
                        <div className="relative h-[68px] w-[78px] shrink-0 overflow-hidden rounded-[10px] bg-[#072413]">
                          <SafeImage
                            src={trip.image}
                            alt={trip.name}
                            fill
                            sizes="84px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-heading text-[13.5px] font-bold text-[#1e1915] group-hover:text-[#138443] leading-snug line-clamp-2 transition-colors">
                            {trip.name}
                          </h4>
                          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="text-[#4a423a] tabular-nums">
                              {trip.days} {trip.days === 1 ? "Day" : "Days"}
                            </span>
                            <span className="font-bold text-[#138443] tabular-nums">
                              {formatPriceUsd(trip.price, trip.priceUsd)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. KAILASH MANSAROVAR YATRA — Flagship Pilgrimage & Tibet Panel */}
            {activeMenu === "kailash" && (
              <div className="mt-2.5 mx-auto max-w-[960px] rounded-[20px] border border-[#DCE9E1] border-t-[3px] border-t-[#F47716] bg-white shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="grid grid-cols-12">
                  {/* Left: Flagship Kailash Mansarovar Card */}
                  <div className="col-span-6 p-5 bg-[#072413] text-white flex flex-col justify-between gap-4">
                    <Link
                      href={
                        primaryKailashTrip
                          ? `/destinations/${primaryKailashTrip.slug}`
                          : "/destinations/kailash-mansarovar-yatra"
                      }
                      onClick={closeAllMenus}
                      className="group space-y-3"
                    >
                      <div className="relative h-40 w-full overflow-hidden rounded-[14px] border border-white/15">
                        <SafeImage
                          src={
                            primaryKailashTrip?.image ||
                            "/images/trips/tibet.jpg"
                          }
                          alt="Kailash Mansarovar Yatra"
                          fill
                          sizes="420px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 rounded-full bg-[#F47716] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          Sacred Kora · 5,630 m
                        </span>
                      </div>
                      <h3 className="font-heading text-xl font-bold text-white group-hover:text-[#FFAD5C] transition-colors">
                        {primaryKailashTrip?.name || "Kailash Mansarovar Yatra"}
                      </h3>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Overland &amp; heli pilgrimage from Kathmandu across
                        Kerung border to sacred Lake Mansarovar and Mount
                        Kailash Parikrama (May – September departures).
                      </p>
                    </Link>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/15">
                      <span className="font-heading text-base font-bold text-[#FFAD5C] tabular-nums">
                        {primaryKailashTrip
                          ? formatPriceUsd(
                              primaryKailashTrip.price,
                              primaryKailashTrip.priceUsd
                            )
                          : "Custom Departures"}
                      </span>
                      <Link
                        href={
                          primaryKailashTrip
                            ? `/destinations/${primaryKailashTrip.slug}`
                            : "/destinations/kailash-mansarovar-yatra"
                        }
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-4 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <span>View Yatra Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Right: Companion Tibet Journeys + Permits Info */}
                  <div className="col-span-6 p-5 bg-[#F8FBF9] flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#138443]">
                        Kailash &amp; Tibet Expeditions
                      </p>
                      <div className="space-y-2.5">
                        {companionTibetTrips.map((trip) => (
                          <Link
                            key={trip.slug}
                            href={`/destinations/${trip.slug}`}
                            onClick={closeAllMenus}
                            className="group flex items-center gap-3 rounded-[14px] border border-[#DCE9E1] bg-white hover:border-[#F47716] p-2.5 transition-all"
                          >
                            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] bg-[#072413]">
                              <SafeImage
                                src={trip.image}
                                alt={trip.name}
                                fill
                                sizes="90px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-heading text-sm font-bold text-[#1e1915] group-hover:text-[#C94E12] line-clamp-1">
                                {trip.name}
                              </h4>
                              <p className="text-xs text-[#4a423a] mt-0.5 tabular-nums">
                                {trip.days} Days ·{" "}
                                <span className="font-bold text-[#138443]">
                                  {formatPriceUsd(trip.price, trip.priceUsd)}
                                </span>
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#DCE9E1]">
                      <Link
                        href="/contact?trip=Kailash+Mansarovar+Yatra"
                        onClick={closeAllMenus}
                        className="text-xs font-bold text-[#C94E12] hover:underline"
                      >
                        Request 2026 Yatra Dates →
                      </Link>
                      <Link
                        href="/destinations/country/tibet"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        <span>All Tibet &amp; Kailash</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. BHUTAN — Land of the Thunder Dragon Panel */}
            {activeMenu === "bhutan" && (
              <div className="mt-2.5 mx-auto max-w-[900px] rounded-[20px] border border-[#DCE9E1] border-t-[3px] border-t-[#138443] bg-white shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="grid grid-cols-12">
                  <div className="col-span-5 bg-[#FFF9F4] border-r border-[#DCE9E1] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="relative h-32 w-full overflow-hidden rounded-[12px] border border-[#DCE9E1]">
                        <SafeImage
                          src="/images/trips/bhutan.jpg"
                          alt="Tiger's Nest Monastery, Paro Bhutan"
                          fill
                          sizes="300px"
                          className="object-cover"
                        />
                      </div>
                      <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#138443]">
                        KINGDOM OF BHUTAN
                      </span>
                      <h3 className="font-heading text-xl font-bold text-[#1e1915] leading-snug">
                        Dzongs, Paro Taktsang &amp; Druk Path
                      </h3>
                      <p className="text-xs text-[#4a423a] leading-relaxed">
                        Visa clearance, Sustainable Development Fee (SDF),
                        Paro flights, and private Bhutanese guides arranged
                        seamlessly from Kathmandu.
                      </p>
                    </div>
                    <Link
                      href="/destinations/country/bhutan"
                      onClick={closeAllMenus}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <span>Explore All Bhutan</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="col-span-7 p-5 bg-white flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C94E12]">
                        Signature Bhutan Journeys
                      </p>
                      <div className="space-y-2.5">
                        {bhutanTrips.map((trip) => (
                          <Link
                            key={trip.slug}
                            href={`/destinations/${trip.slug}`}
                            onClick={closeAllMenus}
                            className="group flex items-center gap-3.5 rounded-[14px] border border-[#DCE9E1] bg-[#F8FBF9] hover:bg-white hover:border-[#F47716] p-3 transition-all"
                          >
                            <div className="relative h-18 w-24 shrink-0 overflow-hidden rounded-[10px] bg-[#072413]">
                              <SafeImage
                                src={trip.image}
                                alt={trip.name}
                                fill
                                sizes="110px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-heading text-sm font-bold text-[#1e1915] group-hover:text-[#138443] line-clamp-1">
                                {trip.name}
                              </h4>
                              <p className="text-xs text-[#4a423a] mt-0.5 tabular-nums">
                                {trip.days} Days ·{" "}
                                {trip.maxAltitude > 0
                                  ? `${trip.maxAltitude.toLocaleString("en-US")} m · `
                                  : ""}
                                <span className="font-bold text-[#C94E12]">
                                  {formatPriceUsd(trip.price, trip.priceUsd)}
                                </span>
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#F47716] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#DCE9E1] flex items-center justify-between text-xs">
                      <span className="text-[#4a423a]">
                        Private &amp; small-group Bhutan permits included
                      </span>
                      <Link
                        href="/contact?trip=Bhutan"
                        onClick={closeAllMenus}
                        className="font-bold text-[#F47716] hover:text-[#C94E12]"
                      >
                        Customize Bhutan →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MOBILE DRAWER */}
        {open && (
          <div className="lg:hidden border-t border-[#DCE9E1] bg-[#F8FBF9] max-h-[calc(100vh-76px)] overflow-y-auto px-5 py-4 space-y-2">
            {/* 1. Nepal Trekking */}
            <div className="rounded-[12px] border border-[#DCE9E1] bg-[#F4F9F6]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) =>
                    s === "nepal-trekking" ? null : "nepal-trekking"
                  )
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Nepal Trekking</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "nepal-trekking"
                      ? "rotate-180 text-[#F47716]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "nepal-trekking" && (
                <div className="border-t border-[#DCE9E1] bg-white px-4 py-3 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {nepalRegions.map((reg) => {
                      const active = mobileRegionSlug === reg.slug;
                      return (
                        <button
                          key={reg.slug}
                          type="button"
                          onClick={() => setMobileRegionSlug(reg.slug)}
                          className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? "bg-[#138443] text-white"
                              : "bg-[#F4F9F6] text-[#4a423a]"
                          }`}
                        >
                          {reg.name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-1">
                    {nepalTreks
                      .filter(
                        (t) =>
                          !mobileRegionSlug || t.region === mobileRegionSlug
                      )
                      .slice(0, 8)
                      .map((t) => (
                        <Link
                          key={t.slug}
                          href={`/destinations/${t.slug}`}
                          onClick={closeAllMenus}
                          className="flex items-center justify-between py-1.5 text-sm text-[#1e1915] hover:text-[#138443]"
                        >
                          <span className="truncate">{t.name}</span>
                          <span className="text-xs text-[#4a423a] tabular-nums">
                            {t.days}d
                          </span>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Nepal Tour */}
            <div className="rounded-[12px] border border-[#DCE9E1] bg-[#F4F9F6]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) =>
                    s === "nepal-tour" ? null : "nepal-tour"
                  )
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Nepal Tour</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "nepal-tour"
                      ? "rotate-180 text-[#F47716]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "nepal-tour" && (
                <div className="border-t border-[#DCE9E1] bg-white px-4 py-2.5 space-y-1">
                  {nepalTours.slice(0, 6).map((trip) => (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#138443]"
                    >
                      <span className="truncate pr-2">{trip.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#F47716] shrink-0" />
                    </Link>
                  ))}
                  <Link
                    href="/destinations/category/tours"
                    onClick={closeAllMenus}
                    className="flex items-center justify-between pt-2 mt-1 border-t border-[#DCE9E1] text-xs font-bold text-[#138443]"
                  >
                    <span>View All Nepal Tours</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* 3. Kailash Mansarovar Yatra */}
            <div className="rounded-[12px] border border-[#DCE9E1] bg-[#F4F9F6]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) => (s === "kailash" ? null : "kailash"))
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Kailash Mansarovar Yatra</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "kailash"
                      ? "rotate-180 text-[#F47716]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "kailash" && (
                <div className="border-t border-[#DCE9E1] bg-white px-4 py-2.5 space-y-1">
                  {kailashTibetTrips.map((trip) => (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#138443]"
                    >
                      <span className="truncate pr-2">{trip.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#F47716] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Bhutan */}
            <div className="rounded-[12px] border border-[#DCE9E1] bg-[#F4F9F6]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) => (s === "bhutan" ? null : "bhutan"))
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Bhutan</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "bhutan"
                      ? "rotate-180 text-[#F47716]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "bhutan" && (
                <div className="border-t border-[#DCE9E1] bg-white px-4 py-2.5 space-y-1">
                  {bhutanTrips.map((trip) => (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#138443]"
                    >
                      <span className="truncate pr-2">{trip.name}</span>
                      <MapPin className="h-3.5 w-3.5 text-[#F47716] shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* 5. Travel Guide */}
            <div className="rounded-[12px] border border-[#DCE9E1] bg-[#F4F9F6]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) => (s === "guides" ? null : "guides"))
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Travel Guide</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "guides"
                      ? "rotate-180 text-[#F47716]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "guides" && (
                <div className="border-t border-[#DCE9E1] bg-white px-4 py-3 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C94E12]">
                      Trekking &amp; Guides
                    </p>
                    <div className="space-y-1">
                      {[
                        { label: "All Travel Guides", href: "/guides" },
                        { label: "Himalayan Trekking Routes", href: "/treks" },
                        { label: "Multi-Day Trekking", href: "/destinations/category/trekking" },
                        { label: "Peak Climbing", href: "/destinations/category/peak-climbing" },
                        { label: "Expeditions", href: "/expeditions" },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="flex items-center justify-between py-1.5 text-sm text-[#1e1915] hover:text-[#138443]"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#F47716]" />
                        </Link>
                      ))}
                    </div>
                  </div>

                  {navGuides && navGuides.length > 0 && (
                    <div className="space-y-1.5 border-t border-[#DCE9E1] pt-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#138443]">
                        Trail &amp; Destination Guides
                      </p>
                      <div className="space-y-1">
                        {navGuides.map((guide) => (
                          <Link
                            key={guide.slug}
                            href={`/guides/${guide.slug}`}
                            onClick={closeAllMenus}
                            className="flex items-center justify-between py-1.5 text-sm text-[#1e1915] hover:text-[#138443]"
                          >
                            <span className="truncate pr-2">{guide.title}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#F47716] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 border-t border-[#DCE9E1] pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C94E12]">
                      Plan, Stories &amp; Policies
                    </p>
                    <div className="space-y-1">
                      {[
                        { label: "Frequently Asked Questions", href: "/#faq" },
                        { label: "Customize Your Trip", href: "/contact" },
                        { label: "How Booking Works", href: "/process" },
                        { label: "Compare Trips", href: "/compare" },
                        { label: "Photo Gallery", href: "/gallery" },
                        { label: "Field Journal & Blog", href: "/journal" },
                        { label: "Risk-Free Booking Policy", href: "/booking-policy" },
                        { label: "Payment Procedure", href: "/payment-procedure" },
                        { label: "Terms & Conditions", href: "/terms-and-conditions" },
                        { label: "Privacy Policy", href: "/privacy-policy" },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="flex items-center justify-between py-1.5 text-sm text-[#1e1915] hover:text-[#138443]"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#F47716]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <LanguageSwitcher variant="mobile" />

            <Link
              href="/contact"
              onClick={closeAllMenus}
              className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#F47716] hover:bg-[#C94E12] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(244,119,22,0.24)] transition-all"
            >
              <span>Customize Trip</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        )}
      </div>

      {/* FULL-WIDTH TRAVEL GUIDE MEGA-MENU (Desktop, 4 Columns x 2 Rows) */}
      {activeMenu === "guides" && (
        <div
          onMouseEnter={() => openMenu("guides")}
          onMouseLeave={scheduleCloseMenu}
          className="hidden lg:block absolute inset-x-0 top-full z-50 bg-white border-t-[2px] border-t-[#F47716] border-b border-[#DCE9E1] shadow-[0_24px_60px_-20px_rgba(7,36,19,0.16)]"
        >
          <div className="max-w-[1360px] mx-auto px-10 py-8">
            <div className="grid grid-cols-4 gap-x-10 gap-y-8">
              {/* 1. Trekking Information */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Trekking Information
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "All Travel Guides", href: "/guides" },
                    { label: "Himalayan Trekking Routes", href: "/treks" },
                    { label: "Multi-Day Trekking", href: "/destinations/category/trekking" },
                    { label: "Peak Climbing", href: "/destinations/category/peak-climbing" },
                    { label: "Short Treks in Nepal", href: "/destinations/category/short-trek" },
                    { label: "Expeditions", href: "/expeditions" },
                    { label: "Expedition Archive", href: "/archive" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Trail & Destination Guides */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Trail &amp; Destination Guides
                  </h3>
                </div>
                <ul className="space-y-2">
                  {navGuides && navGuides.length > 0 ? (
                    <>
                      {navGuides.map((guide) => (
                        <li key={guide.slug}>
                          <Link
                            href={`/guides/${guide.slug}`}
                            onClick={closeAllMenus}
                            className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors truncate"
                          >
                            {guide.title}
                          </Link>
                        </li>
                      ))}
                      <li className="pt-1">
                        <Link
                          href="/guides"
                          onClick={closeAllMenus}
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#138443] hover:text-[#0D5C2E] transition-colors"
                        >
                          <span>Explore All Guides</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </li>
                    </>
                  ) : (
                    <>
                      {[
                        { label: "Browse Trail Encyclopaedia", href: "/guides" },
                        { label: "Everest Base Camp Guide", href: "/destinations/region/everest" },
                        { label: "Annapurna Sanctuary Notes", href: "/destinations/region/annapurna" },
                        { label: "Langtang Valley Overview", href: "/destinations/region/langtang" },
                        { label: "Restricted Areas & Permits", href: "/destinations/region/restricted" },
                      ].map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={closeAllMenus}
                            className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </>
                  )}
                </ul>
              </div>

              {/* 3. Nepal Regions */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <Mountain className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Nepal Regions
                  </h3>
                </div>
                <ul className="space-y-2">
                  {nepalRegions.map((region) => (
                    <li key={region.slug}>
                      <Link
                        href={`/destinations/region/${region.slug}`}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {region.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/destinations/country/nepal"
                      onClick={closeAllMenus}
                      className="block text-[13.5px] leading-snug font-medium text-[#138443] hover:text-[#0D5C2E] transition-colors"
                    >
                      All Nepal Packages
                    </Link>
                  </li>
                </ul>
              </div>

              {/* 4. Tours & Experiences */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Tours &amp; Experiences
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "Cultural & Heritage Tours", href: "/destinations/category/tours" },
                    { label: "Day Tours", href: "/destinations/category/day-tours" },
                    { label: "Wildlife Safari Tours", href: "/destinations/category/wildlife-safari" },
                    { label: "Helicopter Tours", href: "/destinations/category/helicopter-tours" },
                    { label: "All Destinations", href: "/destinations" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 5. Tibet & Bhutan */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <Globe className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Tibet &amp; Bhutan
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "Kailash Mansarovar Yatra", href: "/destinations/country/tibet" },
                    { label: "Bhutan Cultural & Trekking", href: "/destinations/country/bhutan" },
                    { label: "Request Kailash Yatra Dates", href: "/contact?trip=Kailash+Mansarovar+Yatra" },
                    { label: "Customize Bhutan Trip", href: "/contact?trip=Bhutan" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 6. Plan & Book */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Plan &amp; Book
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "Frequently Asked Questions", href: "/#faq" },
                    { label: "Customize Your Trip", href: "/contact" },
                    { label: "How Booking Works", href: "/process" },
                    { label: "Compare Trips", href: "/compare" },
                    { label: "Seasonal Trip Finder", href: "/#seasonal-recommendations" },
                    { label: "My Account", href: "/account" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 7. Photos & Stories */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Photos &amp; Stories
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "Photo Gallery", href: "/gallery" },
                    { label: "Field Journal & Blog", href: "/journal" },
                    { label: "Client Reviews", href: "/#client-reviews" },
                    { label: "About Mundum Travels", href: "/about" },
                    { label: "Meet Our Team", href: "/our-team" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 8. Policies & Company */}
              <div>
                <div className="flex items-center gap-2.5 border-b border-[#EAF1EC] pb-2.5 mb-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFF4E8] text-[#C94E12]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-[15px] font-bold text-[#1e1915]">
                    Policies &amp; Company
                  </h3>
                </div>
                <ul className="space-y-2">
                  {[
                    { label: "Risk-Free Booking Policy", href: "/booking-policy" },
                    { label: "Payment Procedure", href: "/payment-procedure" },
                    { label: "Terms & Conditions", href: "/terms-and-conditions" },
                    { label: "Privacy Policy", href: "/privacy-policy" },
                    { label: "Responsible Travel", href: "/responsible-travel" },
                    { label: "Legal Documents", href: "/legal-documents" },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAllMenus}
                        className="block text-[13.5px] leading-snug text-[#4a423a] hover:text-[#C94E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          trips={tripsSource}
          regions={regions}
          categories={categories}
        />
      )}
    </header>
  );
}

export default Nav;
