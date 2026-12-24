"use client";

import Image from "next/image";

interface MundumSealTransitionProps {
  progress: number;
  statusLabel: string;
  fading?: boolean;
  interactive?: boolean;
  onDismiss?: () => void;
  ariaLabel: string;
  zIndexClass?: string;
}

const SEAL_RADIUS = 72;
const SEAL_CIRCUMFERENCE = 2 * Math.PI * SEAL_RADIUS;

export function MundumSealTransition({
  progress,
  statusLabel,
  fading = false,
  interactive = false,
  onDismiss,
  ariaLabel,
  zIndexClass = "z-[10000]",
}: MundumSealTransitionProps) {
  const clamped = Math.max(0, Math.min(100, progress));
  const pct = Math.round(clamped);
  const strokeOffset = SEAL_CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
      onClick={interactive ? onDismiss : undefined}
      className={`fixed inset-0 ${zIndexClass} select-none flex items-center justify-center overflow-hidden bg-[#eaf6ef] transition-opacity duration-300 ease-out ${
        interactive ? "cursor-pointer" : "pointer-events-none"
      } ${fading ? "opacity-0 pointer-events-none" : "opacity-100"}`}
    >
      <style>{`
        @keyframes mt-compass-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes mt-seal-ripple {
          0%, 100% { transform: scale(0.96); opacity: 0.45; }
          50% { transform: scale(1.06); opacity: 0.85; }
        }
        .mt-compass-ring {
          animation: mt-compass-spin 18s linear infinite;
        }
        .mt-seal-ripple {
          animation: mt-seal-ripple 3s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .mt-compass-ring,
          .mt-seal-ripple {
            animation: none !important;
          }
        }
      `}</style>

      {/* Subtle Warm Radial Glow + Architectural Concentric Ripples */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(212,148,58,0.11) 0%, rgba(20,94,53,0.04) 42%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="mt-seal-ripple pointer-events-none absolute h-[340px] w-[340px] sm:h-[420px] sm:w-[420px] rounded-full border border-[#cde4d6]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[480px] w-[480px] sm:h-[580px] sm:w-[580px] rounded-full border border-[#cde4d6]/55"
      />

      {/* Top Brand Progress Thread */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] bg-[#cde4d6]/70 overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#1b564a] via-[#d4943a] to-[#1b564a] transition-[width] duration-75 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>

      {/* Centerpiece: Mundum Lotus Compass Seal */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="relative flex h-[176px] w-[176px] sm:h-[192px] sm:w-[192px] items-center justify-center">
          {/* Outer Rotating Emerald Dashed Compass Ring */}
          <svg
            viewBox="0 0 180 180"
            aria-hidden="true"
            className="mt-compass-ring absolute inset-0 h-full w-full text-[#1b564a]/35"
          >
            <circle
              cx="90"
              cy="90"
              r="85"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 6"
            />
            <line x1="90" y1="1" x2="90" y2="9" stroke="#d4943a" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="90" y1="171" x2="90" y2="179" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="1" y1="90" x2="9" y2="90" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="171" y1="90" x2="179" y2="90" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>

          {/* Animated Warm Marigold Progress Arc */}
          <svg
            viewBox="0 0 164 164"
            aria-hidden="true"
            className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] -rotate-90"
          >
            <circle
              cx="82"
              cy="82"
              r={SEAL_RADIUS}
              fill="none"
              stroke="#cde4d6"
              strokeWidth="2.5"
            />
            <circle
              cx="82"
              cy="82"
              r={SEAL_RADIUS}
              fill="none"
              stroke="#d4943a"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={SEAL_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          {/* Inner Pure Ivory Medallion Framing Lotus Emblem */}
          <div className="relative z-10 flex h-[118px] w-[118px] sm:h-[128px] sm:w-[128px] items-center justify-center rounded-full bg-[#f7fcf9] border border-[#cde4d6] shadow-[0_14px_34px_-14px_rgba(20,94,53,0.22)]">
            <Image
              src="/images/mundum_mark.png"
              alt="Mundum Travels"
              width={92}
              height={60}
              priority
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>
        </div>

        {/* Brand Wordmark Lockup */}
        <div className="mt-6 flex flex-col items-center">
          <p className="font-heading font-extrabold uppercase text-[20px] sm:text-[23px] tracking-[0.06em] leading-none">
            <span className="text-[#1b564a]">Mundum </span>
            <span className="text-[#d4943a]">Travels</span>
          </p>
          <p className="mt-1.5 text-[12px] sm:text-[13px] font-semibold text-[#b3751e] tracking-[0.04em]">
            मुन्दुम ट्राभल्स
          </p>
        </div>

        {/* Route / Loading Status Pill */}
        <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-[#cde4d6] bg-[#f7fcf9] px-4 py-1.5 shadow-[0_6px_18px_-10px_rgba(30,25,21,0.16)]">
          <span className="h-2 w-2 rounded-full bg-[#1b564a]" />
          <span className="text-[12px] sm:text-[13px] font-medium text-[#4a423a] max-w-[230px] truncate">
            {statusLabel}
          </span>
          <span className="h-3.5 w-px bg-[#cde4d6]" />
          <span className="font-heading text-[12px] font-bold text-[#d4943a] tabular-nums">
            {pct}%
          </span>
        </div>
      </div>

      {interactive && onDismiss && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          className="absolute bottom-6 right-6 z-20 rounded-full border border-[#cde4d6] bg-[#f7fcf9] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4a423a] hover:border-[#d4943a] hover:text-[#1b564a] transition-colors sm:bottom-8 sm:right-10 cursor-pointer"
        >
          Skip
        </button>
      )}
    </div>
  );
}
