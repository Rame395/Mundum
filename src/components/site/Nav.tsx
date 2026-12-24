"use client";

import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  MapPin,
  Menu,
  Mountain,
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
import { CATEGORIES, REGIONS } from "@/data/trips";
import { formatPriceUsd } from "@/lib/booking";
import type {
  DestinationRegionDTO,
  DestinationTaxonomyDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

type ActiveDesktopMenu =
  | "destinations"
  | "treks"
  | "activities"
  | "guides"
  | null;

type MobileSection =
  | "destinations"
  | "treks"
  | "activities"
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

const DESTINATION_COUNTRY_DESCS: Record<string, string> = {
  nepal: "Everest, Annapurna, Manaslu, Langtang & Mustang",
  tibet: "Lhasa, Everest North Base Camp & Mount Kailash",
  bhutan: "Paro, Thimphu, Punakha & Tiger's Nest",
};

const DEFAULT_DESTINATION_COUNTRIES = [
  { slug: "nepal", name: "Nepal", heroImage: "/images/trips/everest.jpg" },
  { slug: "tibet", name: "Tibet", heroImage: "/images/trips/tibet.jpg" },
  { slug: "bhutan", name: "Bhutan", heroImage: "/images/trips/bhutan.jpg" },
];

const GUIDE_SUB_LINKS = [
  {
    label: "All Travel Guides",
    href: "/guides",
    desc: "Destination notes, altitude prep and trail advisories",
    icon: Compass,
  },
  {
    label: "Field Journal & Blog",
    href: "/journal",
    desc: "Dispatches from Khumbu, Manaslu and Dolpo",
    icon: BookOpen,
  },
  {
    label: "Himalayan Trekking Routes",
    href: "/treks",
    desc: "Classic and high-pass trail directory",
    icon: Mountain,
  },
  {
    label: "Risk-Free Booking Policy",
    href: "/booking-policy",
    desc: "Flexible dates, low deposit and weather protection",
    icon: ShieldCheck,
  },
];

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

export function Nav({
  navTrips,
  taxonomy,
  contactPhone: _contactPhone,
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  contactPhone?: string;
}) {
  void _contactPhone;

  const categories =
    taxonomy && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;
  const regions = taxonomy ? taxonomy.regions : FALLBACK_REGIONS;

  const nepalRegions = useMemo(
    () => regions.filter((r) => r.countrySlug === "nepal"),
    [regions]
  );

  const otherCountries = useMemo(
    () =>
      (taxonomy?.countries ?? []).filter(
        (c) => c.slug !== "nepal" && c.isActive !== false
      ),
    [taxonomy]
  );

  const tripsSource = useMemo<NavTripDTO[]>(() => {
    if (navTrips && navTrips.length > 0) return navTrips;
    return [];
  }, [navTrips]);

  const destinationCountries = useMemo(() => {
    const countByCountry = new Map<string, number>();
    for (const trip of tripsSource) {
      countByCountry.set(
        trip.country,
        (countByCountry.get(trip.country) ?? 0) + 1
      );
    }

    const activeFromDb = (taxonomy?.countries ?? [])
      .filter((c) => c.isActive !== false)
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

    if (activeFromDb.length > 0) {
      return activeFromDb.map((c) => ({
        slug: c.slug,
        name: c.name,
        heroImage:
          c.heroImage?.trim() || `/images/trips/${c.slug}.jpg`,
        count: countByCountry.get(c.slug) ?? 0,
        desc:
          c.blurb?.trim() ||
          DESTINATION_COUNTRY_DESCS[c.slug] ||
          `Guided treks & adventure tours in ${c.name}`,
      }));
    }

    return DEFAULT_DESTINATION_COUNTRIES.map((def) => ({
      slug: def.slug,
      name: def.name,
      heroImage: def.heroImage,
      count: countByCountry.get(def.slug) ?? 0,
      desc:
        DESTINATION_COUNTRY_DESCS[def.slug] ||
        `Guided treks & tours in ${def.name}`,
    }));
  }, [taxonomy, tripsSource]);

  const nepalTreks = useMemo(() => {
    const filtered = tripsSource.filter(
      (t) =>
        t.country === "nepal" &&
        (t.categories.includes("trekking") ||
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

  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveDesktopMenu>(null);
  const [selectedTrekRegion, setSelectedTrekRegion] =
    useState<string>("popular");
  const [selectedActivitySlug, setSelectedActivitySlug] = useState<
    string | null
  >(null);
  const [mobileSection, setMobileSection] = useState<MobileSection>("treks");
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
  }, [isTripDetailPage, isHiddenForSubnav]);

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

  const activeActivity =
    categories.find((c) => c.slug === selectedActivitySlug) ?? categories[0];

  const activityTrips = useMemo(() => {
    if (!activeActivity) return [];
    return tripsSource.filter((t) =>
      t.categories.includes(activeActivity.slug)
    );
  }, [activeActivity, tripsSource]);

  const isDestinationsActive =
    pathname === "/destinations" ||
    pathname.startsWith("/destinations/country/");
  const isTreksActive =
    (pathname.startsWith("/destinations") && !isDestinationsActive) ||
    pathname.startsWith("/treks");
  const isActivitiesActive = pathname.startsWith("/destinations/category/");
  const isGuidesActive =
    pathname.startsWith("/guides") ||
    pathname.startsWith("/journal") ||
    pathname === "/booking-policy";

  const isHome = pathname === "/";
  const isSolid = !isHome || scrolled || activeMenu !== null || open;

  const navLinkClass = (isOpen: boolean, isRouteActive = false) => {
    const active = isOpen || isRouteActive;
    return `relative inline-flex items-center gap-1.5 py-2 text-[14px] whitespace-nowrap transition-colors duration-150 cursor-pointer after:content-[''] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#d4943a] after:origin-left after:transition-transform after:duration-200 ${
      active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
    } ${
      !isSolid
        ? active
          ? "text-[#ecc077] font-semibold"
          : "text-white/95 font-medium hover:text-[#ecc077]"
        : active
        ? "text-[#b3751e] font-semibold"
        : "text-[#1e1915] font-medium hover:text-[#b3751e]"
    }`;
  };

  const navChevronClass = (isOpen: boolean) =>
    `w-3.5 h-3.5 transition-transform duration-200 ${
      isOpen
        ? "rotate-180 text-[#d4943a]"
        : isSolid
        ? "text-[#6b6258]"
        : "text-white/75"
    }`;

  return (
    <header
      ref={headerRef}
      aria-hidden={isHiddenForSubnav}
      className={`fixed inset-x-0 top-0 z-50 w-full transition-[transform,opacity,background-color,border-color,box-shadow] duration-300 ${
        !isSolid
          ? "bg-gradient-to-b from-black/55 via-black/20 to-transparent"
          : "bg-white/95 backdrop-blur-md border-b border-[#cde4d6] shadow-[0_6px_24px_-18px_rgba(30,25,21,0.16)]"
      } ${
        isHiddenForSubnav
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
      onMouseLeave={scheduleCloseMenu}
    >
      {/* Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#d4943a] transition-opacity duration-150"
          style={{
            transform: "scaleX(0)",
            opacity: scrolled && activeMenu === null && !open ? 1 : 0,
          }}
        />
      </div>

      <div className="max-w-[1440px] mx-auto relative">
        <nav
          aria-label="Main navigation"
          className="w-full px-5 sm:px-8 lg:px-12 h-[74px] lg:h-[80px] grid grid-cols-[auto_1fr_auto] items-center gap-4"
        >
          {/* Left Zone: Mundum Travels Brand Anchor */}
          <Link
            href="/"
            onClick={closeAllMenus}
            onMouseEnter={scheduleCloseMenu}
            className="group flex items-center gap-2.5 sm:gap-3 shrink-0 cursor-pointer"
            aria-label="Mundum Travels Home"
          >
            <Image
              src="/images/mundum_mark.png"
              alt=""
              width={64}
              height={48}
              priority
              className="h-10 sm:h-11 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
            />
            <span className="flex flex-col leading-none">
              <span
                className={`font-heading font-bold text-[19px] sm:text-[21px] tracking-[-0.02em] transition-colors ${
                  !isSolid
                    ? "text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]"
                    : "text-[#1e1915]"
                }`}
              >
                Mundum Travels
              </span>
              <span
                className={`mt-0.5 text-[11.5px] sm:text-[12.5px] font-semibold tracking-[0.03em] transition-colors ${
                  !isSolid ? "text-[#ecc077]" : "text-[#d4943a]"
                }`}
              >
                मुन्दुम ट्राभल्स
              </span>
            </span>
          </Link>

          {/* Center Zone: Borderless Editorial Links (Desktop) */}
          <div className="hidden lg:flex justify-self-center items-center">
            <div className="flex items-center gap-7 xl:gap-8">
              {/* 1. Destinations */}
              <button
                type="button"
                onMouseEnter={() => openMenu("destinations")}
                onFocus={() => openMenu("destinations")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "destinations" ? null : "destinations"
                  )
                }
                aria-expanded={activeMenu === "destinations"}
                className={navLinkClass(
                  activeMenu === "destinations",
                  isDestinationsActive
                )}
              >
                <span>Destinations</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "destinations")}
                />
              </button>

              {/* 2. Treks in Nepal */}
              <button
                type="button"
                onMouseEnter={() => openMenu("treks")}
                onFocus={() => openMenu("treks")}
                onClick={() =>
                  setActiveMenu((m) => (m === "treks" ? null : "treks"))
                }
                aria-expanded={activeMenu === "treks"}
                className={navLinkClass(
                  activeMenu === "treks",
                  isTreksActive
                )}
              >
                <span>Treks in Nepal</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "treks")}
                />
              </button>

              {/* 3. Activities */}
              <button
                type="button"
                onMouseEnter={() => openMenu("activities")}
                onFocus={() => openMenu("activities")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "activities" ? null : "activities"
                  )
                }
                aria-expanded={activeMenu === "activities"}
                className={navLinkClass(
                  activeMenu === "activities",
                  isActivitiesActive
                )}
              >
                <span>Activities</span>
                <ChevronDown
                  className={navChevronClass(activeMenu === "activities")}
                />
              </button>

              {/* 4. Travel Guide */}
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

          {/* Right Zone: Search Icon + Plan a Trip CTA (Desktop) + Mobile Controls */}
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
              className={`hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-full transition-all cursor-pointer ${
                !isSolid
                  ? "border border-white/25 bg-white/10 hover:bg-[#d4943a] hover:border-[#d4943a] text-white backdrop-blur-sm"
                  : "border border-[#cde4d6] bg-[#eaf6ef] hover:bg-[#eaf6ef] hover:border-[#d4943a] text-[#1e1915] hover:text-[#b3751e]"
              }`}
            >
              <Search className="h-4 w-4 shrink-0 stroke-[2]" />
            </button>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-[8px] bg-[#d4943a] hover:bg-[#b3751e] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_18px_rgba(212,148,58,0.28)] transition-all"
            >
              <span>Plan a Trip</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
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
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  !isSolid
                    ? "border border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                    : "border border-[#cde4d6] bg-[#eaf6ef] text-[#b3751e] hover:border-[#d4943a]"
                }`}
              >
                <Search className="h-4 w-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  !isSolid
                    ? "border border-white/25 bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm"
                    : "bg-[#d4943a] text-white hover:bg-[#b3751e]"
                }`}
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
        {activeMenu && (
          <div
            onMouseEnter={() => openMenu(activeMenu)}
            onMouseLeave={scheduleCloseMenu}
            className="hidden lg:block absolute inset-x-0 top-full z-50 px-8"
          >
            {/* 1. DESTINATIONS — Photographic Country Poster Cards */}
            {activeMenu === "destinations" && (
              <div className="mt-2.5 mx-auto max-w-[940px] rounded-[20px] border border-[#cde4d6] border-t-[3px] border-t-[#d4943a] bg-[#f7fcf9] shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {destinationCountries.map((country) => (
                    <Link
                      key={country.slug}
                      href={`/destinations/country/${country.slug}`}
                      onClick={closeAllMenus}
                      className="group relative h-[220px] overflow-hidden rounded-[16px] border border-[#cde4d6] bg-[#1e1915] flex flex-col justify-between p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4943a] hover:shadow-[0_18px_36px_-14px_rgba(212,148,58,0.28)]"
                    >
                      <SafeImage
                        src={country.heroImage}
                        alt={country.name}
                        fill
                        sizes="300px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(15,12,10,0.06) 0%, rgba(15,12,10,0.38) 52%, rgba(15,12,10,0.88) 100%)",
                        }}
                      />

                      <div className="relative z-10 flex justify-end">
                        <span className="inline-flex items-center rounded-full border border-white/20 bg-black/45 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
                          {country.count}{" "}
                          {country.count === 1 ? "journey" : "journeys"}
                        </span>
                      </div>

                      <div className="relative z-10 space-y-1">
                        <h3 className="font-heading text-2xl font-bold text-white leading-none">
                          {country.name}
                        </h3>
                        <p className="text-xs text-white/85 leading-relaxed line-clamp-2">
                          {country.desc}
                        </p>
                        <p className="pt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ecc077] group-hover:text-white transition-colors">
                          <span>Explore {country.name}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="border-t border-[#cde4d6] bg-[#eaf6ef]/65 px-5 py-3.5 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#4a423a]">
                    <span className="h-2 w-2 rounded-full bg-[#d4943a] shrink-0" />
                    Curated Himalayan expeditions across Nepal, Tibet &amp; Bhutan
                  </span>
                  <Link
                    href="/destinations"
                    onClick={closeAllMenus}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-4 py-1.5 text-xs font-semibold text-white transition-colors"
                  >
                    <span>Explore All Destinations</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* 2. TREKS IN NEPAL — Horizontal Visual Region Tabs + 3x2 Photo Route Grid */}
            {activeMenu === "treks" && (
              <div className="mt-2.5 mx-auto max-w-[1080px] rounded-[20px] border border-[#cde4d6] border-t-[3px] border-t-[#d4943a] bg-[#f7fcf9] shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                {/* Top Horizontal Visual Region Tab Bar */}
                <div className="border-b border-[#cde4d6] bg-[#eaf6ef] px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedTrekRegion("popular")}
                      onClick={() => setSelectedTrekRegion("popular")}
                      className={`inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                        selectedTrekRegion === "popular"
                          ? "bg-[#d4943a] text-white shadow-sm"
                          : "bg-white text-[#1e1915] border border-[#cde4d6] hover:border-[#d4943a]"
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
                            : "bg-[#eaf6ef] text-[#4a423a]"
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
                              ? "bg-[#d4943a] text-white shadow-sm"
                              : "bg-white text-[#1e1915] border border-[#cde4d6] hover:border-[#d4943a]"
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
                                : "bg-[#eaf6ef] text-[#4a423a]"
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
                    className="shrink-0 text-xs font-semibold text-[#b3751e] hover:text-[#d4943a] transition-colors"
                  >
                    View all →
                  </Link>
                </div>

                {/* Main 3x2 Photo Route Card Grid */}
                <div className="p-5 grid grid-cols-3 gap-3.5 bg-[#f7fcf9]">
                  {displayedTreks.slice(0, 6).map((trip) => (
                    <Link
                      key={trip.slug}
                      href={`/destinations/${trip.slug}`}
                      onClick={closeAllMenus}
                      className="group flex items-center gap-3.5 rounded-[14px] border border-[#cde4d6] bg-white hover:border-[#d4943a] hover:shadow-[0_12px_28px_-14px_rgba(212,148,58,0.28)] p-2.5 transition-all duration-200 hover:-translate-y-0.5"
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
                        <h4 className="font-heading text-[13.5px] font-bold text-[#1e1915] group-hover:text-[#b3751e] leading-snug line-clamp-2 transition-colors">
                          {trip.name}
                        </h4>
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="text-[#4a423a] tabular-nums">
                            {trip.days}d ·{" "}
                            {trip.maxAltitude.toLocaleString("en-US")}m
                          </span>
                          <span className="font-bold text-[#d4943a] tabular-nums">
                            {formatPriceUsd(trip.price, trip.priceUsd)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Overflow Quick-Jump Strip */}
                {displayedTreks.length > 6 && (
                  <div className="px-5 pb-4 bg-[#f7fcf9] flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6258] mr-1">
                      More routes:
                    </span>
                    {displayedTreks.slice(6, 14).map((trip) => (
                      <Link
                        key={trip.slug}
                        href={`/destinations/${trip.slug}`}
                        onClick={closeAllMenus}
                        className="rounded-full border border-[#cde4d6] bg-[#eaf6ef] hover:border-[#d4943a] hover:bg-[#eaf6ef] hover:text-[#b3751e] px-3 py-1 text-xs font-medium text-[#1e1915] transition-colors"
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
                <div className="border-t border-[#cde4d6] bg-[#eaf6ef]/75 px-6 py-3.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[#4a423a]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#d4943a] shrink-0"
                    />
                    <span>
                      {displayedTreks.length} curated routes · Direct Kathmandu
                      departures
                    </span>
                  </div>
                  <Link
                    href="/destinations/category/trekking"
                    onClick={closeAllMenus}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-4 py-1.5 font-semibold text-white transition-colors"
                  >
                    <span>Browse All Nepal Treks</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* 3. ACTIVITIES — Visual Activity Bento + Warm Quick-Pick Strip */}
            {activeMenu === "activities" && (
              <div className="mt-2.5 mx-auto max-w-[1000px] rounded-[20px] border border-[#cde4d6] border-t-[3px] border-t-[#d4943a] bg-[#f7fcf9] shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f7fcf9]">
                  {categories.map((cat) => {
                    const isSel = activeActivity?.slug === cat.slug;
                    const count = tripsSource.filter((t) =>
                      t.categories.includes(cat.slug)
                    ).length;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/destinations/category/${cat.slug}`}
                        onMouseEnter={() => setSelectedActivitySlug(cat.slug)}
                        onFocus={() => setSelectedActivitySlug(cat.slug)}
                        onClick={closeAllMenus}
                        className={`group overflow-hidden rounded-[14px] border transition-all duration-200 hover:-translate-y-0.5 ${
                          isSel
                            ? "border-[#d4943a] ring-1 ring-[#d4943a]/30 bg-white shadow-sm"
                            : "border-[#cde4d6] bg-[#eaf6ef]/75 hover:bg-white hover:border-[#d4943a]/70"
                        }`}
                      >
                        <div className="relative h-[86px] w-full overflow-hidden bg-[#1e1915]">
                          <SafeImage
                            src={cat.heroImage || "/images/trips/everest.jpg"}
                            alt={cat.name}
                            fill
                            sizes="240px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent"
                          />
                          <span className="absolute top-2 right-2 rounded-full bg-black/55 backdrop-blur-xs border border-white/15 px-2 py-0.5 text-[10.5px] font-semibold text-white tabular-nums">
                            {count}
                          </span>
                        </div>
                        <div className="p-3">
                          <h3 className="font-heading text-[13.5px] font-bold text-[#1e1915] group-hover:text-[#b3751e] line-clamp-1 transition-colors">
                            {cat.name}
                          </h3>
                          <p className="mt-0.5 text-[11.5px] text-[#4a423a] line-clamp-1">
                            {cat.blurb || "Curated Himalayan journeys"}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {activeActivity && (
                  <div className="border-t border-[#cde4d6] bg-[#eaf6ef]/75 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#b3751e]">
                        Popular in {activeActivity.name}:
                      </span>
                      {activityTrips.slice(0, 3).map((trip) => (
                        <Link
                          key={trip.slug}
                          href={`/destinations/${trip.slug}`}
                          onClick={closeAllMenus}
                          className="rounded-full border border-[#cde4d6] bg-white hover:border-[#d4943a] hover:bg-[#d4943a] hover:text-white px-3 py-1 text-xs font-medium text-[#1e1915] transition-colors"
                        >
                          {trip.name}
                        </Link>
                      ))}
                    </div>
                    <Link
                      href={`/destinations/category/${activeActivity.slug}`}
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-4 py-1.5 text-xs font-semibold text-white transition-colors"
                    >
                      <span>All {activeActivity.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* 4. TRAVEL GUIDE — Warm Sandstone Editorial Split Card */}
            {activeMenu === "guides" && (
              <div className="mt-2.5 mx-auto max-w-[840px] rounded-[20px] border border-[#cde4d6] border-t-[3px] border-t-[#d4943a] bg-[#f7fcf9] shadow-[0_28px_70px_-22px_rgba(30,25,21,0.22)] overflow-hidden">
                <div className="grid grid-cols-12">
                  {/* Left Editorial Feature Panel */}
                  <div className="col-span-5 bg-[#eaf6ef] border-r border-[#cde4d6] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="relative h-32 w-full overflow-hidden rounded-[12px] border border-[#cde4d6] bg-[#1e1915]">
                        <SafeImage
                          src="/images/trips/langtang.jpg"
                          alt="Himalayan field journal and trail guide"
                          fill
                          sizes="320px"
                          className="object-cover"
                        />
                      </div>
                      <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#b3751e]">
                        MUNDUM FIELD NOTES
                      </span>
                      <h3 className="font-heading text-xl font-bold leading-tight text-[#1e1915]">
                        Plan Your Himalayan Journey
                      </h3>
                      <p className="text-xs text-[#4a423a] leading-relaxed">
                        Acclimatization schedules, Nepal trekking permits,
                        packing checklists, and trail dispatches directly from
                        our Kathmandu guides.
                      </p>
                    </div>
                    <div>
                      <Link
                        href="/guides"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-2 rounded-full bg-[#d4943a] hover:bg-[#b3751e] px-4 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <span>Open Travel Guides</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Right Editorial Guide Rows */}
                  <div className="col-span-7 p-4 bg-[#f7fcf9] flex flex-col justify-center gap-2.5">
                    {GUIDE_SUB_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="group rounded-[13px] border border-[#cde4d6] bg-[#eaf6ef]/75 hover:bg-white hover:border-[#d4943a] px-4 py-3 flex items-center justify-between gap-3 transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#eaf6ef] text-[#b3751e] group-hover:bg-[#d4943a] group-hover:text-white transition-colors">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-heading text-sm font-bold text-[#1e1915] group-hover:text-[#b3751e] transition-colors truncate">
                                {item.label}
                              </p>
                              <p className="text-xs text-[#4a423a] truncate">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#d4943a] opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MOBILE DRAWER */}
        {open && (
          <div className="lg:hidden border-t border-[#cde4d6] bg-[#f7fcf9] max-h-[calc(100vh-76px)] overflow-y-auto px-5 py-4 space-y-2">
            {/* 1. Destinations */}
            <div className="rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) =>
                    s === "destinations" ? null : "destinations"
                  )
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Destinations</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "destinations"
                      ? "rotate-180 text-[#d4943a]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "destinations" && (
                <div className="border-t border-[#cde4d6] bg-white px-4 py-2.5 space-y-1">
                  {destinationCountries.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/destinations/country/${c.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#1b564a]"
                    >
                      <span>{c.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#d4943a]" />
                    </Link>
                  ))}
                  {otherCountries.length === 0 && null}
                </div>
              )}
            </div>

            {/* 2. Treks in Nepal */}
            <div className="rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) => (s === "treks" ? null : "treks"))
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Treks in Nepal</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "treks"
                      ? "rotate-180 text-[#d4943a]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "treks" && (
                <div className="border-t border-[#cde4d6] bg-white px-4 py-3 space-y-2.5">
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
                              ? "bg-[#d4943a] text-white"
                              : "bg-[#eaf6ef] text-[#4a423a]"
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
                          className="flex items-center justify-between py-1.5 text-sm text-[#1e1915] hover:text-[#1b564a]"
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

            {/* 3. Activities */}
            <div className="rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef]/70 overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileSection((s) =>
                    s === "activities" ? null : "activities"
                  )
                }
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#1e1915] cursor-pointer"
              >
                <span>Activities</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileSection === "activities"
                      ? "rotate-180 text-[#d4943a]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "activities" && (
                <div className="border-t border-[#cde4d6] bg-white px-4 py-2.5 space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/destinations/category/${cat.slug}`}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#1b564a]"
                    >
                      <span>{cat.name}</span>
                      <MapPin className="h-3.5 w-3.5 text-[#d4943a]" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Travel Guide */}
            <div className="rounded-[12px] border border-[#cde4d6] bg-[#eaf6ef]/70 overflow-hidden">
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
                      ? "rotate-180 text-[#d4943a]"
                      : "text-[#4a423a]"
                  }`}
                />
              </button>
              {mobileSection === "guides" && (
                <div className="border-t border-[#cde4d6] bg-white px-4 py-2.5 space-y-1">
                  {GUIDE_SUB_LINKS.map((g) => (
                    <Link
                      key={g.href}
                      href={g.href}
                      onClick={closeAllMenus}
                      className="flex items-center justify-between py-2 text-sm text-[#1e1915] hover:text-[#1b564a]"
                    >
                      <span>{g.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#d4943a]" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#d4943a] hover:bg-[#b3751e] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(212,148,58,0.24)] transition-all"
            >
              <span>Plan a Trip</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        )}
      </div>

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
