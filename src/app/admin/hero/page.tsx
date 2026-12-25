import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import AdminHeroClient from "@/components/admin/AdminHeroClient";
import type { HeroSlideDTO } from "@/lib/types";

interface HeroSlideRow {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  altitude: string;
  imageUrl: string;
  linkUrl: string;
  ctaLabel: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

async function AdminHeroGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  const [rows, trips] = await Promise.all([
    prisma.$queryRaw<HeroSlideRow[]>`
      SELECT "id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt"
      FROM "HeroSlide"
      ORDER BY "sortOrder" ASC, "createdAt" ASC
    `,
    prisma.trip.findMany({
      where: { isPublished: true },
      select: {
        slug: true,
        name: true,
        tagline: true,
        days: true,
        maxAltitude: true,
        image: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  const initialItems: HeroSlideDTO[] = rows.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.subtitle,
    duration: s.duration,
    altitude: s.altitude,
    imageUrl: s.imageUrl,
    linkUrl: s.linkUrl,
    ctaLabel: s.ctaLabel,
    sortOrder: s.sortOrder,
    isPublished: s.isPublished,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));

  return (
    <AdminHeroClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialItems={initialItems}
      tripPresets={trips}
      canWrite={canWrite}
    />
  );
}

export default function AdminHeroPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAF9] font-sans text-sm font-medium text-[#138443]">
          Loading Hero Slider Manager...
        </div>
      }
    >
      <AdminHeroGate />
    </Suspense>
  );
}
