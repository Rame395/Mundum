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
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#f6fbf8]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#13382c] text-[#ecc077] shadow-md">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b3751e]">
            Admin Recovery
          </p>
          <h1 className="font-heading font-bold text-3xl text-[#1e1915]">
            Reset Admin Password
          </h1>
          <p className="text-sm text-[#4a423a]">
            Single-use recovery links expire in 30 minutes and sign out all active sessions.
          </p>
        </div>

        <div className="rounded-[20px] border border-[#cde4d6] bg-white p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(19,56,44,0.18)]">
          {sentMessage ? (
            <div className="space-y-4 text-center py-4">
              <MailCheck className="h-10 w-10 text-[#208048] mx-auto" />
              <p className="text-sm text-[#1e1915] font-medium">{sentMessage}</p>
              <p className="text-xs text-[#6b6258]">
                (In local development without SMTP, inspect your server console logs for the reset URL.)
              </p>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#208048] hover:underline"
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
                  className="block text-xs font-bold uppercase tracking-wider text-[#1b564a]"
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
                  className="w-full rounded-[10px] border border-[#cde4d6] bg-[#f6fbf8] px-4 py-3 text-sm text-[#1e1915] placeholder:text-[#8c8175] focus:border-[#208048] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208048]/15"
                />
              </div>

              <TurnstileWidget theme="light" onToken={setTurnstileToken} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#208048] hover:bg-[#1b564a] px-5 py-3 text-sm font-bold text-white disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {submitting ? "Sending..." : "Send Recovery Link"}
              </button>

              <div className="text-center">
                <Link
                  href="/admin/login"
                  className="text-xs font-semibold text-[#208048] hover:underline"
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
