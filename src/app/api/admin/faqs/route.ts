import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateHomeFaqs } from "@/lib/admin-cache";

const homeFaqCreateSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Question must be at least 5 characters.")
    .max(240, "Question cannot exceed 240 characters."),
  answer: z
    .string()
    .trim()
    .min(10, "Answer must be at least 10 characters.")
    .max(3000, "Answer cannot exceed 3000 characters."),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

interface HomeFaqRow {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function serializeHomeFaq(f: HomeFaqRow) {
  return {
    id: f.id,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sortOrder,
    isPublished: f.isPublished,
    createdAt: f.createdAt.toISOString(),
    updatedAt: f.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.$queryRaw<HomeFaqRow[]>`
      SELECT "id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt"
      FROM "HomeFaq"
      ORDER BY "sortOrder" ASC, "createdAt" ASC
    `;
    return NextResponse.json({
      ok: true,
      items: rows.map(serializeHomeFaq),
    });
  } catch (err) {
    console.error("GET /api/admin/faqs failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load FAQs." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = homeFaqCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid FAQ payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = `faq_${crypto.randomBytes(10).toString("hex")}`;

    const rows = await prisma.$queryRaw<HomeFaqRow[]>`
      INSERT INTO "HomeFaq" ("id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt")
      VALUES (${id}, ${d.question}, ${d.answer}, ${d.sortOrder}, ${d.isPublished}, NOW(), NOW())
      RETURNING "id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt"
    `;

    const created = rows[0];
    if (!created) {
      throw new Error("Failed to insert HomeFaq row");
    }

    revalidateHomeFaqs();

    return NextResponse.json(
      { ok: true, item: serializeHomeFaq(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/faqs failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create FAQ." },
      { status: 500 }
    );
  }
}
