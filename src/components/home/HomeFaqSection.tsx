"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Mail, MessageCircle } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { HomeFaqDTO, SiteSettingDTO } from "@/lib/types";

const DEFAULT_HOME_FAQS: Array<{ id: string; question: string; answer: string }> = [
  {
    id: "faq-season",
    question: "What is the best time for trekking in Nepal?",
    answer:
      "Autumn (mid-September to November) and Spring (March to May) offer the clearest Himalayan visibility, stable mountain weather, and comfortable daytime trekking temperatures. Winter and monsoon treks in rain-shadow valleys like Upper Mustang and Dolpo are also rewarding with the right preparation.",
  },
  {
    id: "faq-beginners",
    question: "What are the best treks in Nepal for beginners?",
    answer:
      "Ghorepani Poon Hill (4–5 days), Mardi Himal, Langtang Valley, and Australian Camp are ideal starter routes. They feature steady daily walks, comfortable teahouses, and panoramic Himalayan views without extreme altitude demands.",
  },
  {
    id: "faq-duration",
    question: "How long does a typical Himalayan trek take?",
    answer:
      "Short panoramic treks take 3 to 6 days, classic sanctuary routes like Annapurna Base Camp or Langtang take 7 to 11 days, and flagship high-pass expeditions like Everest Base Camp or Manaslu Circuit range from 12 to 18 days including acclimatization.",
  },
  {
    id: "faq-solo",
    question: "Is trekking in Nepal safe for solo travelers?",
    answer:
      "Yes. We arrange private one-on-one departures or match solo travelers with small fixed-departure groups, pairing you with a licensed local guide who handles permits, route navigation, teahouse bookings, and daily health monitoring.",
  },
  {
    id: "faq-accommodation",
    question: "What kind of accommodation is available along the trail?",
    answer:
      "Along established routes like Everest, Annapurna, and Langtang, you stay in welcoming family-run mountain lodges and teahouses with twin rooms, warm dining halls, and charging facilities. Remote camping expeditions include four-season tents and a dedicated kitchen crew.",
  },
  {
    id: "faq-food",
    question: "What meals are served during trekking?",
    answer:
      "Mountain lodges serve freshly cooked breakfasts, lunches, and dinners—including traditional Dal Bhat, Sherpa stew, noodle soups, pasta, eggs, porridge, and seasonal vegetables, alongside hot ginger tea and boiled drinking water.",
  },
  {
    id: "faq-insurance",
    question: "Do I need travel insurance for trekking in Nepal?",
    answer:
      "Yes. Comprehensive travel insurance covering high-altitude trekking up to your route's maximum elevation (typically 5,500 m–6,000 m+) and emergency helicopter evacuation is mandatory before stepping onto the trail.",
  },
  {
    id: "faq-altitude",
    question: "How high do Nepal treks usually go and how is altitude managed?",
    answer:
      "Most classic treks reach viewpoints or passes between 3,200 m and 5,644 m (such as Kala Patthar or Larkya La). Every Mundum Travels itinerary builds in gradual elevation gains, dedicated acclimatization days, and daily pulse-oximeter checks.",
  },
];

interface HomeFaqSectionProps {
  faqs: HomeFaqDTO[];
  settings: SiteSettingDTO;
}

export default function HomeFaqSection({ faqs, settings }: HomeFaqSectionProps) {
  const items =
    faqs.length > 0
      ? faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))
      : DEFAULT_HOME_FAQS;

  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const whatsappDigits = (settings.whatsappNumber || "+9779851137860").replace(
    /[^\d]/g,
    ""
  );
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        "Hello Mundum Travels! I have a question about planning a trip."
      )}`
    : "/contact";
  const emailHref = settings.contactEmail
    ? `mailto:${settings.contactEmail}`
    : "/contact";

  return (
    <section
      id="faq"
      aria-labelledby="home-faq-heading"
      className="relative z-30 w-full bg-white border-t border-[#DCE9E1]/80"
    >
      <div className="max-w-[960px] mx-auto px-4 sm:px-8 py-10 sm:py-16 lg:py-20">
        {/* Consistent Mundum Heading Pattern */}
        <ScrollReveal direction="up" distance={20}>
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#138443] mb-2.5">
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
              Before You Trek
              <span className="h-[2px] w-5 rounded-full bg-[#F47716]" />
            </span>
            <h2
              id="home-faq-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.65rem,2.9vw,2.5rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Frequently Asked{" "}
              <span className="text-[#F47716]">Questions</span>
            </h2>
            <p className="mt-2.5 max-w-2xl mx-auto text-[14.5px] sm:text-[15.5px] text-[#4a423a]">
              Permits, fitness, best season, gear — everything you need to know before you go.
            </p>
          </div>
        </ScrollReveal>

        {/* Clean Accordion Stack */}
        <div className="mt-10 space-y-3">
          {items.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`rounded-[12px] border transition-colors duration-200 ${
                  isOpen
                    ? "border-[#F47716]/70 bg-[#F8FBF9] shadow-[0_10px_26px_-18px_rgba(244,119,22,0.28)]"
                    : "border-[#DCE9E1] bg-[#F4F9F6]/55 hover:border-[#138443]/40 hover:bg-[#F4F9F6]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span
                    className={`font-heading font-bold text-[15px] sm:text-[16px] leading-snug transition-colors ${
                      isOpen ? "text-[#138443]" : "text-[#1e1915]"
                    }`}
                  >
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? "rotate-180 text-[#F47716]"
                        : "text-[#4a423a]"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${faq.id}`}
                    className="px-5 sm:px-6 pb-5 pt-0.5 text-[14px] sm:text-[14.5px] leading-[1.75] text-[#4a423a] whitespace-pre-line border-t border-[#E6EFEA]"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Logo-Green Support Callout Card ("Still have questions?") */}
        <ScrollReveal direction="up" distance={18} delay={0.08}>
          <div className="mt-8 sm:mt-10 rounded-[18px] border border-[#138443] bg-gradient-to-r from-[#138443] via-[#138443] to-[#138443] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_20px_44px_-20px_rgba(32,128,72,0.45)] text-white">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3 shrink-0">
                {[
                  "/images/trips/peak.jpg",
                  "/images/trips/everest.jpg",
                  "/images/trips/annapurna.jpg",
                ].map((avatarSrc, idx) => (
                  <div
                    key={avatarSrc}
                    className="relative h-11 w-11 rounded-full overflow-hidden ring-2 ring-[#138443] bg-[#0D5C2E]"
                  >
                    <Image
                      src={avatarSrc}
                      alt={`Mundum Travels trek specialist ${idx + 1}`}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-heading font-bold text-[17px] sm:text-[19px] text-white leading-snug">
                  Still have questions?
                </h3>
                <p className="mt-0.5 text-[13.5px] text-[#F4F9F6]">
                  Our Kathmandu team replies within a day — usually much sooner.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {whatsappDigits ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-5 py-3 text-[13px] font-semibold text-white shadow-sm transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-5 py-3 text-[13px] font-semibold text-white shadow-sm transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Ask Our Team</span>
                </Link>
              )}

              <a
                href={emailHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/15 hover:bg-white hover:text-[#138443] px-5 py-3 text-[13px] font-semibold text-white transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>Email us</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
