"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export interface LanguageOption {
  code: string;
  short: string;
  native: string;
  english: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: "en", short: "EN", native: "English", english: "English" },
  { code: "ne", short: "NE", native: "नेपाली", english: "Nepali" },
  { code: "hi", short: "HI", native: "हिन्दी", english: "Hindi" },
  { code: "fr", short: "FR", native: "Français", english: "French" },
  { code: "de", short: "DE", native: "Deutsch", english: "German" },
  { code: "es", short: "ES", native: "Español", english: "Spanish" },
  { code: "ja", short: "JA", native: "日本語", english: "Japanese" },
  { code: "zh-CN", short: "ZH", native: "中文", english: "Chinese" },
];

const LANG_STORAGE_KEY = "mt_lang";
const LANG_EVENT = "mt-lang-change";
const LOAD_SCRIPT_EVENT = "mt-load-google-translate";
const GOOGLE_SCRIPT_ID = "mt-google-translate-script";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: {
          new (
            options: {
              pageLanguage: string;
              includedLanguages: string;
              autoDisplay: boolean;
            },
            elementId: string
          ): unknown;
        };
      };
    };
  }
}

function readGoogTransCookie(): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith("googtrans=")) {
      const val = decodeURIComponent(trimmed.slice("googtrans=".length));
      const match = val.match(/^\/[^/]+\/([^/]+)$/);
      if (match?.[1]) return match[1];
    }
  }
  return null;
}

function readActiveLanguageCode(): string {
  const fromCookie = readGoogTransCookie();
  if (fromCookie && LANGUAGE_OPTIONS.some((l) => l.code === fromCookie)) {
    return fromCookie;
  }
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && LANGUAGE_OPTIONS.some((l) => l.code === stored)) {
      return stored;
    }
  } catch {
    // Ignore storage failures
  }
  return "en";
}

function writeGoogTransCookie(targetLang: string) {
  if (typeof document === "undefined") return;
  const hostname = window.location.hostname;
  const isLocal =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname);

  if (targetLang === "en") {
    document.cookie =
      "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
    if (!isLocal && hostname.includes(".")) {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${hostname}; SameSite=Lax`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${hostname}; SameSite=Lax`;
    }
    return;
  }

  const value = `/en/${targetLang}`;
  document.cookie = `googtrans=${value}; path=/; SameSite=Lax`;
  if (!isLocal && hostname.includes(".")) {
    document.cookie = `googtrans=${value}; path=/; domain=.${hostname}; SameSite=Lax`;
  }
}

function subscribeLang(callback: () => void) {
  window.addEventListener(LANG_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(LANG_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getLangSnapshot(): string {
  return readActiveLanguageCode();
}

function getLangServerSnapshot(): string {
  return "en";
}

function injectGoogleTranslateScript() {
  if (typeof document === "undefined") return;
  if (document.getElementById(GOOGLE_SCRIPT_ID)) return;

  window.googleTranslateElementInit = () => {
    const TranslateElement = window.google?.translate?.TranslateElement;
    if (!TranslateElement) return;
    const target = document.getElementById("google_translate_element");
    if (!target || target.childElementCount > 0) return;

    new TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: LANGUAGE_OPTIONS.map((l) => l.code).join(","),
        autoDisplay: false,
      },
      "google_translate_element"
    );
  };

  const script = document.createElement("script");
  script.id = GOOGLE_SCRIPT_ID;
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);
}

export function GoogleTranslateEngine() {
  useEffect(() => {
    if (readActiveLanguageCode() !== "en") {
      injectGoogleTranslateScript();
    }

    const onLoadDemand = () => injectGoogleTranslateScript();
    window.addEventListener(LOAD_SCRIPT_EVENT, onLoadDemand);
    return () => window.removeEventListener(LOAD_SCRIPT_EVENT, onLoadDemand);
  }, []);

  return (
    <div
      id="google_translate_element"
      className="hidden"
      aria-hidden="true"
    />
  );
}

