"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  FileText,
  Globe2,
  Layers,
  Mail,
  MessageSquare,
  MessageSquareQuote,
  Mountain,
  PanelTop,
  Plus,
  ShieldCheck,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface AdminOverviewStatsDTO {
  countriesActive: number;
  countriesTotal: number;
  categoriesActive: number;
  categoriesTotal: number;
  regionsActive: number;
  regionsTotal: number;
  tripsPublished: number;
  tripsTotal: number;
  bookingsPending: number;
  bookingsTotal: number;
  inquiriesNew: number;
  inquiriesTotal: number;
  subscribersActive: number;
}

export interface RecentBookingDTO {
  id: string;
  reference: string;
  tripName: string;
  customerName: string;
  travellers: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface RecentInquiryDTO {
  id: string;
  reference: string;
  fullName: string;
  interest: string | null;
  type: string;
  status: string;
  priority: string;
  createdAt: string;
}

export default function AdminOverviewClient({
  admin,
  permissions,
  stats,
  recentBookings,
  recentInquiries,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  stats: AdminOverviewStatsDTO;
  recentBookings: RecentBookingDTO[];
  recentInquiries: RecentInquiryDTO[];
}) {
  const canReadTrips = permissions.includes("trips:read");
  const canWriteTrips = permissions.includes("trips:write");
  const canReadBookings = permissions.includes("bookings:read");
  const canReadCrm = permissions.includes("crm:read");

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Operations Overview"
      subtitle="Live Kathmandu command hub for Himalayan trips, content guides, and guest departures."
      actions={
        canReadTrips && (
          <Link
            href="/admin/trips"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-xs"
          >
            <Mountain className="h-3.5 w-3.5" />
            <span>Manage Trips</span>
          </Link>
        )
      }
    >
      {/* 1. Scenic Studio Welcome Strip */}
      <section className="relative overflow-hidden rounded-[20px] border border-[#DCE9E1] bg-[#0B3D20] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFAD5C]/35 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#FFAD5C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFAD5C]" />
                {admin.role} Command Access
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                Welcome back, {admin.name}
              </h2>
              <p className="text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed">
                Keep track of live trekking packages, hero visuals, field notes,
                traveler bookings, and inquiries in one streamlined studio.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canWriteTrips && (
                <Link
                  href="/admin/trips/new"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F47716] hover:bg-[#C94E12] px-4 py-2 text-xs font-bold text-white transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Trip</span>
                </Link>
              )}
              {canReadTrips && (
                <Link
                  href="/admin/hero"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#0B3D20] px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <PanelTop className="h-3.5 w-3.5" />
                  <span>Edit Hero Slider</span>
                </Link>
              )}
              {canReadTrips && (
                <Link
                  href="/admin/guides"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#0B3D20] px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Travel Guides</span>
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[190px] lg:min-h-full overflow-hidden">
            <Image
              src="/images/everest-bridge-trek-clear.jpg"
              alt="Himalayan trekking trail"
              fill
              sizes="(max-width: 1024px) 100vw, 460px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B3D20] via-[#0B3D20]/30 to-transparent hidden lg:block" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-4 rounded-full bg-black/55 backdrop-blur-xs border border-white/20 px-3 py-1 text-[11px] font-semibold text-[#FFAD5C]">
              {stats.tripsPublished} Live Packages · {stats.countriesActive} Countries
            </div>
          </div>
        </div>
      </section>

      {/* 2. Branded KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b6258]">
              Destinations
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F9F6] text-[#138443]">
              <Globe2 className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl text-[#1e1915] tabular-nums">
            {stats.countriesActive}{" "}
            <span className="font-sans text-sm font-medium text-[#6b6258]">
              / {stats.regionsActive} regions
            </span>
          </p>
          <p className="text-xs text-[#4a423a] tabular-nums">
            {stats.countriesTotal} countries · {stats.regionsTotal} regions configured
          </p>
        </div>

        <div className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b6258]">
              Published Trips
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF6EE] text-[#C94E12]">
              <Mountain className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl text-[#1e1915] tabular-nums">
            {stats.tripsPublished}{" "}
            <span className="font-sans text-sm font-medium text-[#6b6258]">
              / {stats.tripsTotal} total
            </span>
          </p>
          <p className="text-xs text-[#4a423a] tabular-nums">
            {stats.categoriesActive} active trip categories
          </p>
        </div>

        <div className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b6258]">
              Booking Pipeline
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F9F6] text-[#138443]">
              <CalendarClock className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl text-[#1e1915] tabular-nums">
            {stats.bookingsPending}{" "}
            <span className="font-sans text-sm font-medium text-[#6b6258]">
              pending
            </span>
          </p>
          <p className="text-xs text-[#4a423a] tabular-nums">
            {stats.bookingsTotal} total expedition bookings
          </p>
        </div>

        <div className="rounded-[18px] border border-[#FCD9B6] bg-[#FFF6EE] p-5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C94E12]">
              Leads &amp; Subscribers
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#FCD9B6] text-[#C94E12]">
              <MessageSquare className="h-4.5 w-4.5" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl text-[#1e1915] tabular-nums">
            {stats.inquiriesNew}{" "}
            <span className="font-sans text-sm font-medium text-[#6b6258]">
              new leads
            </span>
          </p>
          <p className="text-xs text-[#4a423a] tabular-nums">
            {stats.inquiriesTotal} inquiries · {stats.subscribersActive} subscribers
          </p>
        </div>
      </div>

      {/* 3. Asymmetric Workspace Grid (Left 7: Bookings + Shortcuts | Right 5: Inquiries + Security) */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6 min-w-0">
          {/* Quick Modules */}
          {canReadTrips && (
            <section className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base sm:text-lg font-bold text-[#1e1915]">
                  Catalog &amp; Content Studio
                </h2>
                <span className="text-[11px] font-semibold text-[#138443]">
                  Quick Launch
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    href: "/admin/trips",
                    title: "Trips & Itineraries",
                    desc: "Edit packages, prices, days & route maps",
                    icon: Mountain,
                  },
                  {
                    href: "/admin/taxonomy",
                    title: "Countries & Regions",
                    desc: "Manage Nepal, Tibet & Bhutan menus",
                    icon: Globe2,
                  },
                  {
                    href: "/admin/categories",
                    title: "Trip Categories",
                    desc: "Organize Trekking, Tours & Peak tags",
                    icon: Layers,
                  },
                  {
                    href: "/admin/blog",
                    title: "Journal & Dispatches",
                    desc: "Publish field stories & trail reports",
                    icon: FileText,
                  },
                  {
                    href: "/admin/reviews",
                    title: "Guest Reviews",
                    desc: "Curate verified traveler testimonials",
                    icon: MessageSquareQuote,
                  },
                  {
                    href: "/admin/guides",
                    title: "Travel Guides",
                    desc: "Write town & trail-stop wiki guides",
                    icon: BookOpen,
                  },
                ].map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      className="group flex items-center gap-3.5 rounded-[14px] border border-[#DCE9E1] bg-[#F8FBF9] hover:bg-white hover:border-[#138443] p-3.5 transition-all"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white border border-[#DCE9E1] text-[#138443] group-hover:bg-[#138443] group-hover:text-white transition-colors">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading text-sm font-bold text-[#1e1915] truncate">
                          {mod.title}
                        </p>
                        <p className="text-[11px] text-[#6b6258] truncate">
                          {mod.desc}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#6b6258] group-hover:text-[#138443] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Recent Bookings Table */}
          {canReadBookings && (
            <section className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#F4F9F6] pb-3">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4.5 w-4.5 text-[#138443]" />
                  <h2 className="font-heading font-bold text-lg text-[#1e1915]">
                    Recent Bookings
                  </h2>
                </div>
                <span className="rounded-full bg-[#F4F9F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#138443]">
                  Latest {recentBookings.length}
                </span>
              </div>

              {recentBookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE9E1] text-[11px] font-bold uppercase tracking-wider text-[#6b6258]">
                        <th className="pb-2.5 pr-3">Ref</th>
                        <th className="pb-2.5 pr-3">Trip</th>
                        <th className="pb-2.5 pr-3">Guest</th>
                        <th className="pb-2.5 pr-3">Tariff</th>
                        <th className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F9F6]">
                      {recentBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8FBF9]">
                          <td className="py-3 pr-3 font-mono text-xs font-semibold text-[#138443] whitespace-nowrap">
                            {b.reference}
                          </td>
                          <td className="py-3 pr-3 font-medium text-[#1e1915] truncate max-w-[160px]">
                            {b.tripName}
                          </td>
                          <td className="py-3 pr-3 text-[#4a423a] truncate max-w-[120px]">
                            {b.customerName}
                          </td>
                          <td className="py-3 pr-3 font-bold text-[#138443] tabular-nums whitespace-nowrap">
                            ${b.totalAmount.toLocaleString("en-US")}
                          </td>
                          <td className="py-3">
                            <span className="inline-block rounded-full border border-[#DCE9E1] bg-[#F4F9F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#138443]">
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[#6b6258]">
                  No booking requests recorded yet.
                </p>
              )}
            </section>
          )}
        </div>

        {/* Right 5 Columns: Recent Inquiries + Security Card */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          {canReadCrm && (
            <section className="rounded-[18px] border border-[#DCE9E1] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#F4F9F6] pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4.5 w-4.5 text-[#F47716]" />
                  <h2 className="font-heading font-bold text-lg text-[#1e1915]">
                    Recent Inquiries
                  </h2>
                </div>
                <span className="rounded-full bg-[#FFF6EE] border border-[#FCD9B6] px-2.5 py-0.5 text-[11px] font-semibold text-[#C94E12]">
                  Latest {recentInquiries.length}
                </span>
              </div>

              {recentInquiries.length > 0 ? (
                <div className="space-y-2.5">
                  {recentInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-[#DCE9E1]/80 bg-[#F8FBF9] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#138443]">
                            {inq.reference}
                          </span>
                          <span className="text-xs font-bold text-[#1e1915] truncate">
                            {inq.fullName}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6b6258] truncate mt-0.5">
                          {inq.interest || inq.type}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#FCD9B6] bg-[#FFF6EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#C94E12]">
                        {inq.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[#6b6258]">
                  No customer inquiries recorded yet.
                </p>
              )}
            </section>
          )}

          {/* Security & Audit Trail Quick Tile */}
          <Link
            href="/admin/security"
            className="group block rounded-[18px] border border-[#DCE9E1] bg-white hover:border-[#138443] p-6 space-y-3 shadow-2xs transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F9F6] text-[#138443]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#6b6258] transition-transform group-hover:translate-x-1 group-hover:text-[#138443]" />
            </div>
            <h2 className="font-heading font-bold text-lg text-[#1e1915]">
              Security &amp; Audit Trail
            </h2>
            <p className="text-xs sm:text-sm text-[#4a423a] leading-relaxed">
              Inspect active administrator sessions, rotate your passphrase, and
              review authentication logs.
            </p>
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
