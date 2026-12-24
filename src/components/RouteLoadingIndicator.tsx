"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MundumSealTransition } from "@/components/site/MundumSealTransition";

const DURATION = 460;

function formatDestinationLabel(href: string): string {
  const clean = href.split("?")[0]?.split("#")[0] || "/";
  const segments = clean.split("/").filter(Boolean);
  const tail = segments[segments.length - 1];
  if (!tail) return "Opening Home";
  const words = tail
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return `Opening ${words.join(" ")}`;
}

/**
 * Dedicated Mundum Travels route transition overlay with Warm Sandstone
 * Lotus Compass Seal and smooth progress feedback.
 */
export default function RouteLoadingIndicator() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const [targetLabel, setTargetLabel] = useState("Opening trail");

  const rafRef = useRef(0);
  const exitTimerRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = 0;
    }
  }, []);

  const startTransit = useCallback(
    (label: string) => {
      clearTimers();

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reducedMotion ? 160 : DURATION;

      setTargetLabel(label);
      setActive(true);
      setFading(false);
      setProgress(0);

      const start = performance.now();

      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(elapsed / duration, 1);
        const eased =
          t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        setProgress(eased * 100);

        if (t >= 1) {
          setFading(true);
          exitTimerRef.current = window.setTimeout(() => {
            setActive(false);
            setFading(false);
            setProgress(0);
            exitTimerRef.current = 0;
          }, 220);
        } else {
          rafRef.current = window.requestAnimationFrame(tick);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [clearTimers]
  );

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (!target) return;
      if (
        target.hasAttribute("data-launch-reload") ||
        target.closest("[data-launch-reload]")
      ) {
        return;
      }
      const href = target.getAttribute("href");
      if (
        href &&
        href.startsWith("/") &&
        !href.startsWith("//") &&
        !href.startsWith("/#") &&
        !target.getAttribute("download") &&
        target.getAttribute("target") !== "_blank" &&
        href !== pathname
      ) {
        startTransit(formatDestinationLabel(href));
      }
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [pathname, startTransit]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  if (!active) return null;

  const pct = Math.round(progress);

  return (
    <MundumSealTransition
      progress={progress}
      statusLabel={targetLabel}
      fading={fading}
      ariaLabel={`Navigating, ${pct} percent`}
      zIndexClass="z-[10000]"
    />
  );
}
