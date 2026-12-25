"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/auth/client";
import type { HeroSlideDTO } from "@/lib/types";

interface TripPreset {
  slug: string;
  name: string;
  tagline: string;
  days: number;
  maxAltitude: number;
  image: string;
}

interface HeroFormState {
  title: string;
  subtitle: string;
  duration: string;
  altitude: string;
  imageUrl: string;
  linkUrl: string;
  ctaLabel: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: HeroFormState = {
  title: "",
  subtitle: "",
  duration: "",
  altitude: "",
  imageUrl: "",
  linkUrl: "/destinations",
  ctaLabel: "View Trip Details",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminHeroClient({
  admin,
  permissions,
  initialItems,
  tripPresets,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialItems: HeroSlideDTO[];
  tripPresets: TripPreset[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<HeroSlideDTO[]>(initialItems);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<HeroFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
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

  const openEditForm = (item: HeroSlideDTO) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      subtitle: item.subtitle || "",
      duration: item.duration || "",
      altitude: item.altitude,
      imageUrl: item.imageUrl,
      linkUrl: item.linkUrl || "/destinations",
      ctaLabel: item.ctaLabel || "Explore now",
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleApplyTripPreset = (slug: string) => {
    if (!slug) return;
    const match = tripPresets.find((t) => t.slug === slug);
    if (!match) return;
    setForm((prev) => ({
      ...prev,
      title: match.name,
      subtitle: match.tagline || prev.subtitle,
      duration:
        match.days > 0
          ? `${match.days} ${match.days === 1 ? "Day" : "Days"}`
          : prev.duration,
      altitude:
        match.maxAltitude > 0
          ? `${match.maxAltitude.toLocaleString("en-US")} M`
          : prev.altitude,
      linkUrl: `/destinations/${match.slug}`,
      imageUrl: prev.imageUrl || match.image,
    }));
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !canWrite) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "hero");

      const res = await authFetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setFeedback({
          type: "err",
          text: json.error || "Failed to upload hero image.",
        });
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: json.url! }));
      setFeedback({
        type: "ok",
        text: "Hero image uploaded. Save the slide to publish it on the homepage.",
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while uploading image.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    if (!form.imageUrl.trim()) {
      setFeedback({
        type: "err",
        text: "Please upload a hero image or provide an image path.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        duration: form.duration.trim(),
        altitude: form.altitude.trim(),
        imageUrl: form.imageUrl.trim(),
        linkUrl: form.linkUrl.trim() || "/destinations",
        ctaLabel: form.ctaLabel.trim() || "Explore now",
        sortOrder: Number.isFinite(Number(form.sortOrder))
          ? Math.max(0, Math.round(Number(form.sortOrder)))
          : 0,
        isPublished: form.isPublished,
      };

      const url = editingId ? `/api/admin/hero/${editingId}` : "/api/admin/hero";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: HeroSlideDTO;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          type: "err",
          text: json.error || "Could not save hero slide.",
        });
        return;
      }

      const saved = json.item;
      setItems((prev) => {
        const next = editingId
          ? prev.map((x) => (x.id === saved.id ? saved : x))
          : [...prev, saved];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setFormOpen(false);
      setEditingId(null);
      setFeedback({
        type: "ok",
        text: editingId
          ? "Hero slide updated on homepage."
          : "New hero slide added to homepage.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while saving hero slide.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: HeroSlideDTO) => {
    if (!canWrite) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/hero/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: HeroSlideDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          type: "err",
          text: json.error || "Could not update publish status.",
        });
        return;
      }
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? json.item! : x))
      );
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error updating slide." });
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    if (!canWrite) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const current = items[index]!;
    const neighbor = items[targetIdx]!;
    const nextCurrentOrder = neighbor.sortOrder === current.sortOrder ? targetIdx + 1 : neighbor.sortOrder;
    const nextNeighborOrder = neighbor.sortOrder === current.sortOrder ? index + 1 : current.sortOrder;

    setBusyId(current.id);
    try {
      await Promise.all([
        authFetch(`/api/admin/hero/${current.id}`, {
          method: "PATCH",
          body: JSON.stringify({ sortOrder: nextCurrentOrder }),
        }),
        authFetch(`/api/admin/hero/${neighbor.id}`, {
          method: "PATCH",
          body: JSON.stringify({ sortOrder: nextNeighborOrder }),
        }),
      ]);

      setItems((prev) =>
        prev
          .map((x) => {
            if (x.id === current.id) return { ...x, sortOrder: nextCurrentOrder };
            if (x.id === neighbor.id) return { ...x, sortOrder: nextNeighborOrder };
            return x;
          })
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Failed to reorder hero slides." });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: HeroSlideDTO) => {
    if (!canWrite) return;
    if (!window.confirm(`Delete hero slide "${item.title}"?`)) return;

    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/hero/${item.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          type: "err",
          text: json.error || "Could not delete hero slide.",
        });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setFeedback({ type: "ok", text: `Deleted "${item.title}".` });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error deleting hero slide." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Hero Section Slider"
      subtitle="Upload wide mountain photos, edit headlines, link trips, and set slide order for the homepage hero."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2 text-xs font-semibold text-[#1e1915] hover:border-[#138443]/50 transition-colors"
          >
            <span>View Homepage</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#138443]" />
          </Link>
          {canWrite && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F47716] hover:bg-[#C94E12] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Hero Slide</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {feedback && (
          <div
            className={`rounded-[10px] border px-4 py-3 text-sm font-medium flex items-center justify-between ${
              feedback.type === "ok"
                ? "border-[#138443]/30 bg-[#F4F9F6] text-[#138443]"
                : "border-rose-300 bg-rose-50 text-rose-800"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Create / Edit Slide Panel */}
        {formOpen && canWrite && (
          <form
            onSubmit={handleSave}
            className="rounded-[14px] border border-[#E2E8E4] bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8E4] pb-3.5">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#1e1915]">
                  {editingId ? "Edit Hero Slide" : "Add New Hero Slide"}
                </h2>
                <p className="text-xs text-[#4a423a]">
                  Recommended photo: landscape 1920×1080 or wider (JPG, PNG, WebP, AVIF up to 10 MB).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="rounded-lg p-1.5 text-[#4a423a] hover:bg-[#F9FAF9] cursor-pointer"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Dedicated Hero Image Upload + Preview */}
              <div className="lg:col-span-5 space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]">
                  Hero Background Image *
                </label>

                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-[#E2E8E4] bg-[#072413]">
                  {form.imageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.imageUrl}
                        alt={form.title || "Hero preview"}
                        className="h-full w-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex flex-col justify-end p-4 text-white">
                        <p className="font-heading text-lg font-bold leading-tight line-clamp-1">
                          {form.title || "Slide Headline Preview"}
                        </p>
                        {form.altitude && (
                          <p className="text-xs font-semibold text-white/90">
                            {form.altitude}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-white/65 p-4 text-center">
                      <ImageIcon className="h-8 w-8 text-[#F47716]" />
                      <span className="text-xs">
                        Upload a high-resolution mountain photo
                      </span>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    handleImageUpload(file);
                    e.currentTarget.value = "";
                  }}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-[8px] bg-[#138443] hover:bg-[#0B3D20] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer transition-colors"
                  >
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploading ? "Uploading..." : "Upload Hero Photo"}
                    </span>
                  </button>
                </div>

                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                  }
                  placeholder="/api/uploads/hero/... or /images/trips/..."
                  className="w-full rounded-[8px] border border-[#E2E8E4] bg-[#F9FAF9]/60 px-3 py-2 text-xs font-mono text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                />
              </div>

              {/* Right: Text, Altitude, Link, Order */}
              <div className="lg:col-span-7 space-y-4">
                {tripPresets.length > 0 && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="hero-trip-preset"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Quick-Fill from Trip (Optional)
                    </label>
                    <select
                      id="hero-trip-preset"
                      defaultValue=""
                      onChange={(e) => handleApplyTripPreset(e.target.value)}
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-[#F9FAF9] px-3 py-2 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    >
                      <option value="">
                        Select a trip to auto-fill title, altitude & link...
                      </option>
                      {tripPresets.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name} ({t.maxAltitude.toLocaleString("en-US")} M)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="hero-title"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Headline Title *
                    </label>
                    <input
                      id="hero-title"
                      type="text"
                      required
                      maxLength={120}
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g. Everest Base Camp Trek"
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="hero-subtitle"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Supporting Subtitle (Optional)
                    </label>
                    <input
                      id="hero-subtitle"
                      type="text"
                      maxLength={220}
                      value={form.subtitle}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          subtitle: e.target.value,
                        }))
                      }
                      placeholder="e.g. Walk beneath the world's highest peaks through Sherpa villages to Kala Patthar."
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hero-duration"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Duration (Optional)
                    </label>
                    <input
                      id="hero-duration"
                      type="text"
                      maxLength={40}
                      value={form.duration}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
                      placeholder="e.g. 14 Days"
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hero-altitude"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Max Elevation (Optional)
                    </label>
                    <input
                      id="hero-altitude"
                      type="text"
                      maxLength={40}
                      value={form.altitude}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          altitude: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5,644 M"
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="hero-link"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Destination Link URL
                    </label>
                    <input
                      id="hero-link"
                      type="text"
                      maxLength={300}
                      value={form.linkUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          linkUrl: e.target.value,
                        }))
                      }
                      placeholder="/destinations/everest-base-camp-trek"
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm font-mono text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hero-cta"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4a423a]"
                    >
                      Button Label
                    </label>
                    <input
                      id="hero-cta"
                      type="text"
                      maxLength={40}
                      value={form.ctaLabel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          ctaLabel: e.target.value,
                        }))
                      }
                      placeholder="Explore now"
                      className="w-full rounded-[8px] border border-[#E2E8E4] bg-white px-3.5 py-2.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E8E4]">
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1e1915]">
                      <span>Order</span>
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
                        className="w-20 rounded-[8px] border border-[#E2E8E4] px-2.5 py-1.5 text-sm text-[#1e1915] focus:border-[#F47716] focus:outline-none"
                      />
                    </label>

                    <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1e1915] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isPublished}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            isPublished: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#138443] rounded"
                      />
                      <span>Show on Homepage</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFormOpen(false);
                        setEditingId(null);
                      }}
                      className="rounded-[8px] border border-[#E2E8E4] px-4 py-2 text-xs font-semibold text-[#4a423a] hover:bg-[#F9FAF9] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F47716] hover:bg-[#C94E12] px-5 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
                    >
                      {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {saving
                          ? "Saving..."
                          : editingId
                          ? "Save Changes"
                          : "Create Slide"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Existing Slides List */}
        {items.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-[#E2E8E4] bg-white p-12 text-center space-y-3">
            <ImageIcon className="h-10 w-10 text-[#F47716]/70 mx-auto" />
            <h3 className="font-heading text-lg font-bold text-[#1e1915]">
              No Hero Slides Yet
            </h3>
            <p className="text-sm text-[#4a423a] max-w-md mx-auto">
              Add your first homepage hero photo and headline to showcase your flagship treks and expeditions.
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F47716] hover:bg-[#C94E12] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add First Hero Slide</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="rounded-[14px] border border-[#E2E8E4] bg-white overflow-hidden shadow-2xs flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-[#072413] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/60 to-transparent">
                    <span className="inline-flex items-center rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      Slide #{idx + 1} · Order {item.sortOrder}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        item.isPublished
                          ? "bg-[#F4F9F6] text-[#138443]"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Hidden"}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-heading text-base font-bold text-[#1e1915] line-clamp-1">
                        {item.title}
                      </h3>
                      {item.altitude && (
                        <span className="text-xs font-semibold text-[#F47716] shrink-0">
                          {item.altitude}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#4a423a] truncate">
                      {item.ctaLabel || "Explore now"} → {item.linkUrl}
                    </p>
                  </div>

                  {canWrite && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8E4]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === item.id || idx === 0}
                          onClick={() => handleMoveOrder(idx, -1)}
                          title="Move earlier"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E2E8E4] text-[#4a423a] hover:bg-[#F9FAF9] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            busyId === item.id || idx === items.length - 1
                          }
                          onClick={() => handleMoveOrder(idx, 1)}
                          title="Move later"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E2E8E4] text-[#4a423a] hover:bg-[#F9FAF9] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleTogglePublished(item)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#E2E8E4] px-2.5 py-1.5 text-xs font-medium text-[#4a423a] hover:bg-[#F9FAF9] cursor-pointer"
                        >
                          {item.isPublished ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5 text-[#138443]" />
                              <span>Publish</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[#E2E8E4] px-2.5 py-1.5 text-xs font-medium text-[#1e1915] hover:border-[#F47716] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
