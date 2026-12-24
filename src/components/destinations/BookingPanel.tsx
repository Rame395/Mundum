"use client";

import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Mail,
  Minus,
  Mountain,
  PenLine,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { TripDTO } from "@/lib/types";
import { bookingTotal, clampTravellers, formatPriceUsd, formatUsd, nprToUsd } from "@/lib/booking";
import { formatPriceTierLabel, resolveTierPrice } from "@/lib/weather-locations";
import {
  getStoredUtmParams,
  trackBeginBooking,
  trackCompleteBooking,
  trackGenerateLead,
  trackWhatsAppClick,
} from "@/lib/analytics";

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.85 11.85 0 0 0 5.73 1.46h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const emptySubscribe = () => () => {};
let cachedClientDay: string | null = null;

function getClientDaySnapshot(): string {
  if (!cachedClientDay) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    cachedClientDay = `${y}-${m}-${d}`;
  }
  return cachedClientDay;
}

function getServerDaySnapshot(): string | null {
  return null;
}

function toIsoDate(year: number, month0: number, day: number): string {
  return `${year}-${String(month0 + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIsoParts(iso: string): { year: number; month0: number; day: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return {
    year: y || 2026,
    month0: (m || 1) - 1,
    day: d || 1,
  };
}

function fmtDisplayDate(iso: string): string {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(year, month0, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toUtcDate(iso: string): Date {
  const { year, month0, day } = parseIsoParts(iso);
  return new Date(Date.UTC(year, month0, day));
}

export function BookingPanel({
  trip,
  whatsappNumber,
  requestedDeparture,
  onDownloadPdf,
  isGeneratingPdf = false,
}: {
  trip: TripDTO;
  whatsappNumber?: string;
  requestedDeparture?: { isoDate: string; token: number } | null;
  onDownloadPdf?: () => void;
  isGeneratingPdf?: boolean;
}) {
  return (
    <BookingPanelInner
      key={`${trip.slug}|${requestedDeparture?.token ?? 0}`}
      trip={trip}
      whatsappNumber={whatsappNumber}
      initialSelectedDateIso={requestedDeparture?.isoDate ?? null}
      onDownloadPdf={onDownloadPdf}
      isGeneratingPdf={isGeneratingPdf}
    />
  );
}

function BookingPanelInner({
  trip,
  whatsappNumber,
  initialSelectedDateIso,
  onDownloadPdf,
  isGeneratingPdf,
}: {
  trip: TripDTO;
  whatsappNumber?: string;
  initialSelectedDateIso: string | null;
  onDownloadPdf?: () => void;
  isGeneratingPdf?: boolean;
}) {
  const clientDay = useSyncExternalStore(
    emptySubscribe,
    getClientDaySnapshot,
    getServerDaySnapshot
  );

  const todayIso = clientDay ?? "2026-01-01";
  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const dbDepartures = useMemo(() => {
    return (trip.departures || [])
      .filter((d) => d.status !== "CANCELLED" && d.status !== "SOLD_OUT")
      .map((d) => ({
        id: d.id,
        isoDate: d.startDate.slice(0, 10),
        priceOverride: d.priceOverride ?? null,
      }));
  }, [trip.departures]);

  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(
    initialSelectedDateIso
  );
  const activeDateIso = selectedDateIso ?? clientDay;
  const initialCalendarParts = initialSelectedDateIso
    ? parseIsoParts(initialSelectedDateIso)
    : todayParts;

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [discountsOpen, setDiscountsOpen] = useState(true);
  const [viewYear, setViewYear] = useState<number>(
    () => initialCalendarParts.year
  );
  const [viewMonth, setViewMonth] = useState<number>(
    () => initialCalendarParts.month0
  );
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  const maxGroupCapacity = useMemo(
    () =>
      Math.max(
        trip.groupMax,
        ...(trip.priceTiers || []).map((t) => t.maxGroup)
      ),
    [trip.groupMax, trip.priceTiers]
  );

  const [travellers, setTravellers] = useState(() =>
    clampTravellers(1, maxGroupCapacity)
  );
  const [step, setStep] = useState<
    "quote" | "details" | "inquiry" | "done" | "inquiry_done"
  >("quote");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
    website: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [confirmedTotal, setConfirmedTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!calendarOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        calendarContainerRef.current &&
        !calendarContainerRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [calendarOpen]);

  const matchedDeparture = activeDateIso
    ? dbDepartures.find((d) => d.isoDate === activeDateIso) ?? null
    : null;
  const tierResult = useMemo(
    () => resolveTierPrice(trip.price, trip.priceTiers || [], travellers),
    [trip.price, trip.priceTiers, travellers]
  );
  const activeUnitPrice = matchedDeparture?.priceOverride
    ? nprToUsd(matchedDeparture.priceOverride)
    : nprToUsd(
        tierResult.price,
        tierResult.priceUsd ?? (tierResult.matchedTier ? null : trip.priceUsd)
      );
  const hasGroupDiscount =
    !matchedDeparture?.priceOverride &&
    Boolean(tierResult.matchedTier) &&
    tierResult.price < trip.price;
  const total = bookingTotal(activeUnitPrice, travellers, maxGroupCapacity);

  const minYear = todayParts.year;
  const maxYear = todayParts.year + 3;
  const yearOptions = useMemo(
    () => [minYear, minYear + 1, minYear + 2, maxYear],
    [minYear, maxYear]
  );

  const isPrevMonthDisabled =
    viewYear < minYear ||
    (viewYear === minYear && viewMonth <= todayParts.month0);
  const isNextMonthDisabled =
    viewYear > maxYear || (viewYear === maxYear && viewMonth >= 11);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const cleanWhatsapp = useMemo(() => {
    const raw = (whatsappNumber || "").replace(/[^0-9]/g, "");
    if (!raw || raw === "9779800000000") return "61426378149";
    return raw;
  }, [whatsappNumber]);

  const formattedSelectedDate = activeDateIso
    ? fmtDisplayDate(activeDateIso)
    : "Flexible date";

  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Hi Mundum Travels, I have a question about ${trip.name}.`
  )}`;

  const whatsappBookHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Namaste Mundum Travels! I'd like to book this trip:\n• Trip: ${trip.name} (${trip.days} ${trip.days === 1 ? "Day" : "Days"})\n• Preferred Date: ${formattedSelectedDate}\n• Travellers: ${travellers}\n• Rate: ${formatUsd(activeUnitPrice)} per person\n• Estimated Total: ${formatUsd(total)}\n\nPlease share availability & next steps.`
  )}`;

  const whatsappRefHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Namaste Mundum Travels! I just submitted ${
      step === "inquiry_done" ? "an enquiry" : "a reservation request"
    } (Ref: ${reference}).\n• Name: ${form.name.trim()}\n• Trip: ${trip.name}\n• Date: ${formattedSelectedDate}\n• Travellers: ${travellers}${
      step === "done"
        ? `\n• Estimated Total: ${formatUsd(confirmedTotal ?? total)}`
        : ""
    }`
  )}`;

  const handleToggleCalendar = () => {
    if (!calendarOpen) {
      const targetIso = activeDateIso ?? todayIso;
      const parts = parseIsoParts(targetIso);
      setViewYear(parts.year);
      setViewMonth(parts.month0);
    }
    setCalendarOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isNextMonthDisabled) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (nextYear: number) => {
    setViewYear(nextYear);
    if (nextYear === minYear && viewMonth < todayParts.month0) {
      setViewMonth(todayParts.month0);
    }
  };

  const handleProceedToDetails = () => {
    if (!activeDateIso) return;
    setCalendarOpen(false);
    trackBeginBooking({
      slug: trip.slug,
      name: trip.name,
      totalAmount: total,
      travellers,
    });
    setErrors({});
    setSubmitError("");
    setStep("details");
  };

  const handleOpenInquiry = () => {
    setCalendarOpen(false);
    setErrors({});
    setSubmitError("");
    setStep("inquiry");
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name || form.name.trim().length < 2) {
      errs.name = "Please enter your full name";
    }
    if (
      !form.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errs.email = "Please enter a valid email address";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitError("");
    setSubmitting(true);

    const chosenUtcDate = activeDateIso ? toUtcDate(activeDateIso) : null;

    try {
      const utm = getStoredUtmParams();
      if (step === "inquiry") {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "TRIP_INQUIRY",
            fullName: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || null,
            whatsapp: form.phone.trim() || null,
            routeName: trip.name,
            tripSlug: trip.slug,
            preferredDate: chosenUtcDate ? chosenUtcDate.toISOString() : null,
            groupSize: travellers,
            message: form.notes.trim() || null,
            sourcePage: `/destinations/${trip.slug}`,
            website: form.website,
            ...utm,
          }),
        });

        const json = (await res.json()) as {
          ok: boolean;
          reference?: string;
          error?: string;
        };

        if (!res.ok || !json.ok || !json.reference) {
          setSubmitError(
            json.error || "Unable to send your enquiry right now."
          );
          return;
        }

        setReference(json.reference);
        trackGenerateLead({
          leadType: "trip_inquiry",
          interest: trip.name,
          sourcePage: `/destinations/${trip.slug}`,
        });
        setStep("inquiry_done");
        return;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug: trip.slug,
          departureId: matchedDeparture?.id ?? null,
          departureDate: chosenUtcDate ? chosenUtcDate.toISOString() : null,
          isCustomDate: !matchedDeparture,
          travellers,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          notes: form.notes.trim() || null,
          sourcePage: `/destinations/${trip.slug}`,
          website: form.website,
          ...utm,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        totalAmount?: number;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.reference) {
        setSubmitError(
          json.error || "Unable to complete reservation request right now."
        );
        return;
      }

      const finalTotal = json.totalAmount ?? total;
      setReference(json.reference);
      setConfirmedTotal(finalTotal);
      trackCompleteBooking({
        reference: json.reference,
        tripSlug: trip.slug,
        tripName: trip.name,
        totalAmount: finalTotal,
        travellers,
      });
      setStep("done");
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="book"
      className="scroll-mt-24 rounded-[16px] border border-[#cde4d6] bg-white shadow-[0_14px_38px_-18px_rgba(27,86,74,0.22)] text-[#1e1915] font-sans overflow-visible"
    >
      {/* Top Mint Price Header matching Reference */}
      <div className="rounded-t-[16px] px-5 sm:px-6 pt-5 pb-4 bg-[#eaf6ef]/80 border-b border-[#cde4d6]">
        <p className="text-xs font-medium text-[#4a423a]">Price from</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-heading text-[28px] font-extrabold text-[#1e1915] tabular-nums tracking-tight leading-none">
            US{formatUsd(activeUnitPrice)}
          </span>
          <span className="text-xs font-medium text-[#6b6258]">
            / {trip.days} {trip.days === 1 ? "Day" : "Days"}
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-[#4a423a]">
          <Users className="h-4 w-4 text-[#d4943a] shrink-0" />
          <span>Price varies by group size</span>
        </div>
      </div>

      {step === "quote" && (
        <div>
          {/* Collapsible Group Discount Price Drawer */}
          <div className="bg-[#fdf6eb]/85 border-b border-[#e7cfa8]/80">
            <button
              type="button"
              onClick={() => setDiscountsOpen((v) => !v)}
              aria-expanded={discountsOpen}
              className="w-full px-5 sm:px-6 py-3 flex items-center justify-between text-xs sm:text-[13px] font-bold text-[#1e1915] cursor-pointer"
            >
              <span>Group Discount Price</span>
              <span className="text-[#4a423a] font-bold text-base leading-none">
                {discountsOpen ? "−" : "+"}
              </span>
            </button>

            {discountsOpen && (
              <div className="px-5 sm:px-6 pb-3 divide-y divide-[#e7cfa8]/60 text-xs">
                {trip.priceTiers && trip.priceTiers.length > 0 ? (
                  trip.priceTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="py-2 flex items-center justify-between gap-3"
                    >
                      <span className="font-medium text-[#4a423a]">
                        {formatPriceTierLabel(tier)}
                      </span>
                      <span className="font-semibold text-[#1e1915] tabular-nums">
                        US{formatPriceUsd(tier.price, tier.priceUsd)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-2 flex items-center justify-between gap-3">
                    <span className="font-medium text-[#4a423a]">
                      1 – {maxGroupCapacity} pax
                    </span>
                    <span className="font-semibold text-[#1e1915] tabular-nums">
                      US{formatPriceUsd(trip.price, trip.priceUsd)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-4">
          {/* Departure Date Calendar Picker */}
          <div ref={calendarContainerRef} className="relative">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="booking-departure-trigger"
                className="text-xs font-semibold text-[#4a423a]"
              >
                Preferred Departure Date
              </label>
              <span className="text-[11px] font-medium text-[#6b6258]">
                Flexible dates
              </span>
            </div>
            <button
              id="booking-departure-trigger"
              type="button"
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              onClick={handleToggleCalendar}
              className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1e1915] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                calendarOpen
                  ? "border-[#208048] ring-2 ring-[#208048]/15"
                  : "border-[#cde4d6] hover:border-[#208048]/60"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#eaf6ef] text-[#208048] shrink-0">
                  <Calendar className="h-4 w-4" />
                </span>
                <span className="truncate">
                  {activeDateIso ? fmtDisplayDate(activeDateIso) : "Select date"}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#57534d] shrink-0 transition-transform duration-150 ${
                  calendarOpen ? "rotate-180 text-[#208048]" : ""
                }`}
              />
            </button>

            {calendarOpen && (
              <div
                role="dialog"
                aria-label="Choose departure date"
                className="absolute left-0 top-full mt-2 z-50 w-[296px] max-w-full rounded-[14px] border border-[#cde4d6] bg-white p-4 shadow-[0_18px_42px_-12px_rgba(27,86,74,0.22)]"
              >
                {/* Calendar Month / Year Header */}
                <div className="flex items-center justify-between gap-1.5 mb-3">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={isPrevMonthDisabled}
                    aria-label="Previous month"
                    className="grid h-8 w-8 place-items-center rounded-full text-[#4a423a] hover:bg-[#eaf6ef] hover:text-[#208048] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    <select
                      aria-label="Month"
                      value={viewMonth}
                      onChange={(e) => setViewMonth(Number(e.target.value))}
                      className="rounded-[8px] border border-transparent bg-transparent px-1.5 py-1 text-sm font-semibold text-[#1e1915] hover:bg-[#eaf6ef] focus:border-[#208048] focus:outline-none cursor-pointer"
                    >
                      {MONTH_NAMES.map((name, idx) => {
                        const isPastMonth =
                          viewYear === minYear && idx < todayParts.month0;
                        return (
                          <option
                            key={name}
                            value={idx}
                            disabled={isPastMonth}
                          >
                            {name}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      aria-label="Year"
                      value={viewYear}
                      onChange={(e) => handleYearChange(Number(e.target.value))}
                      className="rounded-[8px] border border-transparent bg-transparent px-1.5 py-1 text-sm font-semibold text-[#1e1915] hover:bg-[#eaf6ef] focus:border-[#208048] focus:outline-none cursor-pointer tabular-nums"
                    >
                      {yearOptions.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={isNextMonthDisabled}
                    aria-label="Next month"
                    className="grid h-8 w-8 place-items-center rounded-full text-[#4a423a] hover:bg-[#eaf6ef] hover:text-[#208048] disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Weekday Row */}
                <div className="grid grid-cols-7 gap-y-1 text-center mb-1.5">
                  {WEEKDAYS.map((wd) => (
                    <span
                      key={wd}
                      className="text-xs font-semibold text-[#374151] py-1"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-y-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <span key={`empty-${idx}`} className="h-9" />;
                    }
                    const isPast = Boolean(clientDay && cell.iso < todayIso);
                    const isSelected = cell.iso === activeDateIso;
                    const isToday = Boolean(clientDay && cell.iso === todayIso);

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={isPast}
                        onClick={() => {
                          setSelectedDateIso(cell.iso);
                          setCalendarOpen(false);
                        }}
                        aria-label={fmtDisplayDate(cell.iso)}
                        aria-pressed={isSelected}
                        className={`h-9 w-9 mx-auto rounded-full text-sm tabular-nums transition-colors ${
                          isPast
                            ? "text-slate-300 cursor-not-allowed"
                            : isSelected
                            ? "bg-[#208048] text-white font-semibold shadow-xs cursor-pointer"
                            : isToday
                            ? "border border-[#d4943a] text-[#b3751e] font-semibold hover:bg-[#eaf6ef] cursor-pointer"
                            : "text-[#1e1915] font-medium hover:bg-[#eaf6ef] hover:text-[#208048] cursor-pointer"
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Travellers Stepper + Rate Per Person */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-[#1f2937]">
                Travellers
              </span>
              {hasGroupDiscount && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Group discount applied
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center rounded-[12px] border border-[#cde4d6] bg-[#f6fbf8] p-1">
                <button
                  type="button"
                  aria-label="Fewer travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t - 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers <= 1}
                  className="grid h-9 w-9 place-items-center rounded-[8px] bg-white text-[#1e1915] shadow-2xs hover:bg-[#eaf6ef] hover:text-[#208048] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className="w-11 text-center text-sm font-bold text-[#1e1915] tabular-nums"
                  aria-live="polite"
                >
                  {travellers}
                </span>
                <button
                  type="button"
                  aria-label="More travellers"
                  onClick={() =>
                    setTravellers((t) =>
                      clampTravellers(t + 1, maxGroupCapacity)
                    )
                  }
                  disabled={travellers >= maxGroupCapacity}
                  className="grid h-9 w-9 place-items-center rounded-[8px] bg-white text-[#1e1915] shadow-2xs hover:bg-[#eaf6ef] hover:text-[#208048] disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-right">
                <p className="text-xl font-bold text-[#0f172a] tabular-nums leading-tight">
                  {formatUsd(activeUnitPrice)}
                </p>
                <p className="text-xs font-medium text-[#57534d] mt-0.5">
                  Per person
                </p>
              </div>
            </div>
          </div>

          {/* Estimated Total Summary Bar */}
          <div className="rounded-[10px] border border-[#dfeee5] bg-[#f6fbf8] px-3.5 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6258]">
                Est. Total ({travellers} {travellers === 1 ? "pax" : "pax"})
              </p>
              <p className="text-[11px] font-medium text-[#208048] flex items-center gap-1 mt-0.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>No deposit required</span>
              </p>
            </div>
            <span className="font-heading text-xl font-extrabold text-[#1e1915] tabular-nums">
              US{formatUsd(total)}
            </span>
          </div>

          {/* 3 Stacked Reference-Style Action Buttons */}
          <div className="space-y-2.5 pt-0.5">
            <button
              type="button"
              onClick={handleProceedToDetails}
              disabled={!activeDateIso}
              className="flex h-11 w-full items-center justify-center rounded-[8px] bg-[#208048] hover:bg-[#165e36] text-sm font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              Book This Trip
            </button>

            <a
              href={whatsappBookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackWhatsAppClick(`booking_panel_book_${trip.slug}`);
                trackBeginBooking({
                  slug: trip.slug,
                  name: trip.name,
                  totalAmount: total,
                  travellers,
                });
              }}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#13382c] hover:bg-[#1b564a] text-sm font-bold text-white transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366] shrink-0" />
              <span>Book via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleOpenInquiry}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-[#cde4d6] bg-[#eaf6ef] hover:bg-[#d7eee0] text-sm font-bold text-[#1b564a] transition-colors cursor-pointer"
            >
              <Mail className="h-4 w-4 text-[#208048] shrink-0" />
              <span>Send an Inquiry</span>
            </button>
          </div>

          {/* Compact Footer Utility Links: Customize Trip & Download Brochure */}
          <div className="pt-2 border-t border-[#dfeee5] flex items-center justify-between gap-2 text-xs font-medium text-[#4a423a]">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 hover:text-[#208048] transition-colors"
            >
              <PenLine className="h-3.5 w-3.5 text-[#6b6258]" />
              <span>Customize Trip</span>
            </Link>

            {onDownloadPdf ? (
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-1.5 hover:text-[#208048] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#6b6258]" />
                <span>{isGeneratingPdf ? "Generating..." : "Download Brochure"}</span>
              </button>
            ) : (
              <a
                href="#cost"
                className="inline-flex items-center gap-1.5 hover:text-[#208048] transition-colors"
              >
                <Calendar className="h-3.5 w-3.5 text-[#6b6258]" />
                <span>View Cost Details</span>
              </a>
            )}
          </div>
          </div>
        </div>
      )}

      {(step === "details" || step === "inquiry") && (
        <form onSubmit={submitForm} className="p-5 sm:p-6 space-y-4" noValidate>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
          >
            <input
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>
          <div className="rounded-[10px] bg-[#eaf6ef] border border-[#cde4d6] px-3.5 py-2.5 text-xs text-[#1e1915] flex items-center justify-between gap-2">
            <span className="truncate font-semibold">
              {formattedSelectedDate} · {travellers}{" "}
              {travellers === 1 ? "guest" : "guests"}
            </span>
            <span className="font-bold text-[#208048] tabular-nums shrink-0">
              {formatUsd(total)}
            </span>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0f172a]">
              {step === "inquiry"
                ? "Send an email question"
                : "Reserve without online payment"}
            </p>
            <p className="text-xs text-[#57534d] mt-0.5">
              Our Kathmandu desk will confirm directly by email or WhatsApp.
            </p>
          </div>

          {(
            [
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Phone / WhatsApp (optional)", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <input
                type={type}
                placeholder={label}
                aria-label={label}
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-[#1e1915] placeholder:text-[#6b6258] focus:border-[#208048] focus:outline-none focus:ring-2 focus:ring-[#208048]/15 ${
                  errors[key] ? "border-[#ba1a1a]" : "border-[#cde4d6]"
                }`}
              />
              {errors[key] && (
                <p className="mt-1 text-xs text-[#ba1a1a]">{errors[key]}</p>
              )}
            </div>
          ))}

          <textarea
            placeholder={
              step === "inquiry"
                ? "What would you like to know? (dates, custom itinerary, fitness, permits…)"
                : "Any notes? (dietary needs, hotel preference, prior altitude experience…)"
            }
            aria-label="Notes"
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm((f) => ({ ...f, notes: e.target.value }))
            }
            className="w-full resize-none rounded-[10px] border border-[#cde4d6] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] placeholder:text-[#6b6258] focus:border-[#208048] focus:outline-none focus:ring-2 focus:ring-[#208048]/15"
          />

          {submitError && (
            <p className="text-xs text-[#ba1a1a] font-medium">{submitError}</p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setSubmitError("");
                setStep("quote");
              }}
              className="rounded-[10px] border border-[#cde4d6] px-4 py-2.5 text-sm font-semibold text-[#1e1915] hover:bg-[#f6fbf8] cursor-pointer transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-[10px] bg-[#208048] hover:bg-[#165e36] py-2.5 text-sm font-semibold text-white shadow-xs cursor-pointer transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Sending..."
                : step === "inquiry"
                ? "Send Enquiry"
                : "Submit Reservation"}
            </button>
          </div>
        </form>
      )}

      {(step === "done" || step === "inquiry_done") && (
        <div className="p-5 sm:p-6 text-center space-y-3.5">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-xs">
            <Check className="h-6 w-6" />
          </div>
          <h3 className="font-heading text-2xl font-bold text-[#0f172a]">
            {step === "inquiry_done"
              ? "Enquiry Received"
              : "Reservation Requested"}
          </h3>
          <p className="text-sm text-[#1f2937] leading-relaxed">
            Thank you, {form.name.split(" ")[0]}. Our Kathmandu team has
            received your{" "}
            {step === "inquiry_done" ? "question about" : "request for"}{" "}
            <strong className="text-[#0f172a]">{trip.name}</strong>
            {activeDateIso ? ` (${fmtDisplayDate(activeDateIso)})` : ""} and
            will reply shortly.
          </p>
          <div className="pt-0.5">
            <span className="inline-block rounded-[8px] bg-[#eaf6ef] border border-[#cde4d6] px-3 py-1 text-xs font-semibold text-[#208048] tabular-nums">
              Ref: {reference}
            </span>
          </div>
          {step === "done" && (
            <p className="text-lg font-bold text-[#208048] tabular-nums">
              Estimated Total: {formatUsd(confirmedTotal ?? total)}
            </p>
          )}
          <a
            href={whatsappRefHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(`booking_panel_ref_${trip.slug}`)}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#25D366] hover:bg-[#1ebe5d] px-4 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>Send Ref on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setStep("quote")}
            className="inline-block text-xs font-semibold text-[#208048] hover:underline cursor-pointer"
          >
            Back to booking options
          </button>
        </div>
      )}

      {/* Bottom Expert WhatsApp Strip */}
      <div className="rounded-b-[22px] border-t border-[#cde4d6] bg-[#eaf6ef] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-10 w-10 rounded-full border border-[#208048]/25 bg-white grid place-items-center shrink-0 shadow-2xs">
            <Mountain className="h-4.5 w-4.5 text-[#208048]" />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#25D366] ring-2 ring-white"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#6b6258] leading-tight">
              Need custom dates?
            </p>
            <Link
              href="/contact"
              className="text-sm font-bold text-[#1e1915] hover:text-[#208048] transition-colors truncate block"
            >
              Talk to a Trek Expert
            </Link>
          </div>
        </div>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick(`booking_panel_${trip.slug}`)}
          aria-label="Chat with a trek expert on WhatsApp"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          <span>Chat</span>
        </a>
      </div>
    </div>
  );
}
