"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case "Facebook":
      return (
        <span className="h-9 w-9 rounded-full bg-[#1877F2] text-white shadow-md flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
            <path d="M13.5 21.5v-8.2h2.75l.41-3.2H13.5V8.05c0-.93.26-1.56 1.59-1.56h1.7V3.63c-.29-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.25v2.35H7.4v3.2h2.78v8.2h3.32Z" />
          </svg>
        </span>
      );
    case "Instagram":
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
    case "TikTok":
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
    case "YouTube":
      return (
        <span className="h-9 w-9 rounded-full bg-[#FF0000] text-white shadow-md flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
            <path d="M21.8 7.2a2.6 2.6 0 0 0-1.83-1.84C18.36 4.92 12 4.92 12 4.92s-6.36 0-7.97.44A2.6 2.6 0 0 0 2.2 7.2C1.76 8.83 1.76 12 1.76 12s0 3.17.44 4.8a2.6 2.6 0 0 0 1.83 1.84c1.61.44 7.97.44 7.97.44s6.36 0 7.97-.44a2.6 2.6 0 0 0 1.83-1.84c.44-1.63.44-4.8.44-4.8s0-3.17-.44-4.8ZM9.9 15V9l5.3 3-5.3 3Z" />
          </svg>
        </span>
      );
    case "WhatsApp":
      return (
        <span className="h-9 w-9 rounded-full bg-[#25D366] text-white shadow-md flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
            <path d="M12.04 2.2a9.8 9.8 0 0 0-8.43 14.81L2.1 21.8l4.94-1.3a9.8 9.8 0 1 0 5-18.3Zm0 17.9a8.08 8.08 0 0 1-4.12-1.13l-.3-.17-2.93.77.78-2.86-.19-.3a8.08 8.08 0 1 1 6.76 3.69Zm4.43-6.05c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06a6.62 6.62 0 0 1-1.95-1.2 7.36 7.36 0 0 1-1.35-1.68c-.14-.24-.01-.37.11-.5.11-.11.24-.28.36-.42.12-.14.16-.24.24-.41.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02 0 1.2.87 2.35.99 2.51.12.16 1.71 2.61 4.14 3.66.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28Z" />
          </svg>
        </span>
      );
    default:
      return (
        <span className="h-9 w-9 rounded-full bg-[#34E0A1] text-[#000000] shadow-md flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
            <path d="M12 6.8c-2.5 0-4.9.6-6.9 1.6L3.4 6.8h2.7A11.8 11.8 0 0 1 12 5.4c2.2 0 4.3.5 5.9 1.4h2.7l-1.7 1.6c-2-1-4.4-1.6-6.9-1.6Zm-4.7 2.9a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 6.8a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8Zm0-3.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm9.4-3.3a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 6.8a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8Zm0-3.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 15.2l-1.8 2.5h3.6L12 15.2Z" />
          </svg>
        </span>
      );
  }
}

