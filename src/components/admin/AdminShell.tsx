"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  FileCheck2,
  FileText,
  Globe2,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Mountain,
  PanelTop,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { authFetch } from "@/lib/auth/client";

export interface AdminIdentityDTO {
  id?: string;
  name: string;
  email: string;
  role: string;
}

interface NavGroup {
  groupLabel: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
    exact: boolean;
  }>;
}

export default function AdminShell({
  admin,
  permissions,
  title,
  subtitle,
  actions,
  children,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const canReadTrips = permissions.includes("trips:read");
  const canWriteTrips = permissions.includes("trips:write");
  const canWriteSeo = permissions.includes("seo:write");

  const navGroups: NavGroup[] = [
    {
      groupLabel: "Operations",
      items: [
        {
          href: "/admin",
          label: "Overview",
          icon: LayoutDashboard,
          visible: true,
          exact: true,
        },
      ],
    },
    {
      groupLabel: "Catalog & Routes",
      items: [
        {
          href: "/admin/hero",
          label: "Hero Slider",
          icon: PanelTop,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/taxonomy",
          label: "Countries & Regions",
          icon: Globe2,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/categories",
          label: "Categories",
          icon: Layers,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/trips",
          label: "Trips & Packages",
          icon: Mountain,
          visible: canReadTrips,
          exact: false,
        },
      ],
    },
    {
      groupLabel: "Editorial & Trust",
      items: [
        {
          href: "/admin/guides",
          label: "Travel Guides",
          icon: BookOpen,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/blog",
          label: "Blog / Journal",
          icon: FileText,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/reviews",
          label: "Reviews",
          icon: MessageSquareQuote,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/faqs",
          label: "Homepage FAQs",
          icon: HelpCircle,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/gallery",
          label: "Photo Gallery",
          icon: ImageIcon,
          visible: canReadTrips,
          exact: false,
        },
      ],
    },
    {
      groupLabel: "Agency & Security",
      items: [
        {
          href: "/admin/team",
          label: "Team Members",
          icon: Users,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/legal-documents",
          label: "Legal Documents",
          icon: FileCheck2,
          visible: canReadTrips,
          exact: false,
        },
        {
          href: "/admin/company",
          label: "Company & Social",
          icon: Building2,
          visible: canWriteSeo,
          exact: false,
        },
        {
          href: "/admin/seo",
          label: "SEO & Settings",
          icon: Search,
          visible: canWriteSeo,
          exact: false,
        },
        {
          href: "/admin/security",
          label: "Security & Audit",
          icon: ShieldCheck,
          visible: true,
          exact: false,
        },
      ],
    },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((i) => i.visible),
    }))
    .filter((group) => group.items.length > 0);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await authFetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const initials = admin.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "MT";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-5">
        {/* Mundum Brand Lockup */}
        <Link
          href="/admin"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-3 rounded-[14px] border border-white/10 bg-white/[0.05] px-3 py-3 hover:bg-white/[0.09] transition-colors"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mundum_mark.png"
            alt="Mundum Travels"
            className="h-9 w-auto object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="font-heading text-[15px] font-extrabold tracking-tight text-white truncate">
              Mundum <span className="text-[#ecc077]">Studio</span>
            </p>
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#ecc077]/90">
              मुन्दुम ट्राभल्स · CMS
            </p>
          </div>
        </Link>

        {/* Grouped Navigation */}
        <nav className="space-y-5" aria-label="Admin sections">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1.5">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                {group.groupLabel}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`group flex items-center gap-3 rounded-[10px] px-3 py-2 text-[13px] font-medium transition-all ${
                        isActive
                          ? "bg-[#d4943a] text-white font-semibold shadow-sm"
                          : "text-white/78 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? "text-white"
                            : "text-[#ecc077]/75 group-hover:text-[#ecc077]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Compact User Dock */}
      <div className="space-y-2.5 border-t border-white/12 pt-4">
        <div className="flex items-center gap-3 rounded-[12px] border border-white/10 bg-white/[0.06] px-3 py-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#d4943a] text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs font-bold text-white truncate">
                {admin.name}
              </span>
              <span className="shrink-0 rounded-full bg-[#208048] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
                {admin.role}
              </span>
            </div>
            <p className="text-[11px] text-white/60 truncate">{admin.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 rounded-[10px] border border-white/15 bg-white/[0.04] hover:bg-white/12 px-2.5 py-2 text-xs font-semibold text-white transition-colors"
          >
            <span>Live Site</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#ecc077]" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex items-center justify-center gap-1.5 rounded-[10px] border border-rose-300/25 bg-rose-500/15 hover:bg-rose-600 px-2.5 py-2 text-xs font-semibold text-rose-100 hover:text-white disabled:opacity-60 cursor-pointer transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{signingOut ? "..." : "Sign Out"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6fbf8] font-sans text-[#1e1915] flex flex-col lg:flex-row">
      {/* Deep Forest Emerald Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[272px] lg:shrink-0 lg:flex-col border-r border-[#0d2418] bg-gradient-to-b from-[#13382c] via-[#13382c] to-[#0d2418] p-4 lg:sticky lg:top-0 lg:h-screen overflow-y-auto no-scrollbar">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-[#0d2418] bg-[#13382c] px-4 py-3 text-white lg:hidden sticky top-0 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mundum_mark.png"
            alt="Mundum Travels"
            className="h-7 w-auto object-contain shrink-0"
          />
          <span className="font-heading font-bold text-sm text-white truncate">
            {title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/15 bg-white/10 text-white cursor-pointer"
        >
          {mobileNavOpen ? (
            <X className="h-4 w-4 text-[#ecc077]" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="border-b border-[#0d2418] bg-[#13382c] p-4 text-white lg:hidden">
          {sidebarContent}
        </div>
      )}

      {/* Main Editorial Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[#cde4d6] bg-white/95 backdrop-blur-md px-5 sm:px-8 py-4 sm:py-5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#b3751e]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#208048]" />
                <span>Mundum Travels Workspace</span>
              </div>
              <h1 className="mt-0.5 font-heading font-bold text-xl sm:text-2xl text-[#1e1915] tracking-tight truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-[#4a423a] line-clamp-1">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canWriteTrips && pathname !== "/admin/trips/new" && (
                <Link
                  href="/admin/trips/new"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#cde4d6] bg-[#eaf6ef] hover:border-[#208048] px-3.5 py-1.5 text-xs font-bold text-[#1b564a] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 text-[#208048]" />
                  <span>New Trip</span>
                </Link>
              )}
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
