import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateHeroSlides } from "@/lib/admin-cache";

const heroSlidePatchSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Headline title must be at least 2 characters.")
    .max(120, "Headline title cannot exceed 120 characters.")
    .optional(),
  subtitle: z.string().trim().max(220).optional(),
  duration: z.string().trim().max(40).optional(),
  altitude: z.string().trim().max(40).optional(),
  imageUrl: z.string().trim().min(1, "Hero image is required.").max(500).optional(),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
      "Link URL must start with /, http://, or https://"
    )
    .optional(),
  ctaLabel: z.string().trim().max(40).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isPublished: z.boolean().optional(),
});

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

function serializeHeroSlide(s: HeroSlideRow) {
  return {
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
  };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existingRows = await prisma.$queryRaw<HeroSlideRow[]>`
      SELECT "id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt"
      FROM "HeroSlide"
      WHERE "id" = ${id}
      LIMIT 1
    `;
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Hero slide not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = heroSlidePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message || "Invalid hero slide payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const nextTitle = d.title ?? existing.title;
    const nextSubtitle = d.subtitle ?? existing.subtitle;
    const nextDuration = d.duration ?? existing.duration;
    const nextAltitude = d.altitude ?? existing.altitude;
    const nextImageUrl = d.imageUrl ?? existing.imageUrl;
    const nextLinkUrl =
      d.linkUrl !== undefined ? d.linkUrl || "/destinations" : existing.linkUrl;
    const nextCtaLabel =
      d.ctaLabel !== undefined ? d.ctaLabel || "Explore now" : existing.ctaLabel;
    const nextSortOrder = d.sortOrder ?? existing.sortOrder;
    const nextPublished = d.isPublished ?? existing.isPublished;

    const updatedRows = await prisma.$queryRaw<HeroSlideRow[]>`
      UPDATE "HeroSlide"
      SET
        "title" = ${nextTitle},
        "subtitle" = ${nextSubtitle},
        "duration" = ${nextDuration},
        "altitude" = ${nextAltitude},
        "imageUrl" = ${nextImageUrl},
        "linkUrl" = ${nextLinkUrl},
        "ctaLabel" = ${nextCtaLabel},
        "sortOrder" = ${nextSortOrder},
        "isPublished" = ${nextPublished},
        "updatedAt" = NOW()
      WHERE "id" = ${id}
      RETURNING "id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt"
    `;

    const updated = updatedRows[0];
    if (!updated) {
      throw new Error("Failed to update HeroSlide row");
    }

    revalidateHeroSlides();

    return NextResponse.json({
      ok: true,
      item: serializeHeroSlide(updated),
    });
  } catch (err) {
    console.error("PATCH /api/admin/hero/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update hero slide." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.heroSlide.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Hero slide not found." },
        { status: 404 }
      );
    }

    await prisma.heroSlide.delete({ where: { id } });
    revalidateHeroSlides();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/hero/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete hero slide." },
      { status: 500 }
    );
  }
}
