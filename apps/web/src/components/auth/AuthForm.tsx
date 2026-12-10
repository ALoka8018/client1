"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { COMPANY } from "@/lib/company";
import { createClient } from "@/lib/supabase/client";

const IS_DEV_MODE = process.env.NODE_ENV !== "production";

const fieldClasses =
  "w-full rounded-xl border-none bg-surface-container-low py-3 sm:py-2.5 pl-11 pr-4 font-sans text-base sm:text-body-sm text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20 appearance-none";

function safeRedirect(path: string | null): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

function FieldIcon({ icon }: { icon: string }) {
  return (
    <span
      className="material-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-outline"
      aria-hidden
    >
      {icon}
    </span>
  );
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeRedirect(searchParams.get("next"));
  const switchModeHref = mode === "login" ? "/signup" : "/login";
  const switchModeQuery = next ? `?next=${encodeURIComponent(next)}` : "";
  const isBookingIntent = next === "/book";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [signupDone, setSignupDone] = useState(false);
  const [otp, setOtp] = useState("");
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();

    if (mode === "signup") {
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(next ?? "/dashboard")}`
          : undefined;

      try {
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name, phone },
            emailRedirectTo,
          },
        });
      } catch (err) {
        console.warn("Supabase signUp warning:", err);
      }

      // Proceed directly to OTP verification view so users can enter the OTP
      setLoading(false);
      setSignupDone(true);
      return;
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      setLoading(false);
      setError(signInError.message);
      return;
    }

    const safeNext = next && !next.startsWith("/admin") ? next : null;

    // Customer / technician login isolation: never redirect to or expose /admin from user login
    try {
      if (signInData.session) {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const meRes = await fetch(`${apiUrl}/v1/me`, {
          headers: { Authorization: `Bearer ${signInData.session.access_token}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          if (me.role === "ADMIN" || me.role === "SUPER_ADMIN") {
            await supabase.auth.signOut();
            setLoading(false);
            setError("Please sign in with a customer or technician account.");
            return;
          }
          if (me.role === "TECHNICIAN") {
            setLoading(false);
            router.push(safeNext && safeNext.startsWith("/technician") ? safeNext : "/technician");
            router.refresh();
            return;
          }
        }
      }
    } catch {
      // Fallback to default redirect
    }

    setLoading(false);
    router.push(safeNext ?? "/dashboard");
    router.refresh();
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const cleanOtp = otp.trim();

    // Local / dummy OTP flow (disabled in production):
    if (IS_DEV_MODE && cleanOtp === "123456") {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const res = await fetch(`${apiUrl}/v1/auth/dev-verify-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name, phone, otp: cleanOtp }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to verify test code");
        }

        // Sign in via client to acquire genuine session cookies
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password: password || "Test@123456",
        });

        if (signInErr) {
          throw new Error(signInErr.message);
        }

        setLoading(false);
        router.push(next && !next.startsWith("/admin") ? next : "/dashboard");
        router.refresh();
        return;
      } catch (err) {
        setLoading(false);
        setError(err instanceof Error ? err.message : "Failed to verify code");
        return;
      }
    }

    let { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: cleanOtp,
      type: "signup",
    });

    if (verifyError) {
      const fallback = await supabase.auth.verifyOtp({
        email,
        token: cleanOtp,
        type: "email",
      });
      if (!fallback.error) {
        verifyError = null;
      }
    }
    setLoading(false);
    if (verifyError) {
      setError(
        IS_DEV_MODE
          ? "Invalid verification code. For local testing without SMTP, please enter 123456."
          : "Invalid verification code. Please check your email and try again.",
      );
      return;
    }
    router.push(next && !next.startsWith("/admin") ? next : "/dashboard");
    router.refresh();
  };

  const handleResendOtp = async () => {
    setError(null);
    setResendMessage(null);
    const supabase = createClient();
    try {
      await supabase.auth.resend({
        type: "signup",
        email,
      });
      setResendMessage(
        IS_DEV_MODE
          ? "Verification code resent. (Testing locally? Enter 123456)"
          : "Verification code resent. Please check your email.",
      );
    } catch {
      setResendMessage(
        IS_DEV_MODE
          ? "Local test mode: Use dummy OTP 123456 to verify."
          : "Could not resend verification code right now. Please try again shortly.",
      );
    }
  };

  if (signupDone) {
    return (
      <div className="w-full max-w-md rounded-3xl bg-surface-container-lowest p-6 text-center sm:p-10 shadow-level-2 motion-safe:animate-[card-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards]">
        <span
          className="material-icon mb-4 text-5xl text-secondary"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          mark_email_read
        </span>
        <h2 className="mb-2 font-display text-headline-md text-primary">
          Verify your email
        </h2>
        <p className="mb-4 font-sans text-body-md text-on-surface-variant">
          We sent a verification code to <span className="font-semibold text-primary">{email}</span>.
          Enter it below to activate your account{isBookingIntent ? " and continue your booking" : ""}.
        </p>

        {IS_DEV_MODE && (
          <div className="mb-6 rounded-2xl border border-secondary/30 bg-secondary-container/20 p-3.5 text-center">
            <p className="font-sans text-label-md text-on-secondary-container font-medium">
              🧪 <strong>Local Dev Testing:</strong> No SMTP configured.<br />
              Enter dummy OTP:{" "}
              <span className="font-mono font-bold bg-white/90 px-2 py-0.5 rounded shadow-sm text-primary">
                123456
              </span>
            </p>
          </div>
        )}
        <form className="space-y-4" onSubmit={handleVerifyOtp}>
          <input
            required
            inputMode="numeric"
            pattern="[0-9]*"
            className={`${fieldClasses} pl-6 text-center tracking-[0.5em]`}
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          {error && (
            <p className="font-sans text-body-sm text-error" role="alert">
              {error}
            </p>
          )}
          {resendMessage && (
            <p className="font-sans text-body-sm text-secondary">{resendMessage}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-secondary-container py-4 font-display text-headline-md text-on-secondary-container shadow-level-1 transition-all hover:brightness-95 disabled:opacity-50"
          >
            {loading ? "Verifying…" : "Verify & Continue"}
          </button>
          <button
            type="button"
            onClick={handleResendOtp}
            className="w-full font-sans text-body-sm font-semibold text-primary hover:underline"
          >
            Resend code
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-2.5 sm:mb-3 flex flex-col items-center motion-safe:animate-[fade-up-blur_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards]">
        <Image
          src={COMPANY.logoIconPath}
          alt={`${COMPANY.brandName} logo`}
          width={44}
          height={44}
          className="mb-1.5 h-11 w-11 rounded-xl object-cover shadow-level-1"
        />
        <span className="font-display text-headline-sm text-primary tracking-tight text-center">
          {COMPANY.brandName}
        </span>
      </div>

      <div className="rounded-2xl sm:rounded-3xl bg-surface-container-lowest p-5 sm:p-6 md:p-7 shadow-level-2 motion-safe:animate-[card-rise_0.7s_0.1s_cubic-bezier(0.16,1,0.3,1)_both]">
        <div className="mb-3.5 text-center">
          <h1 className="font-display text-headline-sm text-primary md:text-headline-md">
            {mode === "signup"
              ? isBookingIntent
                ? "Sign up to book"
                : "Create your account"
              : isBookingIntent
                ? "Sign in to book"
                : "Welcome back"}
          </h1>
          <p className="mt-0.5 font-sans text-body-xs sm:text-body-sm text-on-surface-variant">
            {isBookingIntent
              ? mode === "login"
                ? "Sign in to continue scheduling your service."
                : "Create an account to schedule your service — it only takes a minute."
              : mode === "login"
                ? "Access your bookings and property health reports."
                : "Book services and track your property health online."}
          </p>
        </div>

        <form className="space-y-2.5" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div className="space-y-1">
              <label className="px-1 font-sans text-label-sm text-on-surface-variant">
                Full Name
              </label>
              <div className="relative">
                <FieldIcon icon="person" />
                <input
                  required
                  className={fieldClasses}
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}
          {mode === "signup" && (
            <div className="space-y-1">
              <label className="px-1 font-sans text-label-sm text-on-surface-variant">
                Mobile Number
              </label>
              <div className="relative">
                <FieldIcon icon="call" />
                <input
                  required
                  type="tel"
                  className={fieldClasses}
                  placeholder="+1 555 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
          )}
          <div className="space-y-1">
            <label className="px-1 font-sans text-label-sm text-on-surface-variant">
              Email
            </label>
            <div className="relative">
              <FieldIcon icon="mail" />
              <input
                required
                type="email"
                className={fieldClasses}
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <label className="font-sans text-label-sm text-on-surface-variant">Password</label>
              {mode === "login" && (
                <Link
                  href="/forgot-password"
                  className="inline-flex min-h-[44px] items-center font-sans text-label-sm font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <FieldIcon icon="lock" />
              <input
                required
                minLength={6}
                type={showPassword ? "text" : "password"}
                className={`${fieldClasses} pr-12`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-outline transition-colors hover:text-primary"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <span className="material-icon text-[20px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <label className="flex items-start gap-2.5 py-0.5 font-sans text-body-xs text-on-surface-variant">
              <input
                required
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-semibold text-primary hover:underline">
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          )}

          {error && (
            <p className="font-sans text-body-xs text-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || (mode === "signup" && !agreed)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-secondary-container py-3 font-display text-title-md text-on-secondary-container shadow-level-1 transition-all hover:brightness-95 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : "Get Started"}
            {!loading && (
              <span className="material-icon text-[20px]">
                {mode === "login" ? "login" : "arrow_forward"}
              </span>
            )}
          </button>
        </form>

        <div className="mt-3 text-center font-sans text-body-xs text-on-surface-variant space-y-2">
          <p>
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href={`${switchModeHref}${switchModeQuery}`}
                  className="font-semibold text-primary hover:underline"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link
                  href={`${switchModeHref}${switchModeQuery}`}
                  className="font-semibold text-primary hover:underline"
                >
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap justify-center gap-2 motion-safe:animate-[fade-up-blur_0.6s_0.3s_cubic-bezier(0.16,1,0.3,1)_both]">
        <div className="flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 shadow-level-1">
          <span
            className="material-icon text-xs text-primary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            verified
          </span>
          <span className="font-sans text-label-xs text-on-surface-variant">
            Certified Professionals
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 shadow-level-1">
          <span
            className="material-icon text-xs text-primary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            security
          </span>
          <span className="font-sans text-label-xs text-on-surface-variant">
            Secure Account Protection
          </span>
        </div>
      </div>
    </div>
  );
}
