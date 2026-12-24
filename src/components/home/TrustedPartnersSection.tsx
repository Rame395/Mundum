import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface PartnerLogoItem {
  id: string;
  name: string;
  src: string;
  heightClass: string;
  caption?: string;
}

const OFFICIAL_LOGOS: PartnerLogoItem[] = [
  {
    id: "ministry",
    name: "Ministry of Culture, Tourism & Civil Aviation",
    src: "/images/partners/nepal-emblem.svg",
    heightClass: "h-13 sm:h-15",
    caption: "Ministry of Tourism\nGovt. of Nepal",
  },
  {
    id: "ntb",
    name: "Nepal Tourism Board",
    src: "/images/partners/ntb-logo.png",
    heightClass: "h-13 sm:h-15",
    caption: "Nepal Tourism\nBoard",
  },
  {
    id: "taan",
    name: "Trekking Agencies' Association of Nepal (TAAN)",
    src: "/images/partners/taan-logo.png",
    heightClass: "h-12 sm:h-14",
  },
  {
    id: "nma",
    name: "Nepal Mountaineering Association (NMA)",
    src: "/images/partners/nma-logo.png",
    heightClass: "h-10 sm:h-11",
  },
  {
    id: "hra",
    name: "Himalayan Rescue Association Nepal",
    src: "/images/partners/hra-logo.png",
    heightClass: "h-14 sm:h-16",
  },
  {
    id: "wwf",
    name: "WWF Nepal",
    src: "/images/partners/wwf-logo.png",
    heightClass: "h-13 sm:h-15",
  },
];

export default function TrustedPartnersSection() {
  return (
    <section
      aria-labelledby="trusted-partners-heading"
      className="relative z-30 w-full bg-[#f5fbf7] border-t border-[#d7ebe0]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-18">
        <ScrollReveal direction="up" distance={18}>
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#1b564a] mb-2">
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
              Trusted by the Best
              <span className="h-[2px] w-5 rounded-full bg-[#d4943a]" />
            </span>
            <h2
              id="trusted-partners-heading"
              className="font-heading font-extrabold text-[#1e1915] text-[clamp(1.5rem,2.9vw,2.45rem)] leading-[1.15] tracking-[-0.02em]"
            >
              Our Trusted <span className="text-[#d4943a]">Partners</span>
            </h2>
          </div>
        </ScrollReveal>

        {/* Responsive 2-col Mobile Logo Grid + Open Flex Wrap on Desktop */}
        <ScrollReveal direction="up" distance={18} delay={0.05}>
          <div className="mt-7 sm:mt-12 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-items-center sm:justify-center gap-x-6 sm:gap-x-12 lg:gap-x-14 gap-y-6 sm:gap-y-8">
            {OFFICIAL_LOGOS.map((partner) => (
              <div
                key={partner.id}
                title={partner.name}
                className="flex items-center justify-center gap-2.5 sm:gap-3 shrink-0 transition-transform duration-300 hover:-translate-y-0.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={partner.src}
                  alt={partner.name}
                  loading="lazy"
                  className={`${partner.heightClass} max-h-12 sm:max-h-none w-auto object-contain shrink-0`}
                />
                {partner.caption && (
                  <span className="whitespace-pre-line font-heading font-bold text-[10.5px] sm:text-[13px] leading-tight text-[#1e1915]">
                    {partner.caption}
                  </span>
                )}
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="mt-10 text-center">
          <Link
            href="/legal-documents"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1b564a] hover:text-[#d4943a] transition-colors"
          >
            <span>View Official Licenses &amp; Registration Documents</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
