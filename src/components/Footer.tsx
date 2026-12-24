"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUp,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

function FacebookColorLogo() {
  return (
    <span className="h-9 w-9 rounded-full bg-[#1877F2] text-white shadow-md flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
        <path d="M13.5 21.5v-8.2h2.75l.41-3.2H13.5V8.05c0-.93.26-1.56 1.59-1.56h1.7V3.63c-.29-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.25v2.35H7.4v3.2h2.78v8.2h3.32Z" />
      </svg>
    </span>
  );
}

function InstagramColorLogo() {
  return (
    <span
      className="h-9 w-9 rounded-full text-white shadow-md flex items-center justify-center"
      style={{
        background:
          "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
      }}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-4.5 h-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

function TikTokColorLogo() {
  return (
    <span className="h-9 w-9 rounded-full bg-[#0f0f10] ring-1 ring-white/20 shadow-md flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" aria-hidden="true">
        <path
          fill="#25F4EE"
          d="M18.7 6.3a4.6 4.6 0 0 1-3.5-4h-3.1v13a2.7 2.7 0 0 1-2.7 2.4 2.7 2.7 0 0 1-2.7-2.7 2.7 2.7 0 0 1 2.7-2.7c.26 0 .5.04.74.1V9.1a5.9 5.9 0 0 0-.74-.05 6 6 0 0 0-6 6 6 6 0 0 0 6 6 6 6 0 0 0 6-6V8a7.8 7.8 0 0 0 4.5 1.4V6.2c-.34 0-.68.03-.9.1Z"
          transform="translate(-0.7, -0.5)"
        />
        <path
          fill="#FE2C55"
          d="M18.7 6.3a4.6 4.6 0 0 1-3.5-4h-3.1v13a2.7 2.7 0 0 1-2.7 2.4 2.7 2.7 0 0 1-2.7-2.7 2.7 2.7 0 0 1 2.7-2.7c.26 0 .5.04.74.1V9.1a5.9 5.9 0 0 0-.74-.05 6 6 0 0 0-6 6 6 6 0 0 0 6 6 6 6 0 0 0 6-6V8a7.8 7.8 0 0 0 4.5 1.4V6.2c-.34 0-.68.03-.9.1Z"
          transform="translate(0.7, 0.5)"
        />
        <path
          fill="#FFFFFF"
          d="M18.7 6.3a4.6 4.6 0 0 1-3.5-4h-3.1v13a2.7 2.7 0 0 1-2.7 2.4 2.7 2.7 0 0 1-2.7-2.7 2.7 2.7 0 0 1 2.7-2.7c.26 0 .5.04.74.1V9.1a5.9 5.9 0 0 0-.74-.05 6 6 0 0 0-6 6 6 6 0 0 0 6 6 6 6 0 0 0 6-6V8a7.8 7.8 0 0 0 4.5 1.4V6.2c-.34 0-.68.03-.9.1Z"
        />
      </svg>
    </span>
  );
}

function WhatsAppColorLogo() {
  return (
    <span className="h-9 w-9 rounded-full bg-[#25D366] text-white shadow-md flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
        <path d="M12.04 2.2a9.8 9.8 0 0 0-8.43 14.81L2.1 21.8l4.94-1.3a9.8 9.8 0 1 0 5-18.3Zm0 17.9a8.08 8.08 0 0 1-4.12-1.13l-.3-.17-2.93.77.78-2.86-.19-.3a8.08 8.08 0 1 1 6.76 3.69Zm4.43-6.05c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06a6.62 6.62 0 0 1-1.95-1.2 7.36 7.36 0 0 1-1.35-1.68c-.14-.24-.01-.37.11-.5.11-.11.24-.28.36-.42.12-.14.16-.24.24-.41.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02 0 1.2.87 2.35.99 2.51.12.16 1.71 2.61 4.14 3.66.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    </span>
  );
}

function YouTubeColorLogo() {
  return (
    <span className="h-9 w-9 rounded-full bg-[#FF0000] text-white shadow-md flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
        <path d="M21.8 7.2a2.6 2.6 0 0 0-1.83-1.84C18.36 4.92 12 4.92 12 4.92s-6.36 0-7.97.44A2.6 2.6 0 0 0 2.2 7.2C1.76 8.83 1.76 12 1.76 12s0 3.17.44 4.8a2.6 2.6 0 0 0 1.83 1.84c1.61.44 7.97.44 7.97.44s6.36 0 7.97-.44a2.6 2.6 0 0 0 1.83-1.84c.44-1.63.44-4.8.44-4.8s0-3.17-.44-4.8ZM9.9 15V9l5.3 3-5.3 3Z" />
      </svg>
    </span>
  );
}

function TripAdvisorColorLogo() {
  return (
    <span className="h-9 w-9 rounded-full bg-[#34E0A1] text-[#000000] shadow-md flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
        <path d="M12 6.8c-2.5 0-4.9.6-6.9 1.6L3.4 6.8h2.7A11.8 11.8 0 0 1 12 5.4c2.2 0 4.3.5 5.9 1.4h2.7l-1.7 1.6c-2-1-4.4-1.6-6.9-1.6Zm-4.7 2.9a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 6.8a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8Zm0-3.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm9.4-3.3a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 6.8a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8Zm0-3.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 15.2l-1.8 2.5h3.6L12 15.2Z" />
      </svg>
    </span>
  );
}

export default function Footer({ settings }: { settings?: SiteSettingDTO }) {
  const pathname = usePathname();

  const nepalAddress =
    !settings?.officeAddress ||
    settings.officeAddress === "Thamel, Kathmandu 44600, Nepal"
      ? "Nil Saraswoti Marg, Gairidhara, Kathmandu"
      : settings.officeAddress;
  const nepalPhone =
    !settings?.contactPhone || settings.contactPhone === "+977-1-4700000"
      ? "+977 985 113 7860"
      : settings.contactPhone;
  const contactEmail =
    !settings?.contactEmail || settings.contactEmail === "info@mundumtravels.com"
      ? "info@ommundumtreks.com"
      : settings.contactEmail;
  const indiaPhone = "+91 987 306 6433";
  const whatsappNumber = settings?.whatsappNumber || "+9779851137860";
  const whatsappDigits = whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";
  const officeHours = settings?.officeHours || "Sun–Fri · 9 AM – 6 PM NPT";
  const footerDescription =
    settings?.footerDescription ||
    "Kathmandu-based trekking and mountaineering outfitter leading small groups across Nepal, Tibet, and Bhutan with trusted local leadership.";
  const registrationNo =
    settings?.registrationNo || "Govt. Regd. 58177/068/069 · TAAN · NMA · NTB";
  const facebookUrl = settings?.facebookUrl?.trim() || "https://facebook.com";
  const instagramUrl = settings?.instagramUrl?.trim() || "https://instagram.com";
  const tiktokUrl = settings?.tiktokUrl?.trim() || "https://tiktok.com";
  const youtubeUrl = settings?.youtubeUrl?.trim() || "https://youtube.com";
  const tripadvisorUrl = settings?.tripadvisorUrl?.trim() || "";

  const socialLinks: Array<{
    label: string;
    href: string;
    logo: ReactNode;
  }> = [
    { label: "Facebook", href: facebookUrl, logo: <FacebookColorLogo /> },
    { label: "Instagram", href: instagramUrl, logo: <InstagramColorLogo /> },
    { label: "TikTok", href: tiktokUrl, logo: <TikTokColorLogo /> },
    ...(whatsappUrl
      ? [{ label: "WhatsApp", href: whatsappUrl, logo: <WhatsAppColorLogo /> }]
      : []),
    { label: "YouTube", href: youtubeUrl, logo: <YouTubeColorLogo /> },
    ...(tripadvisorUrl
      ? [
          {
            label: "TripAdvisor",
            href: tripadvisorUrl,
            logo: <TripAdvisorColorLogo />,
          },
        ]
      : []),
  ];

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative w-full overflow-hidden bg-[#071525] text-white text-sm">
      {/* Top Signature Brand Accent Hairline */}
      <div
        aria-hidden="true"
        className="relative z-20 h-[3px] w-full bg-gradient-to-r from-[#1b564a] via-[#d4943a] to-[#1b564a]"
      />

      {/* Right-Anchored Illustrated Moonlit Trekker Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[54%] z-0 overflow-hidden"
      >
        <Image
          src="/images/footer-hiker-moon.avif"
          alt=""
          fill
          sizes="(min-width: 1024px) 54vw, 100vw"
          className="object-cover object-[62%_26%] opacity-40 lg:opacity-90"
        />
        {/* Seamless blend from deep midnight left canvas into the artwork */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #071525 0%, rgba(7,21,37,0.88) 22%, rgba(7,21,37,0.22) 60%, rgba(7,21,37,0.32) 100%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#071525]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050f1b] via-[#071525]/55 to-transparent" />
      </div>

      {/* Main Footer Content (Left & Center Columns + Open Showcase on Right) */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
        <ScrollReveal distance={20}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
            {/* Left 8 Columns: Brand, Quick Links, Office Contact */}
            <div className="lg:col-span-8 space-y-10">
              {/* Top Brand Row + Trip CTA Pill on Tablet/Mobile */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/10">
                <div className="space-y-4 max-w-md">
                  <Link
                    href="/"
                    className="group inline-flex items-center gap-3"
                    aria-label="Mundum Travels Home"
                  >
                    <Image
                      src="/images/mundum_mark.png"
                      alt=""
                      width={60}
                      height={44}
                      className="h-11 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="flex flex-col leading-none">
                      <span className="font-heading font-extrabold uppercase text-[20px] tracking-[0.02em] text-white">
                        Mundum <span className="text-[#d4943a]">Travels</span>
                      </span>
                      <span className="mt-1 text-[12px] font-semibold tracking-[0.04em] text-[#ecc077]">
                        मुन्दुम ट्राभल्स
                      </span>
                    </span>
                  </Link>

                  <p className="text-slate-300/90 text-[13.5px] leading-relaxed">
                    {footerDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {socialLinks.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      className="inline-flex rounded-full transition-transform duration-200 hover:-translate-y-1 hover:scale-110 active:scale-95"
                    >
                      {s.logo}
                    </a>
                  ))}
                </div>
              </div>

              {/* Structured 3-Column Links & Kathmandu Office */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                {/* Popular Treks */}
                <div className="space-y-3.5">
                  <h4 className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#ecc077]">
                    Popular Treks
                  </h4>
                  <ul className="space-y-2.5 text-slate-300 text-[13.5px]">
                    {[
                      {
                        name: "Everest Base Camp",
                        href: "/destinations/everest-base-camp-trek",
                      },
                      {
                        name: "Annapurna Circuit",
                        href: "/destinations/annapurna-circuit-trek",
                      },
                      {
                        name: "Langtang Valley",
                        href: "/destinations/langtang-valley-trek",
                      },
                      {
                        name: "Manaslu Circuit",
                        href: "/destinations/manaslu-circuit-trek",
                      },
                      {
                        name: "EBC Heli Return",
                        href: "/destinations/everest-base-camp-trek-helicopter-return",
                      },
                    ].map((trek) => (
                      <li key={trek.href}>
                        <Link
                          href={trek.href}
                          className="group inline-flex items-center gap-2 hover:text-white transition-colors"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#d4943a] opacity-0 group-hover:opacity-100 transition-opacity" />
                          <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                            {trek.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Explore */}
                <div className="space-y-3.5">
                  <h4 className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#ecc077]">
                    Explore
                  </h4>
                  <ul className="space-y-2.5 text-slate-300 text-[13.5px]">
                    {[
                      { name: "About Us", href: "/about" },
                      { name: "All Destinations", href: "/destinations" },
                      { name: "Travel Guides", href: "/guides" },
                      { name: "Field Journal", href: "/journal" },
                      { name: "Booking Policy", href: "/booking-policy" },
                      { name: "Legal Documents", href: "/legal-documents" },
                    ].map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-2 hover:text-white transition-colors"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] opacity-0 group-hover:opacity-100 transition-opacity" />
                          <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                            {link.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Get In Touch — Nepal HQ & India Office */}
                <div className="space-y-4">
                  <h4 className="font-heading text-lg font-bold text-white tracking-tight">
                    Get In Touch
                  </h4>

                  {/* Nepal HQ */}
                  <div className="space-y-2 text-slate-200 text-[13px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#ecc077]">
                      NEPAL HQ — KATHMANDU
                    </p>
                    <p className="inline-flex items-start gap-2.5 leading-snug">
                      <MapPin
                        className="w-4 h-4 text-[#d4943a] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{nepalAddress}</span>
                    </p>
                    <p className="tabular-nums">
                      <a
                        href={`tel:${nepalPhone.replace(/[^+\d]/g, "")}`}
                        className="inline-flex items-center gap-2.5 hover:text-[#ecc077] transition-colors"
                      >
                        <Phone
                          className="w-4 h-4 text-[#d4943a] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{nepalPhone}</span>
                      </a>
                    </p>
                    <p>
                      <a
                        href={`mailto:${contactEmail}`}
                        className="inline-flex items-center gap-2.5 hover:text-[#ecc077] transition-colors break-all"
                      >
                        <Mail
                          className="w-4 h-4 text-[#d4943a] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{contactEmail}</span>
                      </a>
                    </p>
                  </div>

                  {/* India Office */}
                  <div className="space-y-2 pt-1 text-slate-200 text-[13px]">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ecc077]">
                      <span className="text-[10px] font-extrabold text-white/80">
                        IN
                      </span>
                      <span>INDIA OFFICE — NEW DELHI</span>
                    </p>
                    <p className="tabular-nums">
                      <a
                        href={`tel:${indiaPhone.replace(/[^+\d]/g, "")}`}
                        className="inline-flex items-center gap-2.5 hover:text-[#ecc077] transition-colors"
                      >
                        <Phone
                          className="w-4 h-4 text-[#d4943a] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{indiaPhone}</span>
                      </a>
                    </p>
                    <p className="inline-flex items-center gap-2.5 text-xs text-slate-400 pt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{officeHours}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* We Accept Payment Methods */}
              <div className="pt-2 space-y-2.5">
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#ecc077]">
                  We Accept
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* VISA */}
                  <span
                    aria-label="Visa"
                    className="inline-flex h-8 w-[52px] items-center justify-center rounded-[5px] bg-white shadow-xs"
                  >
                    <span className="font-heading text-[13px] font-black italic tracking-tight text-[#1434CB]">
                      VISA
                    </span>
                  </span>

                  {/* AMEX */}
                  <span
                    aria-label="American Express"
                    className="inline-flex h-8 w-[52px] items-center justify-center rounded-[5px] bg-[#006FCF] shadow-xs"
                  >
                    <span className="font-heading text-[10px] font-extrabold tracking-wide text-white">
                      AMEX
                    </span>
                  </span>

                  {/* Mastercard */}
                  <span
                    aria-label="Mastercard"
                    className="inline-flex h-8 w-[52px] items-center justify-center rounded-[5px] bg-[#1c2638] ring-1 ring-white/10 shadow-xs"
                  >
                    <svg viewBox="0 0 36 22" className="h-5 w-8" aria-hidden="true">
                      <circle cx="13" cy="11" r="7.5" fill="#EB001B" />
                      <circle cx="23" cy="11" r="7.5" fill="#F79E1B" fillOpacity="0.92" />
                    </svg>
                  </span>

                  {/* UnionPay */}
                  <span
                    aria-label="UnionPay"
                    className="inline-flex h-8 w-[54px] flex-col items-center justify-center rounded-[5px] shadow-xs"
                    style={{
                      background:
                        "linear-gradient(120deg, #00447C 0%, #00447C 46%, #D71E28 54%, #D71E28 100%)",
                    }}
                  >
                    <span className="text-[8.5px] font-extrabold italic leading-none text-white tracking-tight">
                      UnionPay
                    </span>
                    <span className="mt-0.5 h-[2px] w-6 rounded-full bg-[#007B84]" />
                  </span>
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Open Visual Showcase + Floating Frosted Plan-Trip Card */}
            <div className="lg:col-span-4 flex flex-col justify-end lg:items-end">
              <div className="w-full max-w-[340px] rounded-[16px] border border-white/15 bg-[#071525]/70 backdrop-blur-md p-6 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] space-y-4">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#ecc077]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4943a]" />
                  2026 / 2027 Departures
                </span>
                <h3 className="font-heading font-bold text-white text-[20px] leading-snug">
                  Ready to plan your Himalayan expedition?
                </h3>
                <p className="text-[13px] text-slate-300 leading-relaxed">
                  Speak directly with our Kathmandu route specialists for custom dates, permits, and private guiding.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#d4943a] hover:bg-[#b3751e] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(212,148,58,0.45)] transition-all"
                >
                  <span>Plan Your Trip</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Bottom Licensing & Copyright Strip */}
      <div className="relative z-10 border-t border-white/10 bg-[#050f1b]/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-4 pb-16 sm:py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-xs text-slate-300">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1b564a]/40 border border-[#34d399]/35 px-3 py-1 text-[11px] font-semibold text-[#34d399]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Licensed Nepal Operator
            </span>
            <span className="hidden sm:inline text-white/25">·</span>
            <span>TAAN · NMA · NTB Registered · Direct Booking</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 lg:pr-14">
            <p>
              © 2026 {settings?.siteName || "Mundum Travels"} ·{" "}
              {registrationNo}
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-[#d4943a] hover:border-[#d4943a] text-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
