import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import AdminFaqsClient from "@/components/admin/AdminFaqsClient";
import type { HomeFaqDTO } from "@/lib/types";

interface HomeFaqRow {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

async function AdminFaqsGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  const rows = await prisma.$queryRaw<HomeFaqRow[]>`
    SELECT "id", "question", "answer", "sortOrder", "isPublished", "createdAt", "updatedAt"
    FROM "HomeFaq"
    ORDER BY "sortOrder" ASC, "createdAt" ASC
  `;

  const initialItems: HomeFaqDTO[] = rows.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sortOrder,
    isPublished: f.isPublished,
    createdAt: f.createdAt.toISOString(),
    updatedAt: f.updatedAt.toISOString(),
  }));

  return (
    <AdminFaqsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialItems={initialItems}
      canWrite={canWrite}
    />
  );
}

export default function AdminFaqsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f7fa] flex items-center justify-center text-sm text-stone-500">
          Loading homepage FAQs…
        </div>
      }
    >
      <AdminFaqsGate />
    </Suspense>
  );
}
