"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Edit3,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import AdminShell, {
  type AdminIdentityDTO,
} from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/auth/client";
import type { HomeFaqDTO } from "@/lib/types";

interface FaqFormState {
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: FaqFormState = {
  question: "",
  answer: "",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminFaqsClient({
  admin,
  permissions,
  initialItems,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialItems: HomeFaqDTO[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<HomeFaqDTO[]>(initialItems);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: items.length + 1,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditForm = (item: HomeFaqDTO) => {
    setEditingId(item.id);
    setForm({
      question: item.question,
      answer: item.answer,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || saving) return;

    setSaving(true);
    setFeedback(null);

    try {
      const endpoint = editingId
        ? `/api/admin/faqs/${editingId}`
        : "/api/admin/faqs";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sortOrder: Number(form.sortOrder) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to save FAQ.");
      }

      const saved: HomeFaqDTO = data.item;
      setItems((prev) => {
        const next = editingId
          ? prev.map((it) => (it.id === saved.id ? saved : it))
          : [...prev, saved];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder);
      });

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setFeedback({
        type: "ok",
        text: editingId ? "FAQ updated and published to homepage." : "FAQ created.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save FAQ.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: HomeFaqDTO) => {
    if (!canWrite || busyId) return;
    setBusyId(item.id);
    setFeedback(null);

    try {
      const res = await authFetch(`/api/admin/faqs/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not update FAQ visibility.");
      }
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? data.item : it))
      );
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Visibility toggle failed.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length || busyId || !canWrite) return;

    const current = items[index];
    const swapWith = items[targetIdx];
    setBusyId(current.id);
    setFeedback(null);

    try {
      const [resA, resB] = await Promise.all([
        authFetch(`/api/admin/faqs/${current.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: targetIdx + 1 }),
        }),
        authFetch(`/api/admin/faqs/${swapWith.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: index + 1 }),
        }),
      ]);

      if (!resA.ok || !resB.ok) {
        throw new Error("Could not reorder FAQs.");
      }

      const [jsonA, jsonB] = await Promise.all([resA.json(), resB.json()]);
      setItems((prev) => {
        const next = prev.map((it) => {
          if (it.id === current.id) return jsonA.item;
          if (it.id === swapWith.id) return jsonB.item;
          return it;
        });
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Reorder failed.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: HomeFaqDTO) => {
    if (!canWrite || busyId) return;
    if (!window.confirm(`Delete FAQ "${item.question}"?`)) return;

    setBusyId(item.id);
    setFeedback(null);

    try {
      const res = await authFetch(`/api/admin/faqs/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not delete FAQ.");
      }
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setFeedback({ type: "ok", text: "FAQ deleted." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Homepage FAQs"
      subtitle="Add, edit, publish, and reorder frequently asked questions shown on the homepage."
      actions={
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <span>View Homepage</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {canWrite && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 bg-[#145e35] hover:bg-[#0d4727] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {feedback && (
          <div
            className={`px-4 py-3 text-sm font-medium border ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-stone-200 p-6 space-y-5 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-heading text-lg font-bold text-stone-900">
                {editingId ? "Edit FAQ Item" : "New Homepage FAQ"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                aria-label="Close FAQ editor"
                className="p-1.5 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={240}
                  value={form.question}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, question: e.target.value }))
                  }
                  placeholder="e.g., What is the best time for trekking in Nepal?"
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-[#145e35]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Answer *
                </label>
                <textarea
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={4}
                  value={form.answer}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, answer: e.target.value }))
                  }
                  placeholder="Write a clear, helpful answer covering seasons, permits, logistics, or safety…"
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-[#145e35]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-36 border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:outline-none focus:border-[#145e35]"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isPublished: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#145e35]"
                  />
                  <span className="text-sm font-medium text-stone-800">
                    Published on homepage
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-[#e5881a] hover:bg-[#c8710e] disabled:opacity-60 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{editingId ? "Save Changes" : "Create FAQ"}</span>
              </button>
            </div>
          </form>
        )}

        {items.length === 0 ? (
          <div className="bg-white border border-stone-200 p-10 text-center space-y-3">
            <HelpCircle className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-sm font-medium text-stone-700">
              No FAQs configured yet.
            </p>
            <p className="text-xs text-stone-500">
              Add your first frequently asked question to populate the homepage FAQ section.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-white border border-stone-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center bg-stone-100 text-stone-700 px-2 py-0.5 text-[11px] font-bold tabular-nums">
                      #{idx + 1}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold ${
                        item.isPublished
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-stone-100 text-stone-500 border border-stone-200"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-stone-900">
                    {item.question}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {item.answer}
                  </p>
                </div>

                {canWrite && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || busyId === item.id}
                      onClick={() => handleMove(idx, -1)}
                      title="Move up"
                      aria-label="Move up"
                      className="p-2 border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || busyId === item.id}
                      onClick={() => handleMove(idx, 1)}
                      title="Move down"
                      aria-label="Move down"
                      className="p-2 border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleTogglePublished(item)}
                      title={item.isPublished ? "Hide from site" : "Publish"}
                      aria-label={item.isPublished ? "Hide from site" : "Publish"}
                      className="p-2 border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      {item.isPublished ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-stone-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      title="Edit FAQ"
                      aria-label="Edit FAQ"
                      className="p-2 border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      title="Delete FAQ"
                      aria-label="Delete FAQ"
                      className="p-2 border border-stone-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
