import Image from "next/image";
import Link from "next/link";
import AboutMosaicGrid from "@/components/home/AboutMosaicGrid";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface CompanyStatsAboutSectionProps {
  ratingValue?: string;
}

function HandStarsIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[52px] text-[#1e1915]"
    >
      <path
        d="M27.5 8.5 29 12l3.8.5-2.8 2.6.7 3.7-3.2-1.8-3.3 1.8.7-3.7-2.8-2.6 3.8-.5 1.6-3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 14.5 18.4 16.6l2.2.3-1.6 1.5.4 2.2-1.9-1.1-1.9 1.1.4-2.2-1.6-1.5 2.2-.3.9-2.1ZM35 16.5l.8 1.8 1.9.3-1.4 1.3.3 1.9-1.6-.9-1.6.9.3-1.9-1.4-1.3 1.9-.3.8-1.8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 34.5 15.8 29c1.2-1 2.7-1.4 4.2-1h5.8c1.1 0 2 .9 2 2s-.9 2-2 2H21.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m13 38.5 6.4-2.1h9.2c1.4 0 2.8-.6 3.8-1.6l5.4-5.2a1.9 1.9 0 0 0-2.6-2.7l-4.9 4.2h-2.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SummitPeakIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[52px] text-[#1e1915]"
    >
      <path
        d="M7 38.5 20.5 16l6.8 10.6 5.2-7.8L41 38.5H7Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m15.2 24.8 4.4 2.4 4.3-2.5M27.3 26.6l3.2 1.8 4.2-2.2"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 16V8.5m0 0 7.5 2.6-7.5 2.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HandshakeTrustIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[52px] text-[#1e1915]"
    >
      <path
        d="m8.5 21 7.2-7.2c1.4-1.4 3.5-1.7 5.2-.7l3.1 1.8M39.5 21l-7.2-7.2c-1.4-1.4-3.5-1.7-5.2-.7l-5.6 3.2c-1 .6-1.4 1.9-.8 2.9s1.9 1.4 2.9.8l4.4-2.5 7.5 7.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11.5 26 6.2 6.2a2.5 2.5 0 0 0 3.5 0l.8-.8m7-11.2 6 6a2.3 2.3 0 0 1 0 3.3l-1.5 1.5a2.3 2.3 0 0 1-3.3 0l-4.2-4.2"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.2 31.8a2.2 2.2 0 0 0 3.1 0l1.1-1.1a2.2 2.2 0 0 0 3.1 0l1.1-1.1"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TravellersStarsIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[52px] text-[#1e1915]"
    >
      <circle cx="24" cy="14" r="4" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="14.5" cy="17.5" r="3" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="33.5" cy="17.5" r="3" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M17.5 28.5c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5M9.5 28.5c0-2.6 2-4.8 4.6-4.8M38.5 28.5c0-2.6-2-4.8-4.6-4.8"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="m11 33.5.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Zm6.5 1 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Zm6.5-1 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Zm6.5 1 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Zm6.5-1 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CompanyStatsAboutSection({
  ratingValue = "4.9",
}: CompanyStatsAboutSectionProps) {
  const stats = [
    {
      value: "10K+",
      label: "Happy Travellers",
      icon: <TravellersStarsIcon />,
    },
    {
      value: "500+",
      label: "Guided Departures",
      icon: <SummitPeakIcon />,
    },
    {
      value: `${ratingValue}★`,
      label: "Average Rating",
      icon: <HandStarsIcon />,
    },
    {
      value: "100%",
      label: "Licensed & Insured",
      icon: <HandshakeTrustIcon />,
    },
  ];

  return (
    <section
      aria-labelledby="company-stats-about-heading"
      className="relative z-30 w-full bg-white overflow-hidden"
    >
      {/* Subtle Topographic Contour Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 520"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.03] text-[#1e1915]"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-80 110c190-45 330 95 520 65s340-150 560-90 360 120 520 35M-40 270c210-70 390 80 610 30s310-120 520-50 280 90 420 20M-60 430c240-60 420 60 660 10s300-110 510-40 260 100 390 30"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
        {/* Top Row: Compact Double-Ring Circles with Minimal Icon Margin */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {stats.map((item, idx) => (
            <ScrollReveal
              key={item.label}
              direction="up"
              distance={18}
              delay={idx * 0.04}
              className="group flex flex-col items-center text-center"
            >
              <div className="flex h-[90px] w-[90px] sm:h-[98px] sm:w-[98px] items-center justify-center rounded-full border border-[#ededeb] bg-white p-1.5 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#f4f4f4] transition-colors duration-300 group-hover:bg-[#F4F9F6]/75">
                  {item.icon}
                </div>
              </div>

              <p className="mt-3 font-heading font-extrabold text-[24px] sm:text-[28px] text-[#1e1915] tracking-tight leading-none tabular-nums">
                {item.value}
              </p>

              <p className="mt-1 text-[13px] sm:text-[14px] text-[#4a423a]">
                {item.label}
              </p>
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom 2-Column Split: Scroll-Animated 2x2 Mosaic + Balanced Brand Lockup & Single CTA */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <AboutMosaicGrid />
          </div>

          <ScrollReveal
            direction="up"
            distance={22}
            delay={0.06}
            className="lg:col-span-6 space-y-5"
          >
            <h2 id="company-stats-about-heading" className="sr-only">
              About Mundum Travels — The Responsible Explorers
            </h2>

            <div className="flex items-center gap-4">
              <Image
                src="/images/mundum_mark.png"
                alt=""
                width={96}
                height={62}
                className="h-14 sm:h-[62px] w-auto object-contain shrink-0"
              />
              <div className="flex flex-col leading-none">
                <span className="font-heading font-black uppercase text-[24px] sm:text-[29px] tracking-[0.01em]">
                  <span className="text-[#138443]">MUNDUM </span>
                  <span className="text-[#F47716]">TRAVELS</span>
                </span>
                <span className="mt-1.5 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#1e1915]">
                  THE RESPONSIBLE EXPLORERS
                </span>
              </div>
            </div>

            <p className="text-[14.5px] sm:text-[15px] leading-[1.78] text-[#4a423a] max-w-lg">
              Mundum Travels is a Kathmandu-based trekking and expedition
              operator licensed by the Nepal Tourism Board and Ministry of
              Tourism. Built by experienced local mountain specialists, we run
              small-group treks and cultural journeys across Nepal, Bhutan, and
              Tibet with reliable logistics and fair support for every mountain
              team.
            </p>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center justify-center rounded-[5px] bg-[#F47716] hover:bg-[#C94E12] px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-white transition-colors"
              >
                About Company
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
