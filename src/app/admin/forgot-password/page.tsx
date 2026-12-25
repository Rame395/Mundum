"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck, ShieldAlert } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await authFetch("/api/admin/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to process request.");
        return;
      }
      setSentMessage(
        json.message ||
          "If an active administrator account matches that email, reset instructions have been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#F8FBF9]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#0B3D20] text-[#FFAD5C] shadow-md">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C94E12]">
            Admin Recovery
          </p>
          <h1 className="font-heading font-bold text-3xl text-[#1e1915]">
            Reset Admin Password
          </h1>
          <p className="text-sm text-[#4a423a]">
            Single-use recovery links expire in 30 minutes and sign out all active sessions.
          </p>
        </div>

        <div className="rounded-[20px] border border-[#DCE9E1] bg-white p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(19,56,44,0.18)]">
          {sentMessage ? (
            <div className="space-y-4 text-center py-4">
              <MailCheck className="h-10 w-10 text-[#138443] mx-auto" />
              <p className="text-sm text-[#1e1915] font-medium">{sentMessage}</p>
              <p className="text-xs text-[#6b6258]">
                (In local development without SMTP, inspect your server console logs for the reset URL.)
              </p>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#138443] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to Admin Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="forgot-admin-email"
                  className="block text-xs font-bold uppercase tracking-wider text-[#138443]"
                >
                  Administrator Email
                </label>
                <input
                  id="forgot-admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ommundumtreks.com"
                  className="w-full rounded-[10px] border border-[#DCE9E1] bg-[#F8FBF9] px-4 py-3 text-sm text-[#1e1915] placeholder:text-[#8c8175] focus:border-[#138443] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138443]/15"
                />
              </div>

              <TurnstileWidget theme="light" onToken={setTurnstileToken} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-3 text-sm font-bold text-white disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {submitting ? "Sending..." : "Send Recovery Link"}
              </button>

              <div className="text-center">
                <Link
                  href="/admin/login"
                  className="text-xs font-semibold text-[#138443] hover:underline"
                >
                  ← Back to Admin Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
