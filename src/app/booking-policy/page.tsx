import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CloudSun,
  HelpCircle,
  Infinity as InfinityIcon,
  PlaneLanding,
  ShieldCheck,
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { SafeImage } from "@/components/site/SafeImage";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/booking-policy");
}

const PROTECTION_STEPS = [
  {
    step: "01",
    title: "Lock Dates With 20%",
    desc: "Reserve permits, mountain flights, and guides with just a 20% advance deposit.",
  },
  {
    step: "02",
    title: "Free Date Flexibility",
    desc: "Adjust departure dates up to 15 days prior at zero administrative cost.",
  },
  {
    step: "03",
    title: "Pay Balance on Arrival",
    desc: "Meet our Kathmandu team in Thamel and settle the remaining 80% before departure.",
  },
];

const GUARANTEES = [
  {
    icon: ShieldCheck,
    accent: "emerald",
    title: "20% Low Booking Deposit",
    desc: "Reserve your trek, peak climbing permit, or private tour with only a 20% advance deposit. Pay the remaining balance upon arrival in Kathmandu before departure.",
  },
  {
    icon: CalendarClock,
    accent: "gold",
    title: "Free Date Rescheduling",
    desc: "Plans changed? Shift your departure dates up to 15 days prior to arrival with zero administrative modification fee across any Trek or Tour itinerary.",
  },
  {
    icon: InfinityIcon,
    accent: "emerald",
    title: "Lifetime Deposit Credit",
    desc: "If unforeseen travel restrictions, medical emergencies, or family commitments stop your trip, 100% of your advance deposit remains valid as a lifetime trip credit—never forfeited.",
  },
  {
    icon: CloudSun,
    accent: "gold",
    title: "Lukla & Weather Delay Protection",
    desc: "Himalayan mountain flights occasionally face weather holds. Our flight desk manages priority helicopter options, Ramechhap transfers, or flexible itinerary adjustments at zero extra service markup.",
  },
  {
    icon: PlaneLanding,
    accent: "emerald",
    title: "Guaranteed Small-Group Departures",
    desc: "Once booked, your trek runs on schedule—whether you travel solo or in a group. We never cancel confirmed departures due to low group numbers.",
  },
  {
    icon: CheckCircle2,
    accent: "gold",
    title: "24/7 Rescue & Altitude Support",
    desc: "Every lead guide carries a calibrated pulse oximeter and satellite messenger backed by our 24/7 Kathmandu rescue desk for immediate evacuation coordination if ever required.",
  },
] as const;

const TERMS = [
  {
    window: "30+ days before arrival",
    badge: "100% Flexible",
    rule: "Free date change or 100% lifetime credit transfer (or refund minus third-party bank/permit fees already issued).",
  },
  {
    window: "15–29 days before arrival",
    badge: "Free Reschedule",
    rule: "Free date reschedule within 24 months or 100% transferable lifetime credit for any Nepal, Tibet, or Bhutan route.",
  },
  {
    window: "Within 14 days of arrival",
    badge: "Credit Carry-Over",
    rule: "Permits, domestic flights, and lodge reservations are already pre-issued; unused value can be applied toward a rescheduled departure minus non-refundable airline/permit costs.",
  },
];

const POLICY_FAQS = [
  {
    question:
      "How much deposit is required to book a trek with Mundum Travels?",
    answer:
      "Only a 20% advance deposit is required to reserve your trek, peak climbing permit, or private tour. The remaining 80% balance is paid upon arrival in Kathmandu before departure.",
  },
  {
    question: "What happens to my deposit if my travel plans change?",
    answer:
      "With 15 or more days' notice before arrival, you receive free date rescheduling within 24 months or 100% lifetime trip credit across any Nepal, Tibet, or Bhutan route.",
  },
  {
    question: "Are there hidden booking fees or card surcharges?",
    answer:
      "No. We maintain transparent itemized pricing with direct local booking in Kathmandu and no hidden broker commissions.",
  },
];