export default function Footer({ settings }: { settings?: SiteSettingDTO }) {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const nepalAddress =
    !settings?.officeAddress ||
    settings.officeAddress === "Thamel, Kathmandu 44600, Nepal"
      ? "Nil Saraswoti Marg, Gairidhara, Kathmandu, Nepal"
      : settings.officeAddress;
  const nepalPhone =
    !settings?.contactPhone ||
    settings.contactPhone === "+977-1-4700000" ||
    settings.contactPhone === "+977 985 113 7860"
      ? "+977 9851137860"
      : settings.contactPhone;
  const contactEmail =
    !settings?.contactEmail || settings.contactEmail === "info@mundumtravels.com"
      ? "info@ommundumtreks.com"
      : settings.contactEmail;
  const indiaPhone = "+91 987 306 6433";
  const whatsappNumber = settings?.whatsappNumber || "+9779851137860";
  const whatsappDigits = whatsappNumber.replace(/[^\d]/g, "");
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";
  const footerDescription =
    settings?.footerDescription ||
    "Mundum Travels is a premier Kathmandu-based trekking & adventure company guiding journeys across Nepal, Tibet, and Bhutan with trusted local experts.";
  const registrationNo =
    settings?.registrationNo || "Govt. Regd. 58177/068/069 · TAAN · NMA · NTB";
  const facebookUrl = settings?.facebookUrl?.trim() || "https://facebook.com";
  const instagramUrl = settings?.instagramUrl?.trim() || "https://instagram.com";
  const tiktokUrl = settings?.tiktokUrl?.trim() || "https://tiktok.com";
  const youtubeUrl = settings?.youtubeUrl?.trim() || "https://youtube.com";
  const tripadvisorUrl = settings?.tripadvisorUrl?.trim() || "";

  const socialLinks: Array<{ label: string; href: string }> = [
    { label: "Facebook", href: facebookUrl },
    { label: "Instagram", href: instagramUrl },
    { label: "TikTok", href: tiktokUrl },
    { label: "YouTube", href: youtubeUrl },
    ...(whatsappUrl ? [{ label: "WhatsApp", href: whatsappUrl }] : []),
    ...(tripadvisorUrl
      ? [{ label: "TripAdvisor", href: tripadvisorUrl }]
      : []),
  ];

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setNewsletterMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "footer" }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setNewsletterMsg({
          type: "err",
          text: data?.error || "Could not subscribe. Please try again.",
        });
      } else {
        setEmail("");
        setNewsletterMsg({
          type: "ok",
          text: data.alreadySubscribed
            ? "Already subscribed to Mundum dispatches."
            : "Subscribed! Look out for seasonal updates.",
        });
      }
    } catch {
      setNewsletterMsg({
        type: "err",
        text: "Connection error. Please try again shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative w-full overflow-hidden bg-[#138443] text-white">
      {/* TOP ILLUSTRATED HIMALAYAN HORIZON BANNER (Full Natural Aspect, Uncropped) */}
      <div className="relative w-full bg-white overflow-hidden">
        <Image
          src="/images/footer-himalaya-banner.webp"
          alt="Himalayan mountain peaks sunrise with trekkers and Nepali stupa"
          width={1920}
          height={913}
          sizes="100vw"
          className="w-full h-auto block"
        />
        {/* Seamless top merge from white webpage above */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 sm:h-24 bg-gradient-to-b from-white via-white/75 to-transparent"
        />
        {/* Seamless bottom melt into Mundum Forest Green #138443 footer canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24 bg-gradient-to-t from-[#138443] via-[#138443]/80 to-transparent"
        />
      </div>

      {/* MAIN 5-COLUMN EDITORIAL TREKKING FOOTER BODY */}
      <div className="relative z-10 -mt-4 sm:-mt-10 lg:-mt-16 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pb-12 sm:pb-14">
        <ScrollReveal distance={16}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-7 items-start">
            {/* Column 1: Clean Horizontal Emblem Logo, Bio & Direct Kathmandu Support */}
            <div className="sm:col-span-2 lg:col-span-3 space-y-5">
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
                    Mundum <span className="text-[#FFE0B5]">Travels</span>
                  </span>
                  <span className="mt-1 text-[12px] font-semibold tracking-[0.04em] text-[#FFE0B5]">
                    मुन्दुम ट्राभल्स
                  </span>
                </span>
              </Link>

              <p className="text-[13px] leading-relaxed text-white/90 max-w-xs">
                {footerDescription}
              </p>

              <div className="border-t border-white/20 pt-4 space-y-2.5 text-[12.5px] text-white/90">
                <p className="inline-flex items-start gap-2.5 leading-snug">
                  <MapPin
                    className="w-4 h-4 text-[#FFE0B5] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{nepalAddress}</span>
                </p>
                <p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#FFE0B5] transition-colors break-all"
                  >
                    <Mail
                      className="w-4 h-4 text-[#FFE0B5] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{contactEmail}</span>
                  </a>
                </p>
                <div className="space-y-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FFE0B5]">
                    Emergency Support (24 Hours)
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
                    <a
                      href={`tel:${nepalPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#FFE0B5] transition-colors"
                    >
                      <Phone
                        className="w-3.5 h-3.5 text-[#FFE0B5] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{nepalPhone}</span>
                    </a>
                    <a
                      href={`tel:${indiaPhone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex items-center gap-1.5 text-white/90 hover:text-[#FFE0B5] transition-colors"
                    >
                      <span>IN: {indiaPhone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Trips */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="font-heading text-[15px] font-bold text-white tracking-tight">
                Trips
              </h4>
              <ul className="space-y-2.5 text-[13.5px] text-white/90">
                {[
                  {
                    name: "Nepal Trekking",
                    href: "/destinations/category/trekking",
                  },
                  { name: "Nepal Tour", href: "/destinations/category/tours" },
                  {
                    name: "Kailash Mansarovar Yatra",
                    href: "/destinations/kailash-mansarovar-yatra",
                  },
                  {
                    name: "Bhutan Tours & Treks",
                    href: "/destinations/country/bhutan",
                  },
                  {
                    name: "Peak Climbing",
                    href: "/destinations/category/peak-climbing",
                  },
                  {
                    name: "Everest Region",
                    href: "/destinations/region/everest",
                  },
                  {
                    name: "Annapurna Region",
                    href: "/destinations/region/annapurna",
                  },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block hover:text-[#FFE0B5] transition-colors"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="font-heading text-[15px] font-bold text-white tracking-tight">
                Company
              </h4>
              <ul className="space-y-2.5 text-[13.5px] text-white/90">
                {[
                  { name: "About Us", href: "/about" },
                  { name: "Our Team", href: "/our-team" },
                  { name: "Why Mundum Travels", href: "/why-mundum-travels" },
                  { name: "Our Vision", href: "/our-vision" },
                  { name: "Field Journal", href: "/journal" },
                  { name: "Client Reviews", href: "/#client-reviews" },
                  { name: "Contact Us", href: "/contact" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block hover:text-[#FFE0B5] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Plan */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="font-heading text-[15px] font-bold text-white tracking-tight">
                Plan
              </h4>
              <ul className="space-y-2.5 text-[13.5px] text-white/90">
                {[
                  { name: "Travel Guides", href: "/guides" },
                  { name: "Trekking Routes", href: "/treks" },
                  { name: "Booking Policy", href: "/booking-policy" },
                  { name: "Payment Procedure", href: "/payment-procedure" },
                  { name: "Legal Documents", href: "/legal-documents" },
                  { name: "Responsible Travel", href: "/responsible-travel" },
                  { name: "FAQs", href: "/#faq" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block hover:text-[#FFE0B5] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 5: Newsletter Box & Follow Us Container */}
            <div className="sm:col-span-2 lg:col-span-3 space-y-4">
              <div>
                <h4 className="font-heading text-[15px] font-bold text-white tracking-tight">
                  Newsletter
                </h4>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/90">
                  Seasonal departures, trekking advice and news from the Himalaya. No spam, unsubscribe any time.
                </p>

                <form
                  onSubmit={handleSubscribe}
                  className="mt-3.5 rounded-[14px] bg-white p-2 shadow-lg space-y-2"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Your email address"
                    className="w-full rounded-[8px] px-3 py-2 text-[13px] text-[#1e1915] placeholder:text-[#6b6258] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-[10px] bg-[#F47716] hover:bg-[#C94E12] disabled:opacity-60 py-2.5 text-[13px] font-bold text-white transition-colors cursor-pointer"
                  >
                    {submitting ? "Subscribing..." : "Subscribe"}
                  </button>
                </form>

                {newsletterMsg && (
                  <p
                    className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${
                      newsletterMsg.type === "ok"
                        ? "text-white"
                        : "text-[#FFE0B5]"
                    }`}
                  >
                    {newsletterMsg.type === "ok" && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{newsletterMsg.text}</span>
                  </p>
                )}
              </div>

              <div className="rounded-[14px] border border-white/20 bg-white/10 p-4 space-y-3">
                <p className="font-heading text-[13px] font-bold text-white">
                  Follow Us
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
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
                      <SocialIcon name={s.label} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* CLEAN EDITORIAL BOTTOM LEGAL STRIP */}
      <div className="border-t border-white/15 bg-[#0D5C2E]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-4 pb-16 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-[12px] text-white/85">
          <p>
            © 2026 {settings?.siteName || "Mundum Travels"} Pvt. Ltd. ·{" "}
            {registrationNo}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 lg:pr-20">
            <Link
              href="/privacy-policy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link
              href="/terms-and-conditions"
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link
              href="/booking-policy"
              className="hover:text-white transition-colors"
            >
              Booking Policy
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1 text-white/65 hover:text-[#FFAD5C] transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
