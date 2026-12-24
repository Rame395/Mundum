import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateHomeFaqs } from "@/lib/admin-cache";

const homeFaqPatchSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Question must be at least 5 characters.")
    .max(240, "Question cannot exceed 240 characters.")
    .optional(),
  answer: z
    .string()
    .trim()
    .min(10, "Answer must be at least 10 characters.")
    .max(3000, "Answer cannot exceed 3000 characters.")
    .optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isPublished: z.boolean().optional(),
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existingRows = await prisma.$queryRaw<HomeFaqRow[]>`
      SELECT "id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt"
      FROM "HomeFaq"
      WHERE "id" = ${id}
      LIMIT 1
    `;
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "FAQ not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = homeFaqPatchSchema.safeParse(body);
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
    const nextQuestion = d.question ?? existing.question;
    const nextAnswer = d.answer ?? existing.answer;
    const nextSortOrder = d.sortOrder ?? existing.sortOrder;
    const nextPublished = d.isPublished ?? existing.isPublished;

    const updatedRows = await prisma.$queryRaw<HomeFaqRow[]>`
      UPDATE "HomeFaq"
      SET
        "question" = ${nextQuestion},
        "answer" = ${nextAnswer},
        "sortOrder" = ${nextSortOrder},
        "isPublished" = ${nextPublished},
        "updatedAt" = NOW()
      WHERE "id" = ${id}
      RETURNING "id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt"
    `;

    const updated = updatedRows[0];
    if (!updated) {
      throw new Error("Failed to update HomeFaq row");
    }

    revalidateHomeFaqs();

    return NextResponse.json({
      ok: true,
      item: serializeHomeFaq(updated),
    });
  } catch (err) {
    console.error("PATCH /api/admin/faqs/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update FAQ." },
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
    const deletedCount = await prisma.$executeRaw`
      DELETE FROM "HomeFaq"
      WHERE "id" = ${id}
    `;
    if (!deletedCount) {
      return NextResponse.json(
        { ok: false, error: "FAQ not found." },
        { status: 404 }
      );
    }

    revalidateHomeFaqs();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/faqs/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete FAQ." },
      { status: 500 }
    );
  }
}