export default function BookingPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Risk-Free Booking Policy", path: "/booking-policy" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(POLICY_FAQS)} />

      <div className="min-h-screen bg-white text-[#1e1915] pb-20">
        {/* 1. Split Editorial Trust Hero + Full-Clarity Framed Mountain Photo */}
        <section className="bg-[#F8FBF9] border-b border-[#DCE9E1] pt-28 sm:pt-32 pb-12 sm:pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 text-xs text-[#6b6258]"
              >
                <Link href="/" className="hover:text-[#138443] transition-colors">
                  Home
                </Link>
                <span className="text-[#DCE9E1]">/</span>
                <span className="font-semibold text-[#138443]">
                  Risk-Free Booking Policy
                </span>
              </nav>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE9E1] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#138443]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Traveler Protection Promise</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#1e1915]">
                Risk-Free Himalayan{" "}
                <span className="text-[#138443]">Booking Policy</span>
              </h1>

              <p className="text-sm sm:text-base text-[#4a423a] leading-relaxed max-w-2xl">
                Plan your Nepal, Tibet, or Bhutan trek with complete confidence.
                Reserve with only 20% down, reschedule dates free of charge, and
                keep lifetime credit if plans unexpectedly change.
              </p>

              {/* 3 Core Protection Metrics Strip */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white border border-[#DCE9E1] p-3.5">
                  <span className="block font-heading text-xl sm:text-2xl font-bold text-[#138443] tabular-nums">
                    20%
                  </span>
                  <span className="text-[11px] font-semibold text-[#4a423a]">
                    Deposit to Lock Dates
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-[#FCD9B6] p-3.5">
                  <span className="block font-heading text-xl sm:text-2xl font-bold text-[#C94E12] tabular-nums">
                    100%
                  </span>
                  <span className="text-[11px] font-semibold text-[#4a423a]">
                    Lifetime Deposit Credit
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-[#DCE9E1] p-3.5">
                  <span className="block font-heading text-xl sm:text-2xl font-bold text-[#1e1915]">
                    $0 Fee
                  </span>
                  <span className="text-[11px] font-semibold text-[#4a423a]">
                    Date Modifications
                  </span>
                </div>
              </div>
            </div>

            {/* Right Framed Photo at 100% Visual Clarity */}
            <div className="lg:col-span-5 relative aspect-[4/3] w-full overflow-hidden rounded-[22px] border border-[#DCE9E1] shadow-lg">
              <SafeImage
                src="/images/booking-bg-hikers-ridge.jpg"
                alt="Trekkers along a sunlit Himalayan ridge"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white font-medium">
                <span>TAAN &amp; NTB Licensed</span>
                <span className="rounded-full bg-[#F47716] px-2.5 py-0.5 text-[10.5px] font-bold">
                  24/7 Rescue Desk
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Body */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
          {/* 2. Three-Step Protection Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PROTECTION_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 flex items-start gap-4 shadow-2xs"
              >
                <span className="font-heading text-2xl font-bold text-[#F47716] leading-none shrink-0">
                  {item.step}
                </span>
                <div className="space-y-1">
                  <h2 className="font-heading text-base font-bold text-[#1e1915]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#4a423a] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 3. Split Protection Checklist + Timeline Schedule & FAQs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Structured Protection Pillars List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C94E12]">
                  Included On Every Booking
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1e1915]">
                  Six Built-In Traveler Guarantees
                </h2>
              </div>

              <div className="divide-y divide-[#DCE9E1] rounded-[20px] border border-[#DCE9E1] bg-white overflow-hidden">
                {GUARANTEES.map((item) => {
                  const Icon = item.icon;
                  const isGold = item.accent === "gold";
                  return (
                    <div
                      key={item.title}
                      className="p-5 flex items-start gap-4 hover:bg-[#F8FBF9]/70 transition-colors"
                    >
                      <span
                        className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center ${
                          isGold
                            ? "bg-[#FFF6EE] border-[#FCD9B6] text-[#C94E12]"
                            : "bg-[#F4F9F6] border-[#DCE9E1] text-[#138443]"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-heading text-base sm:text-lg font-bold text-[#1e1915]">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Columns: Cancellation Schedule + Expandable FAQs */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-[20px] border border-[#DCE9E1] bg-white overflow-hidden shadow-2xs">
                <div className="px-5 py-4 border-b border-[#DCE9E1] bg-[#F4F9F6]">
                  <h2 className="font-heading text-lg sm:text-xl font-bold text-[#1e1915]">
                    Rescheduling &amp; Cancellation Windows
                  </h2>
                  <p className="text-xs text-[#4a423a] mt-0.5">
                    Clear rules with zero hidden admin charges.
                  </p>
                </div>
                <div className="divide-y divide-[#F4F9F6]">
                  {TERMS.map((t) => (
                    <div key={t.window} className="p-5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1e1915]">
                          {t.window}
                        </span>
                        <span className="rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C94E12]">
                          {t.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#4a423a] leading-relaxed">
                        {t.rule}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Native Accessible FAQ Accordion */}
              <div className="rounded-[20px] border border-[#DCE9E1] bg-[#F8FBF9] p-5 space-y-3">
                <div className="flex items-center gap-2 pb-1">
                  <HelpCircle className="h-4.5 w-4.5 text-[#138443]" />
                  <h2 className="font-heading text-lg font-bold text-[#1e1915]">
                    Deposit &amp; Policy FAQs
                  </h2>
                </div>
                <div className="space-y-2.5">
                  {POLICY_FAQS.map((faq, idx) => (
                    <details
                      key={faq.question}
                      open={idx === 0}
                      className="group rounded-xl border border-[#DCE9E1] bg-white px-4 py-3"
                    >
                      <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-heading text-xs sm:text-sm font-bold text-[#1e1915]">
                        <span>{faq.question}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#138443] transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="mt-2.5 pt-2 border-t border-[#F4F9F6] text-xs text-[#4a423a] leading-relaxed">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Full-Clarity Photographic CTA Strip */}
          <div className="relative overflow-hidden rounded-[22px] border border-[#DCE9E1] min-h-[260px] flex items-center">
            <SafeImage
              src="/images/cta-himalaya-bg.jpg"
              alt="Himalayan alpine skyline"
              fill
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/55 to-black/20"
            />

            <div className="relative z-10 w-full p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-white">
              <div className="space-y-2 max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
                  Ready When You Are
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold drop-shadow">
                  Lock in your dates with zero booking stress.
                </h2>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed drop-shadow">
                  Speak directly with our Gairidhara, Kathmandu team to reserve
                  permits, guides, and your preferred trekking season.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/destinations?view=all"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-sm"
                >
                  <span>Browse Trips</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/35 backdrop-blur-xs hover:bg-white hover:text-[#0B3D20] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                >
                  <span>Ask a Question</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
