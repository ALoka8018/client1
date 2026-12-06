"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { PayNowButton } from "@/components/payments/PayNowButton";
import { SERVICE_AREA_CITIES } from "@/lib/serviceAreas";
import { trackBookingSubmitted } from "@/lib/tracking";

type Service = {
  id: string;
  categoryId: string;
  category: { id: string; key: string; label: string; icon: string | null };
  title: string;
  description: string;
  imageUrl: string | null;
  rating: string;
  priceLabel: string;
  priceAmount: string;
  priceUnit: string | null;
  ctaType: string;
  active: boolean;
};

type Invoice = {
  id: string;
  number: string;
  amount: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "VOID";
  bookingId: string;
};

const PROPERTY_TYPES = ["RESIDENTIAL", "COMMERCIAL", "INDUSTRIAL", "INFRASTRUCTURE"] as const;
const PROPERTY_TYPE_LABELS: Record<(typeof PROPERTY_TYPES)[number], string> = {
  RESIDENTIAL: "Residential",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  INFRASTRUCTURE: "Infrastructure",
};
const OTHER_CITY_OPTION = "__OTHER__";
const FALLBACK_CITIES = SERVICE_AREA_CITIES.filter((c) => c !== "Pan-India Dispatch");

const fieldClasses =
  "w-full rounded-2xl border-none bg-surface-container-low px-4 py-3.5 font-sans text-base text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20 appearance-none sm:px-6 sm:py-4";

