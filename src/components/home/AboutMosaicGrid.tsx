"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  Compass,
  Mountain,
  ShieldCheck,
} from "lucide-react";

interface PillarCard {
  id: string;
  title: string;
  badge: string;
  description: string;
  image: string;
  alt: string;
  icon: typeof BadgeDollarSign;
}

const PILLAR_CARDS: PillarCard[] = [
  {
    id: "fair-pricing",
    title: "FAIR PRICING",
    badge: "Zero Hidden Fees",
    description:
      "Transparent trip quotes directly from our Kathmandu operations team — no middleman markups or surprise permit charges.",
    image: "/images/home-camp.jpg",
    alt: "Warmly lit Himalayan basecamp beneath snowy peaks at dusk",
    icon: BadgeDollarSign,
  },
  {
    id: "alpine-journeys",
    title: "ALPINE JOURNEYS",
    badge: "500+ Departures",
    description:
      "Acclimatization-first itineraries paced by veteran Sherpa and mountain leaders across 5,000m+ Himalayan passes.",
    image: "/images/booking/alpine-snow-trail.jpg",
    alt: "Trekker standing on snowy high-altitude ridge facing sharp Himalayan spire",
    icon: Mountain,
  },
  {
    id: "trust-safety",
    title: "TRUST & SAFETY",
    badge: "TAAN · NTB Licensed",
    description:
      "Government-licensed expedition crews equipped with daily oximeter checks, satellite comms, and helicopter rescue support.",
    image: "/images/booking/climbers-rope-ridge.jpg",
    alt: "Mountaineers climbing together along a steep snow ridge",
    icon: ShieldCheck,
  },
  {
    id: "endless-trails",
    title: "ENDLESS TRAILS",
    badge: "Nepal · Tibet · Bhutan",
    description:
      "From Everest and Annapurna sanctuaries to sacred Kailash, Upper Mustang, Manaslu, and hidden Himalayan valleys.",
    image: "/images/trips/everest.jpg",
    alt: "Himalayan prayer flags overlooking Mount Everest and Ama Dablam",
    icon: Compass,
  },
];

// Fan transforms by relative stack depth (0 = front card, 1..3 = fanned wider behind)
const STACK_POSE: Record<
  number,
  {
    rotate: number;
    x: number;
    y: number;
    scale: number;
    opacity: number;
    backBg: string;
  }
