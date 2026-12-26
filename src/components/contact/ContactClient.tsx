"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import type { SiteSettingDTO } from "@/lib/types";
import {
  getStoredUtmParams,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";

const DIAL_CODES = [
  { code: "+977", label: "+977 (NP)" },
  { code: "+1", label: "+1 (US)" },
  { code: "+44", label: "+44 (UK)" },
  { code: "+61", label: "+61 (AU)" },
  { code: "+91", label: "+91 (IN)" },
  { code: "+49", label: "+49 (DE)" },
  { code: "+33", label: "+33 (FR)" },
  { code: "+81", label: "+81 (JP)" },
  { code: "+65", label: "+65 (SG)" },
  { code: "+86", label: "+86 (CN)" },
] as const;

const TREK_INTERESTS = [
  "Nepal Trekking",
  "Nepal Tour",
  "Kailash Mansarovar Yatra",
  "Bhutan",
  "Peak Climbing",
  "Custom Private Trip",
] as const;

const NEXT_STEPS = [
  {
    step: "01",
    title: "Share Dates & Route",
    desc: "Tell us your preferred region, group size, and comfort style.",
  },
  {
    step: "02",
    title: "Custom Quote in 24 Hours",
    desc: "Our Kathmandu planners reply with a clear day-by-day plan and USD tariff.",
  },
  {
    step: "03",
    title: "Permits & Crew Locked In",
    desc: "We arrange visas, park permits, domestic flights, and Sherpa guides.",
  },
];

function resolveInitialInterest(tripParam: string | null): string {
  if (!tripParam) return TREK_INTERESTS[0];
  const lower = tripParam.toLowerCase();
  if (lower.includes("kailash") || lower.includes("tibet")) {
    return "Kailash Mansarovar Yatra";
  }
  if (lower.includes("bhutan") || lower.includes("druk")) {
    return "Bhutan";
  }
  if (lower.includes("peak") || lower.includes("island") || lower.includes("mera")) {
    return "Peak Climbing";
  }
  if (lower.includes("tour") || lower.includes("safari") || lower.includes("heli")) {
    return "Nepal Tour";
  }
  return TREK_INTERESTS[0];
}

function formatNepalTime(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const nepalDate = new Date(utc + 3600000 * 5.75);
  let hours = nepalDate.getHours();
  const minutes = String(nepalDate.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

export function ContactClient({ settings }: { settings: SiteSettingDTO }) {
  const searchParams = useSearchParams();
  const initialTrip = searchParams.get("trip");

  const [currentTime, setCurrentTime] = useState("");
  const [dialCode, setDialCode] = useState("+977");
  const [selectedInterest, setSelectedInterest] = useState<string>(() =>
    resolveInitialInterest(initialTrip)
  );

  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    message: "",
    website: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successSubmitted, setSuccessSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const cleanWhatsapp =
    settings.whatsappNumber.replace(/[^\d]/g, "") || "9779851137860";
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}`;
  const cleanPhoneHref = settings.contactPhone.replace(/[^+\d]/g, "");

  // Live Nepal Time (UTC+5:45), refreshed every 30s
  useEffect(() => {
    const update = () => setCurrentTime(formatNepalTime());
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const rawPhone = formState.phone.trim();
    const combinedPhone = rawPhone.startsWith("+")
      ? rawPhone
      : `${dialCode} ${rawPhone}`.trim();
    const trimmedCity = formState.city.trim();
    const trimmedMessage = formState.message.trim();
    const formattedMessage = trimmedCity
      ? `[City: ${trimmedCity}]\n${trimmedMessage}`
      : trimmedMessage;

    try {
      const utm = getStoredUtmParams();
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "GENERAL",
          fullName: formState.fullName.trim(),
          email: formState.email.trim(),
          phone: combinedPhone,
          whatsapp: combinedPhone,
          country: formState.country.trim() || undefined,
          interest: selectedInterest,
          message: formattedMessage,
          sourcePage: "/contact",
          website: formState.website,
          ...utm,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to transmit inquiry right now.");
        return;
      }

      trackGenerateLead({
        leadType: "contact_form",
        interest: selectedInterest,
        sourcePage: "/contact",
      });
      setReference(json.reference || "");
      setSuccessSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccessSubmitted(false);
    setReference("");
    setErrorMsg("");
    setDialCode("+977");
    setSelectedInterest(resolveInitialInterest(initialTrip));
    setFormState({
      fullName: "",
      email: "",
      phone: "",
      city: "",
      country: "",
      message: "",
      website: "",
    });
  };

  return (
    <div className="w-full bg-[#F8FBF9] text-[#1e1915]">
      {/* SECTION 1: FULL-BLEED KATHMANDU TWILIGHT HERO */}
      <section className="relative min-h-[360px] sm:min-h-[420px] flex flex-col justify-end overflow-hidden bg-[#0B3D20] text-white pt-28 pb-16 sm:pb-20">
        <Image
          src="/images/trips/kathmandu.jpg"
          alt="Boudhanath Stupa and butter lamps illuminated at twilight in Kathmandu, Nepal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072413]/90 via-[#072413]/45 to-black/35"
        />

        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 space-y-5">
          {/* Top Breadcrumb + Live Kathmandu Clock */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-white/80"
            >
              <Link href="/" className="hover:text-[#FFAD5C] transition-colors">
                Home
              </Link>
              <span className="text-white/40">/</span>
              <span className="font-semibold text-[#FFAD5C]">Contact Us</span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 backdrop-blur-md px-3.5 py-1.5 text-xs text-white">
              <span className="h-2 w-2 rounded-full bg-[#F47716] animate-pulse" />
              <span className="font-medium tracking-wide">
                Kathmandu · {currentTime || "09:42 AM"} NPT
              </span>
            </div>
          </div>

          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFAD5C]">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Gairidhara, Kathmandu Headquarters
            </span>
            <h1 className="font-heading font-extrabold text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.02em] text-white">
              Plan Direct With Our{" "}
              <span className="text-[#FFAD5C]">Kathmandu Desk</span>
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-white/90 leading-relaxed">
              Speak directly with our Nepal Trekking, Nepal Tour, Kailash
              Mansarovar Yatra, and Bhutan specialists—custom itineraries and
              transparent USD quotes within 24 hours.
            </p>
          </div>

          {/* Instant Action Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("contact_hero")}
              className="inline-flex items-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors shadow-sm"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>WhatsApp Chat</span>
            </a>

            <a
              href={`tel:${cleanPhoneHref}`}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#FFAD5C] shrink-0" aria-hidden="true" />
              <span>{settings.contactPhone}</span>
            </a>

            <a
              href={`mailto:${settings.contactEmail}`}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-[#FFAD5C] shrink-0" aria-hidden="true" />
              <span>{settings.contactEmail}</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2: OVERLAPPING 3-CARD DIRECT CONTACT STRIP */}
      <section
        aria-label="Direct contact channels"
        className="relative z-20 -mt-9 sm:-mt-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: 24/7 Phone & WhatsApp */}
          <div className="rounded-[18px] bg-white border border-[#DCE9E1] p-5 sm:p-6 shadow-[0_14px_34px_-18px_rgba(19,132,67,0.22)] space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#138443]">
              <span className="h-9 w-9 rounded-[10px] bg-[#FFF4E8] text-[#F47716] grid place-items-center shrink-0">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>24/7 Emergency &amp; WhatsApp</span>
            </div>
            <div className="space-y-1">
              <a
                href={`tel:${cleanPhoneHref}`}
                className="block font-heading text-base font-bold text-[#1e1915] hover:text-[#C94E12] transition-colors tabular-nums"
              >
                {settings.contactPhone}
              </a>
              <p className="text-xs text-[#4a423a]">
                India Support:{" "}
                <a
                  href="tel:+919873066433"
                  className="font-semibold text-[#1e1915] hover:text-[#C94E12]"
                >
                  +91 987 306 6433
                </a>
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("contact_strip")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#138443] hover:text-[#C94E12] transition-colors"
            >
              <span>Message on WhatsApp</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Card 2: Email Operations */}
          <div className="rounded-[18px] bg-white border border-[#DCE9E1] p-5 sm:p-6 shadow-[0_14px_34px_-18px_rgba(19,132,67,0.22)] space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#138443]">
              <span className="h-9 w-9 rounded-[10px] bg-[#FFF4E8] text-[#F47716] grid place-items-center shrink-0">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Email Operations</span>
            </div>
            <div className="space-y-1">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="block font-heading text-base font-bold text-[#1e1915] hover:text-[#C94E12] transition-colors break-all"
              >
                {settings.contactEmail}
              </a>
              <p className="text-xs text-[#4a423a]">
                Average response under 24 hours · 7 days a week for active treks
              </p>
            </div>
            <a
              href="#inquiry-form"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#138443] hover:text-[#C94E12] transition-colors"
            >
              <span>Send Trip Brief Below</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Card 3: Kathmandu Headquarters */}
          <div className="rounded-[18px] bg-white border border-[#DCE9E1] p-5 sm:p-6 shadow-[0_14px_34px_-18px_rgba(19,132,67,0.22)] space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#138443]">
              <span className="h-9 w-9 rounded-[10px] bg-[#FFF4E8] text-[#F47716] grid place-items-center shrink-0">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Kathmandu Office</span>
            </div>
            <div className="space-y-1">
              <p className="font-heading text-sm font-bold text-[#1e1915] leading-snug">
                {settings.officeAddress}
              </p>
              <p className="text-xs text-[#4a423a]">
                {settings.officeHours || "Sun–Fri · 9 AM – 6 PM NPT"}
              </p>
            </div>
            <a
              href="https://maps.google.com/?q=Nil+Saraswoti+Marg,+Gairidhara,+Kathmandu,+Nepal"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#138443] hover:text-[#C94E12] transition-colors"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 3: ASYMMETRIC 4/8 CONCIERGE SIDEBAR + INTERACTIVE ENQUIRY FORM */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT 4 COLUMNS: Concierge Guide & Gokyo Visual Card */}
          <aside className="lg:col-span-4 space-y-5 order-2 lg:order-1">
            {/* Forest Green "What Happens Next" Card */}
            <div className="rounded-[22px] bg-[#138443] text-white p-6 space-y-5 shadow-[0_18px_40px_-20px_rgba(19,132,67,0.45)]">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#FFE0B5]">
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  How Planning Works
                </span>
                <h2 className="font-heading text-xl font-bold text-white">
                  What Happens Next
                </h2>
              </div>

              <div className="space-y-4">
                {NEXT_STEPS.map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 border border-white/25 font-mono text-[11px] font-bold text-[#FFE0B5]">
                      {item.step}
                    </span>
                    <div className="space-y-0.5">
                      <h3 className="font-heading text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-white/85 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scenic Gokyo Lakes Visual Card + Quick Topic Shortcuts */}
            <div className="rounded-[22px] border border-[#DCE9E1] bg-white overflow-hidden shadow-xs">
              <div className="relative aspect-[16/10] w-full bg-[#072413]">
                <Image
                  src="/images/trips/gokyo.jpg"
                  alt="Turquoise Gokyo Lakes and snow peaks in Nepal's Khumbu region"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFAD5C]">
                    Regional Specialists
                  </p>
                  <p className="font-heading text-sm font-bold leading-snug">
                    Select a destination to pre-fill your enquiry
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {TREK_INTERESTS.slice(0, 4).map((topic) => {
                    const active = selectedInterest === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedInterest(topic)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-[#138443] bg-[#138443] text-white"
                            : "border-[#DCE9E1] bg-[#F8FBF9] text-[#1e1915] hover:border-[#F47716] hover:text-[#C94E12]"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-[#EAF1EC] flex items-center gap-2 text-[11.5px] text-[#4a423a]">
                  <ShieldCheck
                    className="h-4 w-4 text-[#138443] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {settings.registrationNo ||
                      "Govt. Regd. 58177/068/069 · TAAN · NMA · NTB"}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT 8 COLUMNS: INTERACTIVE ENQUIRY FORM CARD */}
          <div
            id="inquiry-form"
            className="lg:col-span-8 rounded-[24px] border border-[#DCE9E1] bg-white p-6 sm:p-8 lg:p-9 shadow-[0_14px_40px_-22px_rgba(19,132,67,0.18)] order-1 lg:order-2"
          >
            {!successSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Honeypot */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
                >
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.website}
                    onChange={(e) =>
                      setFormState({ ...formState, website: e.target.value })
                    }
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAF1EC]">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#138443]">
                      Custom Trip Enquiry
                    </span>
                    <h2 className="font-heading text-2xl sm:text-[28px] font-extrabold text-[#1e1915] mt-0.5">
                      Tell Us About Your Journey
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-3 py-1.5 text-xs font-semibold text-[#C94E12]">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Reply &lt; 24 hrs</span>
                  </span>
                </div>

                {/* Clickable Destination Interest Pills */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]">
                    I&apos;m Interested In
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TREK_INTERESTS.map((interest) => {
                      const active = selectedInterest === interest;
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => setSelectedInterest(interest)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? "border-[#138443] bg-[#138443] text-white shadow-xs"
                              : "border-[#DCE9E1] bg-[#F8FBF9] text-[#1e1915] hover:border-[#F47716] hover:text-[#C94E12]"
                          }`}
                        >
                          {active && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-[#FFE0B5] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{interest}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-full-name"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      Full Name <span className="text-[#F47716]">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={formState.fullName}
                      onChange={(e) =>
                        setFormState({ ...formState, fullName: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 focus:bg-white focus:border-[#138443] focus:ring-2 focus:ring-[#138443]/15 outline-none transition"
                    />
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      Email Address <span className="text-[#F47716]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState({ ...formState, email: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 focus:bg-white focus:border-[#138443] focus:ring-2 focus:ring-[#138443]/15 outline-none transition"
                    />
                  </div>

                  {/* Phone / WhatsApp with Dial Code */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      Phone / WhatsApp <span className="text-[#F47716]">*</span>
                    </label>
                    <div className="flex items-center h-11 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] focus-within:bg-white focus-within:border-[#138443] focus-within:ring-2 focus-within:ring-[#138443]/15 transition overflow-hidden">
                      <select
                        aria-label="Country dial code"
                        value={dialCode}
                        onChange={(e) => setDialCode(e.target.value)}
                        className="h-full bg-transparent pl-3 pr-2 text-xs font-semibold text-[#1e1915] outline-none cursor-pointer shrink-0"
                      >
                        {DIAL_CODES.map((d) => (
                          <option key={d.code} value={d.code}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                      <span
                        className="h-5 w-px bg-[#DCE9E1] shrink-0"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        placeholder="9851137860"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState({ ...formState, phone: e.target.value })
                        }
                        className="w-full h-full px-3.5 bg-transparent text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 outline-none"
                      />
                    </div>
                  </div>

                  {/* City */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-city"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      City
                    </label>
                    <input
                      id="contact-city"
                      type="text"
                      placeholder="Kathmandu / Sydney / London"
                      value={formState.city}
                      onChange={(e) =>
                        setFormState({ ...formState, city: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 focus:bg-white focus:border-[#138443] focus:ring-2 focus:ring-[#138443]/15 outline-none transition"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-country"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      Country
                    </label>
                    <input
                      id="contact-country"
                      type="text"
                      placeholder="Your country"
                      value={formState.country}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          country: e.target.value,
                        })
                      }
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 focus:bg-white focus:border-[#138443] focus:ring-2 focus:ring-[#138443]/15 outline-none transition"
                    />
                  </div>

                  {/* Message / Special Requests */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a423a]"
                    >
                      Message / Trip Details{" "}
                      <span className="text-[#F47716]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      placeholder="Share preferred travel month, group size, accommodation style, or questions about visas & permits..."
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      className="w-full p-3.5 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] text-sm text-[#1e1915] placeholder:text-[#6b6258]/70 focus:bg-white focus:border-[#138443] focus:ring-2 focus:ring-[#138443]/15 outline-none transition resize-y"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-red-600">{errorMsg}</p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#F47716] hover:bg-[#C94E12] text-white rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2.5 transition-colors shadow-[0_10px_24px_-8px_rgba(244,119,22,0.5)] cursor-pointer disabled:opacity-50"
                  >
                    <span>
                      {isSubmitting ? "Sending Enquiry..." : "Send Enquiry"}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>

                  <div className="inline-flex items-center gap-2 text-xs text-[#4a423a]">
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-[#138443]"
                      aria-hidden="true"
                    />
                    <span>
                      Direct to our Gairidhara, Kathmandu desk · Zero middlemen
                    </span>
                  </div>
                </div>
              </form>
            ) : (
              <div
                id="success-state"
                className="rounded-[20px] bg-[#F8FBF9] border border-[#DCE9E1] p-8 sm:p-10 space-y-5"
              >
                <div className="flex items-center gap-3 text-[#1e1915]">
                  <BadgeCheck
                    className="h-8 w-8 shrink-0 text-[#138443]"
                    aria-hidden="true"
                  />
                  <h2 className="font-heading text-2xl font-bold">
                    Enquiry Logged with Our Kathmandu Desk
                  </h2>
                </div>

                {reference && (
                  <span className="inline-block rounded-full bg-white px-3.5 py-1 font-mono text-xs font-semibold text-[#138443] border border-[#DCE9E1]">
                    Ref · {reference}
                  </span>
                )}

                <p className="text-sm sm:text-base text-[#4a423a] leading-relaxed">
                  Namaste, <strong>{formState.fullName}</strong>. Your enquiry
                  regarding <em>{selectedInterest}</em> is now with our route
                  specialists in Gairidhara, Kathmandu. We&apos;ll reply to{" "}
                  <strong>{formState.email}</strong> within 24 hours.
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-[#F47716] hover:bg-[#C94E12] text-white rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
