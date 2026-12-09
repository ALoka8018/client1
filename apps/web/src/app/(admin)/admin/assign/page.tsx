"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@repo/ui/Card";
import { Button } from "@repo/ui/Button";
import { Badge } from "@repo/ui/Badge";
import { useAdminRole } from "../layout";

type AdminBooking = {
  id: string;
  code: string;
  status: string;
  userEmail: string;
  userName?: string;
  userPhone?: string | null;
  serviceTitle: string | null;
  problemDescription?: string;
  scheduledAt?: string;
  createdAt?: string;
  propertyAddress?: string;
  propertyCity?: string;
  technicianName?: string | null;
};

type BookingAttachment = {
  id: string;
  fileName: string;
  photoType: "BEFORE" | "AFTER" | null;
  url: string;
};

type TechnicianOption = {
  id: string;
  name: string;
  email: string;
  rating: number;
  ratingCount: number;
};

const STATUS_BADGE_VARIANTS: Record<
  string,
  { label: string; variant: "primary" | "secondary" | "neutral" | "error"; color: string }
> = {
  REQUESTED: { label: "Requested", variant: "neutral", color: "bg-amber-500/10 text-amber-700 border-amber-300" },
  CONFIRMED: { label: "Confirmed", variant: "primary", color: "bg-blue-500/10 text-blue-700 border-blue-300" },
  ASSIGNED: { label: "Assigned", variant: "primary", color: "bg-indigo-500/10 text-indigo-700 border-indigo-300" },
  EN_ROUTE: { label: "En Route", variant: "secondary", color: "bg-purple-500/10 text-purple-700 border-purple-300" },
  IN_PROGRESS: { label: "In Progress", variant: "secondary", color: "bg-orange-500/10 text-orange-700 border-orange-300" },
  COMPLETED: { label: "Completed", variant: "primary", color: "bg-emerald-500/10 text-emerald-700 border-emerald-300" },
  CANCELLED: { label: "Cancelled", variant: "error", color: "bg-rose-500/10 text-rose-700 border-rose-300" },
};

