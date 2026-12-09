"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@repo/ui/cn";
import { Button, buttonClasses } from "@repo/ui/Button";
import { Input, Textarea } from "@repo/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { ReviewAction } from "@/components/bookings/ReviewAction";
import {
  type BookingStatus,
  RESCHEDULABLE_STATUSES,
  CANCELLABLE_STATUSES,
  BOOKING_STATUS_META,
} from "@/lib/bookingStatus";

type Tab = "active" | "completed" | "all";

type BookingAttachment = {
  id: string;
  fileName: string;
  photoType: "BEFORE" | "AFTER" | null;
  url: string;
};

type Booking = {
  id: string;
  code: string;
  status: BookingStatus;
  scheduledAt: string;
  problemDescription: string;
  service: { title: string } | null;
  property: { addressLine: string; city: string };
  technician?: { user: { name: string; phone: string | null } } | null;
  review: { id: string; rating: number } | null;
  _count?: { attachments: number };
};

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/** yyyy-MM-ddThh:mm, the shape <input type="datetime-local"> expects. */
function toDateTimeLocalValue(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const TABS: { key: Tab; label: string }[] = [
  { key: "active", label: "Active Bookings" },
  { key: "completed", label: "Completed" },
  { key: "all", label: "All History" },
];

const BOOKINGS_POLL_INTERVAL_MS = 20_000;

type PendingAction = { bookingId: string; type: "reschedule" | "cancel" };

export function BookingsTabs() {
  const [tab, setTab] = useState<Tab>("active");
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);
  const [attachmentsByBooking, setAttachmentsByBooking] = useState<
    Record<string, BookingAttachment[]>
  >({});
  const [loadingAttachmentsId, setLoadingAttachmentsId] = useState<string | null>(null);
  const [uploadingPhotoBookingId, setUploadingPhotoBookingId] = useState<string | null>(null);
  const [uploadPhotoError, setUploadPhotoError] = useState<string | null>(null);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchBookings() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          if (!cancelled) {
            setBookingsError("Your session expired. Please sign in again.");
            setBookingsLoading(false);
          }
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/bookings`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (!res.ok) {
          if (!cancelled) setBookingsError("Could not load bookings. Please try again.");
          return;
        }

        const data = (await res.json()) as Booking[];
        if (!cancelled) setBookings(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setBookingsError("Could not reach the server. Please try again.");
      } finally {
        if (!cancelled) setBookingsLoading(false);
      }
    }

    fetchBookings();
    const interval = setInterval(fetchBookings, BOOKINGS_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const loadAttachmentsForBooking = async (bookingId: string) => {
    setLoadingAttachmentsId(bookingId);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/bookings/${bookingId}/attachments`,
        { headers: { Authorization: `Bearer ${session.access_token}` } },
      );
      if (res.ok) {
        const data = (await res.json()) as BookingAttachment[];
        setAttachmentsByBooking((prev) => ({
          ...prev,
          [bookingId]: Array.isArray(data) ? data : [],
        }));
      }
    } finally {
      setLoadingAttachmentsId((prev) => (prev === bookingId ? null : prev));
    }
  };

  const toggleDetails = (bookingId: string) => {
    if (expandedBookingId === bookingId) {
      setExpandedBookingId(null);
      return;
    }
    setExpandedBookingId(bookingId);
    setUploadPhotoError(null);
    if (!attachmentsByBooking[bookingId]) {
      void loadAttachmentsForBooking(bookingId);
    }
  };

  const handleUploadExtraPhoto = async (bookingId: string, file: File | null) => {
    if (!file) return;
    setUploadPhotoError(null);
    setUploadingPhotoBookingId(bookingId);

    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setUploadPhotoError("Your session expired. Please sign in again.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("photoType", "BEFORE");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/bookings/${bookingId}/attachments`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: formData,
        },
      );

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setUploadPhotoError(body?.error ?? "Could not upload photo.");
        return;
      }

      await loadAttachmentsForBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, _count: { attachments: (b._count?.attachments ?? 0) + 1 } }
            : b,
        ),
      );
    } catch {
      setUploadPhotoError("Could not reach the server. Please try again.");
    } finally {
      setUploadingPhotoBookingId(null);
    }
  };

  const markReviewSubmitted = (bookingId: string, review: { id: string; rating: number }) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, review } : b)));
  };

  const openReschedule = (booking: Booking) => {
    setPendingAction({ bookingId: booking.id, type: "reschedule" });
    setNewDate(toDateTimeLocalValue(booking.scheduledAt));
    setReason("");
    setActionError(null);
  };

  const openCancel = (booking: Booking) => {
    setPendingAction({ bookingId: booking.id, type: "cancel" });
    setReason("");
    setActionError(null);
  };

  const dismissAction = () => {
    setPendingAction(null);
    setActionError(null);
  };

  const submitAction = async () => {
    if (!pendingAction) return;
    setActionError(null);
    setActionLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setActionError("Your session expired. Please sign in again.");
        setActionLoading(false);
        return;
      }

      const body =
        pendingAction.type === "reschedule"
          ? { action: "reschedule", newDate: new Date(newDate).toISOString(), reason: reason || undefined }
          : { action: "cancel", reason: reason || undefined };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/bookings/${pendingAction.bookingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(body),
        },
      );

      if (!res.ok) {
        const responseBody = await res.json().catch(() => null);
        setActionError(responseBody?.error ?? "Could not update the booking. Please try again.");
        setActionLoading(false);
        return;
      }

      const updated = (await res.json()) as Booking;
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)));
      setPendingAction(null);
    } catch {
      setActionError("Could not reach the server. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const activeBookings = bookings.filter(
    (b) => b.status !== "COMPLETED" && b.status !== "CANCELLED",
  );
  const completedBookings = bookings.filter((b) => b.status === "COMPLETED");

  const renderBookingCard = (booking: Booking) => {
    const meta = BOOKING_STATUS_META[booking.status];
    const isPending = pendingAction?.bookingId === booking.id;
    const canReschedule = RESCHEDULABLE_STATUSES.includes(booking.status);
    const canCancel = CANCELLABLE_STATUSES.includes(booking.status);
    const isExpanded = expandedBookingId === booking.id;
    const attachments = attachmentsByBooking[booking.id] ?? [];
    const photoCount = booking._count?.attachments ?? attachments.length;

    return (
      <div
        key={booking.id}
        className="relative overflow-hidden rounded-3xl border border-white/50 bg-surface-container-lowest p-5 shadow-level-1 sm:p-6"
      >
        <div className={cn("absolute top-0 left-0 h-full w-1", meta.barClass)} />
        <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2.5 flex flex-wrap items-center gap-2 sm:mb-3">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                  meta.badgeClass,
                )}
              >
                {meta.label}
              </span>
              {photoCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                  <span className="material-icon text-xs">photo_camera</span>
                  {photoCount} photo{photoCount === 1 ? "" : "s"}
                </span>
              )}
            </div>
            <h3 className="font-display text-headline-md text-primary-container">
              {booking.service?.title ?? "Seepage Inspection Enquiry"}
            </h3>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {booking.code} • {booking.property.city}
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="font-sans text-label-md text-primary">
              {formatDateTime(booking.scheduledAt)}
            </p>
          </div>
        </div>

        {isPending ? (
          <div className="space-y-3 rounded-2xl bg-surface-container-low p-4">
            {pendingAction.type === "reschedule" ? (
              <div className="space-y-2">
                <label className="px-1 font-sans text-label-md text-on-surface-variant">
                  New date &amp; time
                </label>
                <Input
                  type="datetime-local"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="px-1 font-sans text-label-md text-on-surface-variant">
                  Reason (optional)
                </label>
                <Textarea
                  rows={2}
                  placeholder="Let us know why you're cancelling…"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            )}
            {actionError && (
              <p className="font-sans text-xs text-error" role="alert">
                {actionError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={actionLoading}
                onClick={dismissAction}
              >
                Nevermind
              </Button>
              <Button
                type="button"
                variant={pendingAction.type === "cancel" ? "accent" : "primary"}
                size="sm"
                disabled={actionLoading}
                onClick={submitAction}
              >
                {actionLoading
                  ? "Saving…"
                  : pendingAction.type === "reschedule"
                    ? "Confirm new time"
                    : "Confirm cancellation"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/30 pt-3">
            <div className="flex gap-4">
              {canCancel && (
                <button
                  type="button"
                  className="min-h-[40px] py-1.5 text-sm font-bold text-error transition-opacity hover:opacity-80"
                  onClick={() => openCancel(booking)}
                >
                  Cancel
                </button>
              )}
              {canReschedule && (
                <button
                  type="button"
                  className="min-h-[40px] py-1.5 text-sm font-bold text-primary transition-opacity hover:opacity-80"
                  onClick={() => openReschedule(booking)}
                >
                  Reschedule
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggleDetails(booking.id)}
              className="flex min-h-[40px] items-center gap-1 py-1.5 text-sm font-bold text-primary transition-all hover:gap-2"
            >
              {isExpanded ? "Hide Details" : "View Details"}
              <span
                className={cn(
                  "material-icon text-sm transition-transform",
                  isExpanded ? "-rotate-90" : "rotate-0",
                )}
              >
                arrow_forward
              </span>
            </button>
          </div>
        )}

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-outline-variant/20 space-y-4 bg-surface-container-low/40 p-4 rounded-xl">
            <div>
              <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-outline block">
                Reported Problem &amp; Leakage Symptoms
              </span>
              <p className="font-sans text-sm text-on-surface mt-1">
                {booking.problemDescription || "No detailed notes submitted."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-outline-variant/15 text-xs text-on-surface-variant">
              <div>
                <span className="font-bold text-outline block">Service Location</span>
                <span>
                  {booking.property.addressLine}, {booking.property.city}
                </span>
              </div>
              <div>
                <span className="font-bold text-outline block">Scheduled Visit</span>
                <span>{formatDateTime(booking.scheduledAt)}</span>
              </div>
            </div>

            {booking.technician?.user && (
              <div className="pt-2 border-t border-outline-variant/15 text-xs text-on-surface-variant">
                <span className="font-bold text-outline block">Assigned Engineer</span>
                <span className="font-semibold text-primary">
                  {booking.technician.user.name}
                  {booking.technician.user.phone ? ` • ${booking.technician.user.phone}` : ""}
                </span>
              </div>
            )}

            <div className="pt-2 border-t border-outline-variant/15 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-outline uppercase tracking-wider">
                  Clarification &amp; Site Photos
                </span>
                {booking.status !== "CANCELLED" && booking.status !== "COMPLETED" && (
                  <label className="cursor-pointer font-sans text-xs font-bold text-primary hover:underline">
                    {uploadingPhotoBookingId === booking.id ? "Uploading…" : "+ Add Photo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingPhotoBookingId === booking.id}
                      onChange={(e) => {
                        void handleUploadExtraPhoto(booking.id, e.target.files?.[0] ?? null);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              {uploadPhotoError && (
                <p className="text-xs text-error" role="alert">
                  {uploadPhotoError}
                </p>
              )}

              {loadingAttachmentsId === booking.id ? (
                <p className="text-xs text-on-surface-variant">Loading photos…</p>
              ) : attachments.length === 0 ? (
                <p className="text-xs text-on-surface-variant">No photos attached yet.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {attachments.map((att) => (
                    <a
                      key={att.id}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative aspect-square overflow-hidden rounded-xl bg-surface-container"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={att.url}
                        alt={att.fileName}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {booking.status === "COMPLETED" && (
              <div className="pt-2 border-t border-outline-variant/15">
                <ReviewAction
                  bookingId={booking.id}
                  existingReview={booking.review}
                  onSubmitted={(review) => markReviewSubmitted(booking.id, review)}
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="mb-6 flex overflow-x-auto no-scrollbar border-b border-outline-variant whitespace-nowrap sm:mb-8">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "min-h-[44px] px-4 py-3 font-sans text-label-md transition-all sm:px-6",
              tab === item.key
                ? "border-b-2 border-primary text-primary"
                : "text-on-surface-variant hover:text-primary",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "active" && (
        <div>
          {bookingsLoading ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-on-surface-variant">
              Loading bookings…
            </p>
          ) : bookingsError ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-error">{bookingsError}</p>
          ) : activeBookings.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-outline-variant/50 px-6 py-12 text-center">
              <p className="font-sans text-body-md text-on-surface-variant">
                No active enquiries right now.
              </p>
              <Link href="/book" className={buttonClasses({ variant: "accent", size: "sm" })}>
                Book a Service Enquiry
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
              {activeBookings.map(renderBookingCard)}
            </div>
          )}
        </div>
      )}

      {tab === "completed" && (
        <div className="space-y-4">
          {bookingsLoading ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-on-surface-variant">
              Loading bookings…
            </p>
          ) : bookingsError ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-error">{bookingsError}</p>
          ) : completedBookings.length === 0 ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-on-surface-variant">
              No completed bookings yet.
            </p>
          ) : (
            completedBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/50 bg-surface-container-lowest p-5 shadow-level-1 md:flex-row md:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-primary">
                    <span className="material-icon">verified</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-primary">
                      {booking.service?.title ?? "Seepage Inspection Enquiry"}
                    </h4>
                    <p className="text-xs text-on-surface-variant">
                      Completed on {formatDate(booking.scheduledAt)} • {booking.code} •{" "}
                      {booking.property.city}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3 md:flex-row md:items-center md:gap-6">
                  <ReviewAction
                    bookingId={booking.id}
                    existingReview={booking.review}
                    onSubmitted={(review) => markReviewSubmitted(booking.id, review)}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "all" && (
        <div>
          {bookingsLoading ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-on-surface-variant">
              Loading booking history…
            </p>
          ) : bookingsError ? (
            <p className="px-6 py-10 text-center font-sans text-body-md text-error">{bookingsError}</p>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-outline-variant/50 px-6 py-12 text-center">
              <p className="font-sans text-body-md text-on-surface-variant">
                You haven&apos;t placed any booking enquiries yet.
              </p>
              <Link href="/book" className={buttonClasses({ variant: "accent", size: "sm" })}>
                Book a Service Enquiry
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
              {bookings.map(renderBookingCard)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