export function BookingForm() {
  const [submitted, setSubmitted] = useState(false);
  const [createdBookingCode, setCreatedBookingCode] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [propertyType, setPropertyType] = useState<(typeof PROPERTY_TYPES)[number]>(
    PROPERTY_TYPES[0],
  );
  const [availableCities, setAvailableCities] = useState<string[]>(FALLBACK_CITIES);
  const [city, setCity] = useState(FALLBACK_CITIES[0] ?? OTHER_CITY_OPTION);
  const [customCity, setCustomCity] = useState("");
  const [date, setDate] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [pendingInvoice, setPendingInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/services`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Service[]) => {
        if (!cancelled) setServices(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setServices([]);
      });

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/service-areas`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { cities?: string[] } | null) => {
        if (cancelled || !data?.cities?.length) return;
        const merged = Array.from(new Set([...data.cities, ...FALLBACK_CITIES]));
        setAvailableCities(merged);
        setCity((prev) => (merged.includes(prev) ? prev : merged[0]));
      })
      .catch(() => {
        // Keep fallback cities
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileName(event.target.files?.[0]?.name ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setError("Your session expired. Please sign in again.");
      setLoading(false);
      return;
    }

    const resolvedCity = city === OTHER_CITY_OPTION ? customCity.trim() : city;
    if (!resolvedCity) {
      setError("Please enter your city name.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          propertyType,
          city: resolvedCity,
          phone: phone || undefined,
          scheduledAt: new Date(date).toISOString(),
          problemDescription,
          serviceId: selectedServiceId || undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (data?.code) {
        setCreatedBookingCode(data.code);
      }
      trackBookingSubmitted({
        bookingCode: data?.code,
        city: resolvedCity,
        serviceId: selectedServiceId || undefined,
        phone: phone || undefined,
      });
      if (data?.invoice && data.invoice.status === "PENDING") {
        setPendingInvoice(data.invoice as Invoice);
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/40 bg-surface-container-lowest p-5 shadow-xl shadow-primary/5 sm:p-8 md:rounded-[32px] md:p-12">
      <div className="mb-8 flex items-center gap-4 sm:mb-10">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container">
          <span className="material-icon">event_available</span>
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-headline-md text-primary">
            Schedule a Service
          </h2>
          <p className="font-sans text-body-sm text-on-surface-variant sm:text-body-md">
            Fill in the details for a precision quote.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-primary/5 p-8 sm:p-12 text-center">
          <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <span className="material-icon text-4xl">check_circle</span>
          </div>
          <h3 className="font-display text-headline-md text-primary">
            Inspection Booked Successfully!
          </h3>
          {createdBookingCode && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono font-bold text-primary">
              <span>Booking Code:</span>
              <span className="text-secondary">{createdBookingCode}</span>
            </div>
          )}
          <p className="max-w-md font-sans text-body-sm text-on-surface-variant">
            Your inspection request has been logged. Our dispatch team is reviewing your reported seepage issue and assigning a certified field technician.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
            <Link
              href="/bookings"
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-primary text-white font-sans text-xs font-bold text-center hover:opacity-90 transition-opacity shadow-xs"
            >
              View in My Bookings →
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-outline-variant/30 text-on-surface-variant font-sans text-xs font-semibold text-center hover:bg-surface-container transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      ) : pendingInvoice ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-primary/5 py-16 text-center">
          <span className="material-icon text-5xl text-primary">
            payments
          </span>
          <h3 className="font-display text-headline-md text-primary-container">
            Complete Your Payment
          </h3>
          <p className="max-w-sm font-sans text-body-md text-on-surface-variant">
            Your booking is confirmed. Pay the invoice of{" "}
            <span className="font-bold text-primary">₹{pendingInvoice.amount}</span>{" "}
            now to secure priority scheduling, or pay later from your bookings page.
          </p>
          <PayNowButton
            invoiceId={pendingInvoice.id}
            amount={pendingInvoice.amount}
            size="lg"
            onPaid={() => setSubmitted(true)}
          />
          <button
            type="button"
            className="font-sans text-label-md text-on-surface-variant underline transition-colors hover:text-primary"
            onClick={() => setSubmitted(true)}
          >
            Pay later from your bookings page
          </button>
        </div>
      ) : (
        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Phone Number
              </label>
              <input
                required
                type="tel"
                placeholder="+91 98765 43210"
                className={fieldClasses}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Property Type
              </label>
              <select
                className={fieldClasses}
                value={propertyType}
                onChange={(e) =>
                  setPropertyType(e.target.value as (typeof PROPERTY_TYPES)[number])
                }
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {PROPERTY_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Service Location (City)
              </label>
              <select className={fieldClasses} value={city} onChange={(e) => setCity(e.target.value)}>
                {availableCities.map((cityOption) => (
                  <option key={cityOption} value={cityOption}>
                    {cityOption}
                  </option>
                ))}
                <option value={OTHER_CITY_OPTION}>Other City (Anywhere in India)</option>
              </select>
              {city === OTHER_CITY_OPTION && (
                <input
                  required
                  placeholder="Enter your city / town & pincode"
                  className={fieldClasses}
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                />
              )}
            </div>
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Preferred Visit Date
              </label>
              <input
                required
                type="date"
                className={fieldClasses}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Service (Optional)
            </label>
            <select
              className={fieldClasses}
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
            >
              <option value="">No specific service (request a quote)</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title} — {service.priceLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Problem Description
            </label>
            <textarea
              required
              rows={4}
              placeholder="Briefly describe the engineering issue you're facing..."
              className={`${fieldClasses} resize-none`}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Upload Site Images (Optional)
            </label>
            <label
              htmlFor="site-images"
              className="group flex h-48 cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-outline bg-surface-container-low text-center transition-all hover:scale-[1.01] hover:bg-surface-container"
            >
              <span className="material-icon mb-3 text-4xl text-outline transition-colors group-hover:text-primary">
                cloud_upload
              </span>
              <p className="font-sans text-label-md text-on-surface-variant">
                {fileName ?? "Drop files here or click to browse"}
              </p>
              <p className="mt-1 text-xs text-outline">PNG, JPG up to 10MB</p>
              <input
                id="site-images"
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {error && (
            <p className="font-sans text-body-sm text-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-secondary py-4 font-display text-headline-sm text-on-secondary shadow-lg shadow-secondary/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:py-5 sm:text-headline-md"
          >
            {loading ? "Submitting…" : "Confirm Appointment"}
          </button>
        </form>
      )}
    </div>
  );
}
