"use client";

import Image from "next/image";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { authFetch } from "@/lib/auth/client";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await authFetch("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          rememberMe,
          rememberDays: 10,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        nextStep?: "mfa_setup" | "mfa_verify" | "done";
      };

      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid email or password");
        return;
      }

      const verifyParams = new URLSearchParams();
      verifyParams.set("remember", rememberMe ? "1" : "0");
      if (nextPath) {
        verifyParams.set("next", nextPath);
      }
      const nextOnlyQs = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";

      if (json.nextStep === "mfa_setup") {
        router.push(`/admin/mfa-setup${nextOnlyQs}`);
      } else if (json.nextStep === "mfa_verify") {
        router.push(`/admin/mfa-verify?${verifyParams.toString()}`);
      } else {
        router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-xs font-bold uppercase tracking-wider text-[#138443]"
        >
          Email Address
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@ommundumtreks.com"
          className="w-full rounded-[10px] border border-[#DCE9E1] bg-[#F8FBF9] px-4 py-3 text-sm text-[#1e1915] placeholder:text-[#8c8175] transition-colors focus:border-[#138443] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138443]/15"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="admin-password"
            className="block text-xs font-bold uppercase tracking-wider text-[#138443]"
          >
            Password
          </label>
          <Link
            href="/admin/forgot-password"
            className="text-xs font-semibold text-[#138443] hover:text-[#0D5C2E] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full rounded-[10px] border border-[#DCE9E1] bg-[#F8FBF9] px-4 py-3 pr-11 text-sm text-[#1e1915] placeholder:text-[#8c8175] transition-colors focus:border-[#138443] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138443]/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b6258] hover:text-[#1e1915] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="admin-remember-me"
          className="flex items-center gap-2.5 text-sm font-medium text-[#1e1915] cursor-pointer select-none"
        >
          <input
            id="admin-remember-me"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded-[4px] border-[#DCE9E1] text-[#138443] accent-[#138443] focus:ring-[#138443]/30 cursor-pointer"
          />
          <span>Remember me for 10 days</span>
        </label>
        <p className="pl-6 text-xs text-[#6b6258]">
          Skip verification codes on this browser for 10 days.
        </p>
      </div>

      <TurnstileWidget theme="light" onToken={setTurnstileToken} />

      <button
        type="submit"
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2 rounded-full bg-[#138443] hover:bg-[#0D5C2E] px-5 py-3 text-sm font-bold text-white transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
      >
        <Lock className="h-4 w-4" />
        <span>{submitting ? "Signing in..." : "Sign In to Studio"}</span>
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#F8FBF9]">
      <div className="w-full max-w-[960px] rounded-[24px] border border-[#DCE9E1] bg-white shadow-[0_24px_64px_-24px_rgba(19,56,44,0.2)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Full-Clarity Mountain Photo Panel */}
        <aside className="hidden md:flex md:col-span-5 relative flex-col justify-between p-8 text-white overflow-hidden bg-[#0B3D20]">
          <Image
            src="/images/trips/hero-ama-dablam.jpg"
            alt="Himalayan peaks of Khumbu"
            fill
            priority
            sizes="420px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/85"
          />

          <div className="relative z-10 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/mundum_mark.png"
              alt="Mundum Travels"
              className="h-10 w-auto object-contain"
            />
            <div>
              <p className="font-heading text-base font-extrabold tracking-tight text-white">
                Mundum <span className="text-[#FFAD5C]">Studio</span>
              </p>
              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#FFAD5C]">
                Kathmandu HQ
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFAD5C]">
                Operations Portal
              </p>
              <h2 className="font-heading text-2xl font-bold text-white leading-snug drop-shadow">
                Himalayan Catalog &amp; Guest Bookings
              </h2>
              <p className="text-xs leading-relaxed text-white/85">
                Manage treks, itineraries, travel guides, reviews, and live client requests.
              </p>
            </div>

            <ul className="space-y-2.5 pt-4 border-t border-white/20 text-xs text-white/90">
              <li className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/45 text-[#FFAD5C]">
                  <Clock className="h-3.5 w-3.5" />
                </span>
                <span>10-day trusted device sessions</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/45 text-[#FFAD5C]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span>Email verification on new browsers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/45 text-[#FFAD5C]">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <span>Protected Mundum workspace</span>
              </li>
            </ul>
          </div>
        </aside>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white">
          <div className="space-y-6">
            <div className="flex items-center gap-3 md:hidden pb-4 border-b border-[#DCE9E1]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B3D20] p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mundum_mark.png"
                  alt="Mundum Travels"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C94E12]">
                  Operations Portal
                </p>
                <p className="text-sm font-bold text-[#1e1915]">
                  Mundum Travels
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-[#F4F9F6] border border-[#DCE9E1] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#138443]">
                Authorized Access Only
              </span>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1e1915] tracking-tight pt-1">
                Administrator Sign In
              </h1>
              <p className="text-sm text-[#4a423a]">
                Enter your credentials to launch the Mundum Studio workspace.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="py-12 text-center text-sm font-medium text-[#138443]">
                  Loading sign-in form...
                </div>
              }
            >
              <AdminLoginForm />
            </Suspense>
          </div>

          <div className="mt-8 pt-4 border-t border-[#F4F9F6] flex items-center justify-between text-xs text-[#6b6258]">
            <span>Gairidhara, Kathmandu · Admin</span>
            <Link
              href="/"
              className="font-semibold text-[#138443] hover:underline transition-colors"
            >
              ← Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
