"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { cn } from "@repo/ui/cn";
import { Badge } from "@repo/ui/Badge";
import { buttonClasses } from "@repo/ui/Button";
import { trackLeadCaptured, trackServiceAreaCheck } from "@/lib/tracking";

type CheckResult = {
  available: boolean;
  panIndia?: boolean;
  radiusKm?: number;
  city?: string;
  area?: string;
  pincode?: string;
  reason?: string;
};

export function ServiceAreaCheck({ className }: { className?: string }) {
  const [query, setQuery] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  const handleCheck = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecking(true);
    setResult(null);
    setLeadSubmitted(false);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/service-areas/check?query=${encodeURIComponent(query.trim())}`,
      );
      const data: CheckResult = res.ok ? await res.json() : { available: false };
      setResult(data);
      trackServiceAreaCheck(query.trim(), Boolean(data.available));
    } catch {
      setResult({ available: false });
      trackServiceAreaCheck(query.trim(), false);
    } finally {
      setChecking(false);
    }
  };

  const handleLeadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLeadError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: leadName, phone: leadPhone, area: query.trim() }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setLeadError(body?.error ?? "Could not submit. Please try again.");
        return;
      }

      setLeadSubmitted(true);
      trackLeadCaptured("service_area_waitlist", leadPhone);
    } catch {
      setLeadError("Could not reach the server. Please try again.");
    }
  };

  const bookHref = (() => {
    const params = new URLSearchParams();
    if (result?.city && result.city !== "Pan-India Dispatch") {
      params.set("city", result.city);
    }
    if (result?.pincode) {
      params.set("pincode", result.pincode);
    }
    const qs = params.toString();
    return qs ? `/book?${qs}` : "/book";
  })();

  return (
    <div className={cn("glass rounded-3xl border border-white/50 p-5 sm:p-6 md:p-8", className)}>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-container/10">
          <span className="material-icon text-primary">location_on</span>
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-headline-sm text-primary-container">
            Check service availability in your city
          </h3>
          <p className="font-sans text-body-sm text-on-surface-variant">
            Enter your city name or 6-digit pincode to check engineer dispatch availability.
          </p>
        </div>
      </div>

      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleCheck}>
        <input
          required
          minLength={2}
          placeholder="e.g. Bengaluru or 560001"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full min-w-0 rounded-2xl border-none bg-surface-container-low px-4 font-sans text-base text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20 sm:h-14 sm:px-5"
        />
        <button
          type="submit"
          disabled={checking}
          className={buttonClasses({
            variant: "accent",
            size: "lg",
            className: "h-12 w-full shrink-0 rounded-2xl px-5 sm:h-14 sm:w-auto",
          })}
        >
          {checking ? "Checking…" : "Check"}
        </button>
      </form>

      {result?.available && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary/5 p-4 sm:flex-row sm:items-center">
          <div>
            <Badge variant="primary">
              {result.panIndia ? "Service Available · Pan-India" : "Service Available in Your Area"}
            </Badge>
            <p className="mt-2 font-sans text-body-sm text-on-surface-variant">
              Serving {result.area ?? result.city}
              {result.city && result.area && !result.panIndia ? `, ${result.city}` : ""}
              {result.city && result.panIndia && result.city !== "Pan-India Dispatch"
                ? ` (${result.city})`
                : ""}
              {result.radiusKm ? ` · ${result.radiusKm}km hub radius` : ""}.
            </p>
          </div>
          <Link href={bookHref} className={buttonClasses({ variant: "accent", size: "sm", className: "w-full sm:w-auto min-h-[44px]" })}>
            Book Enquiry
          </Link>
        </div>
      )}

      {result && !result.available && (
        <div className="mt-5 rounded-2xl bg-error-container/40 p-4">
          <Badge variant="error">
            {result.reason ? "Invalid city or pincode" : "Not yet in this area"}
          </Badge>
          <p className="mt-2 font-sans text-body-sm text-on-surface-variant">
            {result.reason ??
              "We're expanding across India rapidly. Leave your details and we'll reach out when we launch in your city."}
          </p>

          {leadSubmitted ? (
            <p className="mt-4 font-sans text-body-sm font-semibold text-primary">
              Thanks! We&apos;ll be in touch as soon as we&apos;re available in your area.
            </p>
          ) : (
            <form className="mt-4 space-y-3" onSubmit={handleLeadSubmit}>
              <input
                required
                placeholder="Your name"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="w-full rounded-2xl border-none bg-surface-container-low px-6 py-3 font-sans text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                required
                type="tel"
                placeholder="Phone number"
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                className="w-full rounded-2xl border-none bg-surface-container-low px-6 py-3 font-sans text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
              />
              {leadError && (
                <p className="font-sans text-body-sm text-error" role="alert">
                  {leadError}
                </p>
              )}
              <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Notify me when available
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