export function LanguageSwitcher({
  variant = "topbar",
  isSolid = true,
  forceClose = false,
}: {
  variant?: "topbar" | "nav" | "mobile";
  isSolid?: boolean;
  forceClose?: boolean;
}) {
  const activeCode = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getLangServerSnapshot
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const retryTimerRef = useRef<number | null>(null);

  const isDropdownOpen = open && !forceClose;
  const activeOption =
    LANGUAGE_OPTIONS.find((l) => l.code === activeCode) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isDropdownOpen]);

  const selectLanguage = (code: string) => {
    setOpen(false);
    writeGoogTransCookie(code);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // Ignore storage failures
    }
    window.dispatchEvent(new Event(LANG_EVENT));

    if (code === "en") {
      window.location.reload();
      return;
    }

    window.dispatchEvent(new Event(LOAD_SCRIPT_EVENT));

    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
    }

    let attempts = 0;
    const applyCombo = () => {
      const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
      if (combo) {
        combo.value = code;
        combo.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      attempts += 1;
      if (attempts < 25) {
        retryTimerRef.current = window.setTimeout(applyCombo, 100);
      } else {
        window.location.reload();
      }
    };

    applyCombo();
  };

  if (variant === "mobile") {
    return (
      <div className="notranslate rounded-[12px] border border-[#DCE9E1] bg-white p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#138443]">
            <Globe className="h-4 w-4 text-[#F47716] shrink-0" aria-hidden="true" />
            <span>Language</span>
          </span>
          <span className="text-xs font-semibold text-[#4a423a]">
            {activeOption.short} · {activeOption.native}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {LANGUAGE_OPTIONS.map((lang) => {
            const selected = lang.code === activeOption.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => selectLanguage(lang.code)}
                className={`flex items-center justify-between gap-1.5 rounded-[8px] border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? "border-[#138443] bg-[#F4F9F6] text-[#138443] font-semibold"
                    : "border-[#DCE9E1] bg-white text-[#1e1915] hover:border-[#F47716]"
                }`}
              >
                <span className="truncate">
                  {lang.short} · {lang.native}
                </span>
                {selected && (
                  <Check className="h-3.5 w-3.5 text-[#138443] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isNavVariant = variant === "nav";

  return (
    <div
      ref={containerRef}
      className="notranslate relative inline-flex items-center gap-2"
    >
      {!isNavVariant && (
        <Globe
          className="h-4 w-4 text-[#FFE0B5] shrink-0"
          aria-hidden="true"
        />
      )}

      <button
        type="button"
        onClick={() => {
          window.dispatchEvent(new Event(LOAD_SCRIPT_EVENT));
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={isDropdownOpen}
        aria-label="Select website language"
        className={
          isNavVariant
            ? `inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                !isSolid
                  ? "border border-white/25 bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm"
                  : "border border-[#DCE9E1] bg-white hover:bg-[#FFF6EE] hover:border-[#F47716] text-[#1e1915] hover:text-[#C94E12]"
              }`
            : "inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/12 hover:bg-white/20 px-3 py-1 text-[11.5px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
        }
      >
        {isNavVariant && (
          <Globe
            className={`h-3.5 w-3.5 shrink-0 ${
              !isSolid ? "text-[#FFAD5C]" : "text-[#F47716]"
            }`}
            aria-hidden="true"
          />
        )}
        <span>
          {isNavVariant
            ? activeOption.short
            : `${activeOption.short} · ${activeOption.native}`}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${
            isNavVariant
              ? !isSolid
                ? "text-white/80"
                : "text-[#6b6258]"
              : "text-white/90"
          } ${isDropdownOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isDropdownOpen && (
        <div
          role="listbox"
          aria-label="Available languages"
          className="absolute right-0 top-[calc(100%+8px)] z-[70] w-52 rounded-[14px] border border-[#DCE9E1] bg-white p-1.5 shadow-[0_20px_50px_-16px_rgba(7,36,19,0.28)]"
        >
          {LANGUAGE_OPTIONS.map((lang) => {
            const selected = lang.code === activeOption.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectLanguage(lang.code)}
                className={`w-full flex items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#F4F9F6] text-[#138443] font-semibold"
                    : "text-[#1e1915] hover:bg-[#FFF6EE] hover:text-[#C94E12]"
                }`}
              >
                <span className="truncate">
                  <span className="font-bold mr-1.5">{lang.short}</span>·{" "}
                  <span className="ml-1">{lang.native}</span>
                </span>
                {selected && (
                  <Check className="h-3.5 w-3.5 text-[#138443] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
