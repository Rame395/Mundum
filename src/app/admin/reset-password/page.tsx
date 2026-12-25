"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import { evaluatePasswordStrength } from "@/lib/auth/validation";

function AdminResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const strength = evaluatePasswordStrength(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch("/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while updating password.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-4 text-center py-4">
        <p className="text-sm font-medium text-rose-700">
          Missing or invalid password reset token.
        </p>
        <Link
          href="/admin/forgot-password"
          className="inline-block text-sm font-semibold text-[#138443] hover:underline"
        >
          Request a New Reset Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4 text-center py-4">
        <CheckCircle2 className="h-10 w-10 text-[#138443] mx-auto" />
        <h2 className="font-heading font-bold text-2xl text-[#1e1915]">
          Password Updated
        </h2>
        <p className="text-sm text-[#4a423a]">
          All previous administrator sessions have been terminated. Sign in with your new password and verification code.
        </p>
        <Link
          href="/admin/login"
          className="inline-block rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-6 py-2.5 text-sm font-bold text-white"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="new-admin-pass"
          className="block text-xs font-bold uppercase tracking-wider text-[#138443]"
        >
          New Password (12+ characters)
        </label>
        <input
          id="new-admin-pass"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 12 characters"
          className="w-full rounded-[10px] border border-[#DCE9E1] bg-[#F8FBF9] px-4 py-3 text-sm text-[#1e1915] placeholder:text-[#8c8175] focus:border-[#138443] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138443]/15"
        />
        <div className="pt-1 space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[#F4F9F6] overflow-hidden">
            <div
              className={`h-full transition-all ${
                strength.score >= 3
                  ? "bg-[#138443]"
                  : strength.score === 2
                  ? "bg-[#F47716]"
                  : "bg-rose-500"
              }`}
              style={{ width: `${strength.score * 25}%` }}
            />
          </div>
          <p className="text-xs font-medium text-[#6b6258]">{strength.label}</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm-admin-pass"
          className="block text-xs font-bold uppercase tracking-wider text-[#138443]"
        >
          Confirm New Password
        </label>
        <input
          id="confirm-admin-pass"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-[10px] border border-[#DCE9E1] bg-[#F8FBF9] px-4 py-3 text-sm text-[#1e1915] focus:border-[#138443] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138443]/15"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !strength.meetsMinLength}
        className="w-full rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-3 text-sm font-bold text-white disabled:opacity-60 cursor-pointer shadow-sm"
      >
        {submitting ? "Updating..." : "Save New Password"}
      </button>
    </form>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#F8FBF9]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#0B3D20] text-[#FFAD5C] shadow-md">
            <KeyRound className="h-6 w-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C94E12]">
            Credential Recovery
          </p>
          <h1 className="font-heading font-bold text-3xl text-[#1e1915]">
            Set New Admin Password
          </h1>
        </div>

        <div className="rounded-[20px] border border-[#DCE9E1] bg-white p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(19,56,44,0.18)]">
          <Suspense
            fallback={
              <div className="py-8 text-center text-sm font-medium text-[#138443]">
                Validating token...
              </div>
            }
          >
            <AdminResetForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