> = {
  0: { rotate: 0, x: 0, y: 0, scale: 1, opacity: 1, backBg: "bg-white" },
  1: { rotate: -9.5, x: -42, y: 10, scale: 0.95, opacity: 0.97, backBg: "bg-[#F4F9F6]" },
  2: { rotate: 9.5, x: 42, y: 16, scale: 0.9, opacity: 0.92, backBg: "bg-[#F4F9F6]" },
  3: { rotate: -14.5, x: -58, y: 22, scale: 0.85, opacity: 0.85, backBg: "bg-[#DCE9E1]" },
};

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export default function AboutMosaicGrid() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const total = PILLAR_CARDS.length;

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const cycleTo = useCallback(
    (nextIdx: number) => {
      if (exitingIndex !== null || nextIdx === activeIndex) return;
      setExitingIndex(activeIndex);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setActiveIndex(nextIdx);
        setExitingIndex(null);
      }, 220);
    },
    [activeIndex, exitingIndex]
  );

  const handleNext = useCallback(
    () => cycleTo((activeIndex + 1) % total),
    [activeIndex, cycleTo, total]
  );
  const handlePrev = useCallback(
    () => cycleTo((activeIndex - 1 + total) % total),
    [activeIndex, cycleTo, total]
  );

  // Continuously auto-switch cards every 3.5s regardless of cursor position
  useEffect(() => {
    if (reducedMotion || exitingIndex !== null) return;
    const intervalId = window.setInterval(() => {
      handleNext();
    }, 3500);
    return () => window.clearInterval(intervalId);
  }, [reducedMotion, exitingIndex, handleNext]);

  return (
    <div className="flex flex-col items-center py-3 sm:py-5 px-6 sm:px-16">
      {/* Fanned Card Deck Stage */}
      <div className="relative mx-auto w-full max-w-[270px] sm:max-w-[340px] h-[360px] sm:h-[435px] select-none">
        {PILLAR_CARDS.map((card, idx) => {
          const depth = (idx - activeIndex + total) % total;
          const isFront = depth === 0;
          const isExiting = exitingIndex === idx;
          const pose = STACK_POSE[depth] ?? STACK_POSE[3];
          const Icon = card.icon;

          const transform = isExiting
            ? "translate3d(-38px, 28px, 0) rotate(-14deg) scale(0.92)"
            : `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.rotate}deg) scale(${pose.scale})`;

          return (
            <div
              key={card.id}
              role={isFront ? "button" : undefined}
              tabIndex={isFront ? 0 : -1}
              aria-hidden={!isFront}
              aria-label={
                isFront
                  ? `${card.title} — Click to view next pillar (${idx + 1} of ${total})`
                  : undefined
              }
              onClick={isFront ? handleNext : undefined}
              onKeyDown={
                isFront
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleNext();
                      } else if (e.key === "ArrowRight") {
                        e.preventDefault();
                        handleNext();
                      } else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        handlePrev();
                      }
                    }
                  : undefined
              }
              style={{
                zIndex: isExiting ? 5 : total - depth,
                transform,
                opacity: isExiting ? 0 : pose.opacity,
                transition:
                  "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
              }}
              className={`group absolute inset-0 rounded-[22px] border p-5 sm:p-6 flex flex-col justify-between shadow-[0_22px_50px_-22px_rgba(30,25,21,0.22)] ${
                isFront
                  ? "cursor-pointer border-[#DCE9E1] border-t-[3.5px] border-t-[#F47716] bg-gradient-to-b from-[#ffffff] via-[#F8FBF9] to-[#F4F9F6] hover:border-[#F47716] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F47716]"
                  : `pointer-events-none border-[#DCE9E1] ${pose.backBg}`
              }`}
            >
              {/* Top Icon + Action Circle */}
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F9F6] text-[#F47716]">
                  <Icon className="h-4.5 w-4.5 stroke-[1.9]" aria-hidden="true" />
                </span>

                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 ${
                    isFront
                      ? "bg-[#F47716] text-white group-hover:bg-[#C94E12]"
                      : "bg-[#F4F9F6] text-[#6b6258]"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                </span>
              </div>

              {/* Bold Center Heading */}
              <h3 className="mt-3 text-center font-heading font-extrabold uppercase text-[21px] sm:text-[24px] tracking-[0.02em] text-[#1e1915] leading-tight">
                {card.title}
              </h3>

              {/* Framed Expedition Photo + Pill Badge */}
              <div className="relative mt-3.5 aspect-[16/10] w-full overflow-hidden rounded-[13px] border border-[#DCE9E1] bg-[#F4F9F6]">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(min-width: 1024px) 340px, 85vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                />
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 px-3 py-1 text-[10.5px] font-semibold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F47716]" />
                  {card.badge}
                </span>
              </div>

              {/* Concise Description */}
              <p className="mt-3.5 text-center text-[12px] sm:text-[12.5px] leading-[1.6] text-[#4a423a] line-clamp-3">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Compact Deck Controls */}
      <div className="mt-7 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous pillar card"
          className="h-9 w-9 rounded-full border border-[#DCE9E1] bg-white hover:border-[#F47716] hover:bg-[#F4F9F6] text-[#1e1915] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose pillar">
          {PILLAR_CARDS.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={card.title}
                onClick={() => cycleTo(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? "w-6 bg-[#F47716]"
                    : "w-2 bg-[#DCE9E1] hover:bg-[#F47716]/60"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next pillar card"
          className="h-9 w-9 rounded-full border border-[#DCE9E1] bg-white hover:border-[#F47716] hover:bg-[#F4F9F6] text-[#1e1915] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
