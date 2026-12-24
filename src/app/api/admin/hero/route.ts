import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateHeroSlides } from "@/lib/admin-cache";

const heroSlideCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Headline title must be at least 2 characters.")
    .max(120, "Headline title cannot exceed 120 characters."),
  subtitle: z.string().trim().max(220).default(""),
  duration: z.string().trim().max(40).default(""),
  altitude: z.string().trim().max(40).default(""),
  imageUrl: z.string().trim().min(1, "Hero image is required.").max(500),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .default("/destinations")
    .refine(
      (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
      "Link URL must start with /, http://, or https://"
    ),
  ctaLabel: z.string().trim().max(40).default("Explore now"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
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

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.$queryRaw<HeroSlideRow[]>`
      SELECT "id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt"
      FROM "HeroSlide"
      ORDER BY "sortOrder" ASC, "createdAt" ASC
    `;
    return NextResponse.json({
      ok: true,
      items: rows.map(serializeHeroSlide),
    });
  } catch (err) {
    console.error("GET /api/admin/hero failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load hero slides." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = heroSlideCreateSchema.safeParse(body);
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
    const id = `hero_${crypto.randomBytes(10).toString("hex")}`;
    const linkUrl = d.linkUrl || "/destinations";
    const ctaLabel = d.ctaLabel || "Explore now";

    const rows = await prisma.$queryRaw<HeroSlideRow[]>`
      INSERT INTO "HeroSlide" ("id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt")
      VALUES (${id}, ${d.title}, ${d.subtitle}, ${d.duration}, ${d.altitude}, ${d.imageUrl}, ${linkUrl}, ${ctaLabel}, ${d.sortOrder}, ${d.isPublished}, NOW(), NOW())
      RETURNING "id", "title", "subtitle", "duration", "altitude", "imageUrl", "linkUrl", "ctaLabel", "sortOrder", "isPublished", "createdAt", "updatedAt"
    `;

    const created = rows[0];
    if (!created) {
      throw new Error("Failed to insert HeroSlide row");
    }

    revalidateHeroSlides();

    return NextResponse.json(
      { ok: true, item: serializeHeroSlide(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/hero failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create hero slide." },
      { status: 500 }
    );
  }
}
