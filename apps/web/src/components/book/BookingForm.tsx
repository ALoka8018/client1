"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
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

const PROPERTY_TYPES = ["RESIDENTIAL", "COMMERCIAL", "INDUSTRIAL", "INFRASTRUCTURE"] as const;
const PROPERTY_TYPE_LABELS: Record<(typeof PROPERTY_TYPES)[number], string> = {
  RESIDENTIAL: "Residential",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  INFRASTRUCTURE: "Infrastructure",
};
const OTHER_CITY_OPTION = "__OTHER__";
const FALLBACK_CITIES = SERVICE_AREA_CITIES.filter((c) => c !== "Pan-India Dispatch");
const MAX_UPLOAD_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);

const fieldClasses =
  "w-full rounded-2xl border-none bg-surface-container-low px-4 py-3.5 font-sans text-base text-on-surface outline-none transition-all focus:ring-2 focus:ring-primary/20 appearance-none sm:px-6 sm:py-4";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function BookingForm() {
  const [submitted, setSubmitted] = useState(false);
  const [createdBookingCode, setCreatedBookingCode] = useState<string | null>(null);
  const [uploadedPhotoCount, setUploadedPhotoCount] = useState(0);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [phone, setPhone] = useState("");
  const [propertyType, setPropertyType] = useState<(typeof PROPERTY_TYPES)[number]>(
    PROPERTY_TYPES[0],
  );
  const [availableCities, setAvailableCities] = useState<string[]>(FALLBACK_CITIES);
  const [city, setCity] = useState(FALLBACK_CITIES[0] ?? OTHER_CITY_OPTION);
  const [customCity, setCustomCity] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [date, setDate] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const paramServiceId = params.get("serviceId");
    const paramCity = params.get("city")?.trim();
    const paramPincode = params.get("pincode")?.trim();

    Promise.resolve().then(() => {
      if (cancelled) return;
      if (paramServiceId) setSelectedServiceId(paramServiceId);
      if (paramPincode && /^[1-9][0-9]{5}$/.test(paramPincode)) {
        setPincode(paramPincode);
      }
    });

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
        if (cancelled) return;
        const dbCities = data?.cities?.length ? data.cities : [];
        const merged = Array.from(new Set([...dbCities, ...FALLBACK_CITIES]));
        setAvailableCities(merged);

        if (paramCity && paramCity !== "Pan-India Dispatch") {
          const matched = merged.find(
            (c) => c.toLowerCase() === paramCity.toLowerCase(),
          );
          if (matched) {
            setCity(matched);
          } else {
            setCity(OTHER_CITY_OPTION);
            setCustomCity(paramCity);
          }
        } else if (merged.length > 0) {
          setCity((prev) => (merged.includes(prev) ? prev : merged[0]));
        }
      })
      .catch(() => {
        if (!cancelled && paramCity && paramCity !== "Pan-India Dispatch") {
          const matched = FALLBACK_CITIES.find(
            (c) => c.toLowerCase() === paramCity.toLowerCase(),
          );
          if (matched) {
            setCity(matched);
          } else {
            setCity(OTHER_CITY_OPTION);
            setCustomCity(paramCity);
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const incoming = Array.from(event.target.files ?? []);
    if (incoming.length === 0) return;

    const valid: File[] = [];
    for (const file of incoming) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setError("Only PNG, JPG, and WebP images are supported.");
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`"${file.name}" exceeds the 10MB limit.`);
        continue;
      }
      valid.push(file);
    }

    setSelectedFiles((prev) => [...prev, ...valid].slice(0, MAX_UPLOAD_FILES));
    event.target.value = "";
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setUploadWarning(null);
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

    const trimmedPincode = pincode.trim();
    if (trimmedPincode && !/^[1-9][0-9]{5}$/.test(trimmedPincode)) {
      setError("Please enter a valid 6-digit Indian pincode.");
      setLoading(false);
      return;
    }

    try {
      const scheduledIso = date.includes("T")
        ? new Date(date).toISOString()
        : new Date(`${date}T10:00:00`).toISOString();

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          propertyType,
          city: resolvedCity,
          addressLine: addressLine.trim() || undefined,
          pincode: trimmedPincode || undefined,
          phone: phone.trim() || undefined,
          scheduledAt: scheduledIso,
          problemDescription: problemDescription.trim(),
          serviceId: selectedServiceId || undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      const data = (await res.json()) as { id?: string; code?: string };
      if (data?.code) {
        setCreatedBookingCode(data.code);
      }

      let uploadedCount = 0;
      let failedUploads = 0;

      if (data?.id && selectedFiles.length > 0) {
        for (const file of selectedFiles) {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("photoType", "BEFORE");
          const uploadRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/v1/bookings/${data.id}/attachments`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${session.access_token}`,
              },
              body: formData,
            },
          ).catch(() => null);

          if (uploadRes?.ok) {
            uploadedCount += 1;
          } else {
            failedUploads += 1;
          }
        }
      }

      setUploadedPhotoCount(uploadedCount);
      if (failedUploads > 0) {
        setUploadWarning(
          `${failedUploads} photo${failedUploads === 1 ? "" : "s"} could not be uploaded right now. You can add photos anytime from your Booking History.`,
        );
      }

      trackBookingSubmitted({
        bookingCode: data?.code,
        city: resolvedCity,
        serviceId: selectedServiceId || undefined,
        phone: phone || undefined,
      });

      setSubmitted(true);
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
            Book a Service Enquiry
          </h2>
          <p className="font-sans text-body-sm text-on-surface-variant sm:text-body-md">
            No upfront payment required. Share your issue &amp; photos — pay cash or UPI only after our engineer resolves the problem.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-primary/5 p-8 sm:p-12 text-center">
          <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <span className="material-icon text-4xl">check_circle</span>
          </div>
          <h3 className="font-display text-headline-md text-primary">
            Enquiry &amp; Booking Confirmed!
          </h3>
          {createdBookingCode && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono font-bold text-primary">
              <span>Booking Code:</span>
              <span className="text-secondary">{createdBookingCode}</span>
            </div>
          )}
          <p className="max-w-md font-sans text-body-sm text-on-surface-variant">
            Your enquiry is saved to your booking history. Our engineer will contact you to confirm the visit, inspect your property, and solve the issue. You can pay in cash or via UPI directly after the work is completed.
          </p>
          {uploadedPhotoCount > 0 && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-sans text-xs font-semibold text-emerald-700">
              <span className="material-icon text-sm">photo_camera</span>
              {uploadedPhotoCount} clarification photo{uploadedPhotoCount === 1 ? "" : "s"} attached
            </p>
          )}
          {uploadWarning && (
            <p className="max-w-md font-sans text-xs text-amber-700" role="status">
              {uploadWarning}
            </p>
          )}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
            <Link
              href="/bookings"
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-primary text-white font-sans text-xs font-bold text-center hover:opacity-90 transition-opacity shadow-xs"
            >
              View Booking History →
            </Link>
            <Link
              href="/account"
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-outline-variant/30 text-on-surface-variant font-sans text-xs font-semibold text-center hover:bg-surface-container transition-colors"
            >
              Go to My Profile
            </Link>
          </div>
        </div>
      ) : (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Phone Number *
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
                Service Location (City) *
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
                  placeholder="Enter your city / town name"
                  className={fieldClasses}
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                />
              )}
            </div>
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Preferred Visit Date *
              </label>
              <input
                required
                type="date"
                min={getTodayDateString()}
                className={fieldClasses}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                House / Flat / Area Address (Optional)
              </label>
              <input
                placeholder="e.g. Plot 42, Indiranagar 2nd Stage"
                className={fieldClasses}
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="px-1 font-sans text-label-md text-on-surface-variant">
                Pincode (Optional)
              </label>
              <input
                inputMode="numeric"
                maxLength={6}
                placeholder="e.g. 560038"
                className={fieldClasses}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Service Category (Optional)
            </label>
            <select
              className={fieldClasses}
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
            >
              <option value="">General Inspection / Not sure yet</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title} — {service.priceLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Problem Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Describe the seepage, dampness, or leakage issue so our engineer knows what tools to bring..."
              className={`${fieldClasses} resize-none`}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <label className="px-1 font-sans text-label-md text-on-surface-variant">
              Upload Site Photos for Clarification (Optional, up to {MAX_UPLOAD_FILES})
            </label>
            <label
              htmlFor="site-images"
              className="group flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-outline bg-surface-container-low px-4 py-6 text-center transition-all hover:scale-[1.01] hover:bg-surface-container"
            >
              <span className="material-icon mb-2 text-4xl text-outline transition-colors group-hover:text-primary">
                cloud_upload
              </span>
              <p className="font-sans text-label-md text-on-surface-variant">
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} photo${selectedFiles.length === 1 ? "" : "s"} selected — click to add more`
                  : "Click to select photos of the affected wall, ceiling, or pipe"}
              </p>
              <p className="mt-1 text-xs text-outline">PNG, JPG, WebP up to 10MB each</p>
              <input
                id="site-images"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {selectedFiles.length > 0 && (
              <ul className="space-y-2">
                {selectedFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-surface-container-low px-4 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="material-icon text-base text-primary">image</span>
                      <span className="truncate font-semibold text-on-surface">{file.name}</span>
                      <span className="shrink-0 text-outline">
                        ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="shrink-0 font-bold text-error hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-primary/5 px-4 py-3 text-xs text-on-surface-variant">
            <span className="material-icon text-base text-primary shrink-0 mt-0.5">
              verified_user
            </span>
            <span>
              <strong>Zero Online Payment Required:</strong> Submitting this enquiry is completely free. Once our engineer inspects and resolves the issue, you can pay directly in cash or via UPI.
            </span>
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
            {loading ? "Submitting Enquiry…" : "Submit Booking Enquiry"}
          </button>
        </form>
      )}
    </div>
  );
}