function formatDateTime(iso?: string) {
  if (!iso) return "Not scheduled";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isTodayDate(iso?: string) {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

function AdminBookingsAndAssignContent() {
  const { headers } = useAdminRole();
  const searchParams = useSearchParams();

  const urlStatus = searchParams.get("status");
  const urlFilter = searchParams.get("filter");
  const urlBookingId = searchParams.get("bookingId");

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianOption[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string>(urlBookingId || "");
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<string>("");

  const [statusFilter, setStatusFilter] = useState<string>(
    urlStatus ? urlStatus : urlFilter === "today" ? "TODAY" : "ALL",
  );
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<BookingAttachment[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  const loadData = async () => {
    try {
      const [bookingsRes, techniciansRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/bookings`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/technicians`, { headers }),
      ]);
      if (bookingsRes.ok) {
        const data = (await bookingsRes.json()) as AdminBooking[];
        setBookings(data);
        if (urlBookingId) {
          setSelectedBookingId(urlBookingId);
        } else if (data.length > 0 && !selectedBookingId) {
          setSelectedBookingId(data[0].id);
        }
      }
      if (techniciansRes.ok) {
        setTechnicians(await techniciansRes.json());
      }
    } catch (e) {
      console.error("Failed to load bookings", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headers]);

  // Synchronize when searchParams change in the URL
  useEffect(() => {
    if (urlStatus) setStatusFilter(urlStatus);
    else if (urlFilter === "today") setStatusFilter("TODAY");

    if (urlBookingId) setSelectedBookingId(urlBookingId);
  }, [urlStatus, urlFilter, urlBookingId]);

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) || bookings[0];
  const selectedTechnician = technicians.find((t) => t.id === selectedTechnicianId);

  useEffect(() => {
    const bookingId = selectedBooking?.id;
    let cancelled = false;

    async function loadSelectedAttachments() {
      if (!bookingId) {
        if (!cancelled) setAttachments([]);
        return;
      }
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/v1/bookings/${bookingId}/attachments`,
          { headers },
        );
        const data = res.ok ? ((await res.json()) as BookingAttachment[]) : [];
        if (!cancelled) {
          setAttachments(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) setAttachments([]);
      } finally {
        if (!cancelled) setAttachmentsLoading(false);
      }
    }

    void loadSelectedAttachments();

    return () => {
      cancelled = true;
    };
  }, [selectedBooking?.id, headers]);

  const handleAssign = async () => {
    setError(null);
    setSuccess(null);

    if (!selectedBooking?.id || !selectedTechnicianId) {
      setError("Please select both a booking request and an available technician.");
      return;
    }

    setAssigning(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/admin/bookings/${selectedBooking.id}/assign`,
        {
          method: "PATCH",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ technicianUserId: selectedTechnicianId }),
        },
      );

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Could not assign technician. Please try again.");
        return;
      }

      const technicianName =
        technicians.find((t) => t.id === selectedTechnicianId)?.name ?? "Technician";
      setSuccess(`${technicianName} assigned successfully to booking ${selectedBooking.code}.`);
      await loadData();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setAssigning(false);
    }
  };

  // Filter bookings based on status and search query
  const filteredBookings = bookings.filter((b) => {
    let matchesStatus = true;
    if (statusFilter === "ALL") {
      matchesStatus = true;
    } else if (statusFilter === "NEEDS_ASSIGNMENT") {
      matchesStatus = b.status === "REQUESTED";
    } else if (statusFilter === "ACTIVE_IN_FIELD") {
      matchesStatus = b.status === "EN_ROUTE" || b.status === "IN_PROGRESS";
    } else if (statusFilter === "TODAY") {
      matchesStatus = isTodayDate(b.scheduledAt);
    } else {
      matchesStatus = b.status === statusFilter;
    }

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      b.code.toLowerCase().includes(q) ||
      (b.userName && b.userName.toLowerCase().includes(q)) ||
      b.userEmail.toLowerCase().includes(q) ||
      (b.problemDescription && b.problemDescription.toLowerCase().includes(q)) ||
      (b.propertyCity && b.propertyCity.toLowerCase().includes(q)) ||
      (b.serviceTitle && b.serviceTitle.toLowerCase().includes(q));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Breadcrumb & Title */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors mb-2"
        >
          <span className="material-icon text-base">arrow_back</span>
          Back to Overview
        </Link>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-md text-primary tracking-tight">
              Customer Bookings & Dispatch Hub
            </h1>
            <p className="font-sans text-xs text-on-surface-variant mt-0.5">
              Inspect incoming seepage reports, customer problem descriptions, and dispatch field technicians.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs font-semibold text-outline">
              Showing: <strong>{filteredBookings.length}</strong> of {bookings.length} requests
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between bg-surface-container-lowest p-3 rounded-2xl border border-outline-variant/20 shadow-xs">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {[
            { key: "ALL", label: "All Requests" },
            { key: "NEEDS_ASSIGNMENT", label: "Needs Assignment (Requested)" },
            { key: "TODAY", label: "Today's Bookings" },
            { key: "ACTIVE_IN_FIELD", label: "Active in Field" },
            { key: "ASSIGNED", label: "Assigned" },
            { key: "COMPLETED", label: "Completed" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setError(null);
                setSuccess(null);
              }}
              className={`shrink-0 px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-all ${
                statusFilter === tab.key
                  ? "bg-primary text-white shadow-xs"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <span className="material-icon pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-outline">
            search
          </span>
          <input
            type="text"
            placeholder="Search code, customer, issue…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl bg-surface-container-low pl-8 pr-3 py-2 font-sans text-base sm:text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-on-surface-variant font-sans text-sm">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading customer booking requests…
        </div>
      ) : bookings.length === 0 ? (
        <Card className="p-12 text-center text-on-surface-variant border-outline-variant/20">
          <span className="material-icon text-4xl text-outline mb-2">inbox</span>
          <p className="font-sans text-base font-bold text-on-surface">No bookings received yet</p>
          <p className="font-sans text-xs text-on-surface-variant mt-1">
            When a customer books an inspection via the website, it will appear here in real-time.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Bookings Feed (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                Filtered Requests ({filteredBookings.length})
              </span>
              <span className="font-sans text-[11px] text-outline">Click an item to inspect</span>
            </div>

            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {filteredBookings.map((b) => {
                const isSelected = selectedBooking?.id === b.id;
                const statusMeta = STATUS_BADGE_VARIANTS[b.status] || {
                  label: b.status,
                  color: "bg-surface-container-low text-on-surface",
                };

                return (
                  <div
                    key={b.id}
                    onClick={() => {
                      setSelectedBookingId(b.id);
                      setSelectedTechnicianId("");
                      setError(null);
                      setSuccess(null);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-surface-container-lowest border-primary shadow-xs ring-2 ring-primary/10"
                        : "bg-surface-container-lowest/80 border-outline-variant/20 hover:border-outline-variant hover:bg-surface-container-lowest"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {b.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.color}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <h4 className="font-sans text-sm font-bold text-on-surface line-clamp-1 mb-1">
                      {b.serviceTitle || "Custom Inspection & Repair"}
                    </h4>

                    {/* Problem Description Snippet */}
                    <p className="font-sans text-xs text-on-surface-variant line-clamp-2 bg-surface-container-low/60 p-2 rounded-xl mb-2 italic">
                      &quot;{b.problemDescription || "No detailed description provided."}&quot;
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-outline pt-1 border-t border-outline-variant/10">
                      <span className="truncate max-w-[140px]">
                        👤 {b.userName || b.userEmail}
                      </span>
                      <span>📍 {b.propertyCity || "City unlisted"}</span>
                    </div>
                  </div>
                );
              })}

              {filteredBookings.length === 0 && (
                <div className="p-8 text-center text-on-surface-variant font-sans text-xs bg-surface-container-lowest rounded-2xl border border-outline-variant/20">
                  No bookings match the selected filter.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Full Issue Inspection & Dispatch Panel (7 cols) */}
          <div className="lg:col-span-7">
            {selectedBooking ? (
              <Card className="p-5 md:p-8 border-outline-variant/30 space-y-6 bg-surface-container-lowest shadow-xs lg:sticky lg:top-24">
                {/* Top Bar of Card */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-outline-variant/20">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-bold text-primary">
                        {selectedBooking.code}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE_VARIANTS[selectedBooking.status]?.color ||
                          "bg-surface-container-low"
                        }`}
                      >
                        {STATUS_BADGE_VARIANTS[selectedBooking.status]?.label || selectedBooking.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-primary font-bold">
                      {selectedBooking.serviceTitle || "Seepage Inspection & Diagnostic"}
                    </h3>
                  </div>

                  <Link
                    href="/admin/photos"
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
                  >
                    <span className="material-icon text-sm">photo_library</span>
                    <span>View Photos</span>
                  </Link>
                </div>

                {/* THE CUSTOMER'S REPORTED ISSUE (Highlighted Box) */}
                <div className="space-y-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline flex items-center gap-1.5">
                    <span className="material-icon text-base text-amber-600">report_problem</span>
                    Reported Problem &amp; Leakage Symptoms
                  </span>
                  <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-300/40 text-on-surface">
                    <p className="font-sans text-sm leading-relaxed whitespace-pre-wrap">
                      {selectedBooking.problemDescription || "No detailed notes submitted by customer."}
                    </p>
                  </div>
                </div>

                {/* CUSTOMER CLARIFICATION & JOB PHOTOS */}
                <div className="space-y-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline flex items-center gap-1.5">
                    <span className="material-icon text-base text-primary">photo_library</span>
                    Customer Clarification &amp; Site Photos ({attachments.length})
                  </span>
                  {attachmentsLoading ? (
                    <p className="text-xs text-on-surface-variant">Loading attached photos…</p>
                  ) : attachments.length === 0 ? (
                    <p className="text-xs text-on-surface-variant">
                      No site photos attached to this enquiry.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative aspect-square overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-low"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={att.url}
                            alt={att.fileName}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          {att.photoType && (
                            <span className="absolute left-1.5 top-1.5 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-bold text-white">
                              {att.photoType}
                            </span>
                          )}
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Customer & Location Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-surface-container-low/50 border border-outline-variant/10 space-y-1">
                    <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-outline block">
                      Customer Contact
                    </span>
                    <p className="font-sans text-sm font-bold text-on-surface">
                      {selectedBooking.userName || "Customer"}
                    </p>
                    <p className="font-sans text-xs text-on-surface-variant truncate">
                      ✉️ {selectedBooking.userEmail}
                    </p>
                    <p className="font-sans text-xs text-on-surface-variant">
                      📞 {selectedBooking.userPhone || "No phone provided"}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-container-low/50 border border-outline-variant/10 space-y-1">
                    <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-outline block">
                      Site & Schedule
                    </span>
                    <p className="font-sans text-sm font-bold text-on-surface">
                      📍 {selectedBooking.propertyAddress || "Address on file"}
                    </p>
                    <p className="font-sans text-xs text-on-surface-variant">
                      {selectedBooking.propertyCity}
                    </p>
                    <p className="font-sans text-xs text-primary font-semibold mt-1">
                      🗓️ Scheduled: {formatDateTime(selectedBooking.scheduledAt)}
                    </p>
                  </div>
                </div>

                {/* Current Technician Status */}
                <div className="p-4 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 flex items-center justify-between">
                  <div>
                    <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-outline block">
                      Assigned Field Technician
                    </span>
                    <p className="font-sans text-sm font-bold text-on-surface mt-0.5">
                      {selectedBooking.technicianName ? (
                        <span className="text-primary flex items-center gap-1.5">
                          <span className="material-icon text-base">person</span>
                          {selectedBooking.technicianName}
                        </span>
                      ) : (
                        <span className="text-amber-600 flex items-center gap-1.5">
                          <span className="material-icon text-base">warning</span>
                          Not yet assigned
                        </span>
                      )}
                    </p>
                  </div>
                  {selectedBooking.status === "REQUESTED" && (
                    <Badge variant="neutral" className="text-xs normal-case">
                      Action Required
                    </Badge>
                  )}
                </div>

                {/* Technician Dispatch Form */}
                <div className="pt-4 border-t border-outline-variant/20 space-y-4">
                  <h4 className="font-display text-sm font-bold text-primary flex items-center gap-1.5">
                    <span className="material-icon text-lg">engineering</span>
                    Dispatch or Reassign Field Technician
                  </h4>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-sans text-xs font-semibold text-outline">
                        Select Available Technician
                      </label>
                      <Link
                        href="/admin/staff"
                        className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-primary hover:underline"
                      >
                        <span className="material-icon text-xs">person_add</span>
                        + Add Technician
                      </Link>
                    </div>

                    {technicians.length === 0 && (
                      <div className="flex flex-col gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="material-icon text-base text-amber-600">warning</span>
                          No active technicians in fleet yet.
                        </span>
                        <Link
                          href="/admin/staff"
                          className="font-bold text-primary underline hover:opacity-80 inline-flex items-center gap-1"
                        >
                          Add Technician Now →
                        </Link>
                      </div>
                    )}

                    <select
                      value={selectedTechnicianId}
                      onChange={(e) => setSelectedTechnicianId(e.target.value)}
                      className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 font-sans text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Choose a qualified technician…</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} — ⭐ {t.rating.toFixed(1)} ({t.ratingCount} reviews) — {t.email}
                        </option>
                      ))}
                    </select>

                    {selectedTechnician && (
                      <div className="flex items-center gap-2 px-1 text-xs text-on-surface-variant">
                        <span className="text-amber-500 font-bold">★ {selectedTechnician.rating.toFixed(1)}</span>
                        <span>· {selectedTechnician.ratingCount} completed inspections</span>
                        <span>· Verified Seepage Specialist</span>
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-error-container/20 text-error font-sans text-xs">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 font-sans text-xs flex items-center gap-2">
                      <span className="material-icon text-base">check_circle</span>
                      {success}
                    </div>
                  )}

                  <Button
                    type="button"
                    variant="accent"
                    fullWidth
                    disabled={assigning || !selectedTechnicianId}
                    onClick={handleAssign}
                    className="py-3 font-bold text-sm shadow-xs"
                  >
                    {assigning
                      ? "Dispatching Technician…"
                      : selectedBooking.technicianName
                        ? "Reassign Technician"
                        : "Assign Technician to Request"}
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-12 text-center text-outline border-outline-variant/20">
                Select a booking request on the left to inspect customer issue details.
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminBookingsAndAssignPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-sans text-sm text-on-surface-variant">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading Bookings & Dispatch Hub…
        </div>
      }
    >
      <AdminBookingsAndAssignContent />
    </Suspense>
  );
}
