"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@repo/ui/Card";
import { Badge } from "@repo/ui/Badge";
import { useAdminRole } from "./layout";

type Dashboard = {
  todayBookingsCount: number;
  statusCounts: Record<string, number>;
  availableTechnicians: { id: string; name: string; email: string }[];
  latestReviews: { id: string; rating: number; body: string; userName: string; createdAt: string }[];
};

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

const STATUS_PIPELINE = [
  { key: "REQUESTED", label: "Requested", icon: "inbox", color: "text-amber-600 bg-amber-500/10" },
  { key: "CONFIRMED", label: "Confirmed", icon: "check_circle", color: "text-blue-600 bg-blue-500/10" },
  { key: "ASSIGNED", label: "Assigned", icon: "person_pin", color: "text-indigo-600 bg-indigo-500/10" },
  { key: "EN_ROUTE", label: "En Route", icon: "directions_car", color: "text-purple-600 bg-purple-500/10" },
  { key: "IN_PROGRESS", label: "In Progress", icon: "engineering", color: "text-orange-600 bg-orange-500/10" },
  { key: "COMPLETED", label: "Completed", icon: "task_alt", color: "text-emerald-600 bg-emerald-500/10" },
  { key: "CANCELLED", label: "Cancelled", icon: "cancel", color: "text-rose-600 bg-rose-500/10" },
];

const STATUS_BADGE_VARIANTS: Record<
  string,
  { label: string; color: string }
> = {
  REQUESTED: { label: "Requested", color: "bg-amber-500/10 text-amber-700 border-amber-300" },
  CONFIRMED: { label: "Confirmed", color: "bg-blue-500/10 text-blue-700 border-blue-300" },
  ASSIGNED: { label: "Assigned", color: "bg-indigo-500/10 text-indigo-700 border-indigo-300" },
  EN_ROUTE: { label: "En Route", color: "bg-purple-500/10 text-purple-700 border-purple-300" },
  IN_PROGRESS: { label: "In Progress", color: "bg-orange-500/10 text-orange-700 border-orange-300" },
  COMPLETED: { label: "Completed", color: "bg-emerald-500/10 text-emerald-700 border-emerald-300" },
  CANCELLED: { label: "Cancelled", color: "bg-rose-500/10 text-rose-700 border-rose-300" },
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

export default function AdminOverviewPage() {
  const { role, headers, user } = useAdminRole();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>("ACTION_REQUIRED");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [dashboardRes, bookingsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/dashboard`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/bookings`, { headers }),
        ]);
        if (dashboardRes.ok) {
          setDashboard(await dashboardRes.json());
        }
        if (bookingsRes.ok) {
          setBookings(await bookingsRes.json());
        }
      } catch (e) {
        console.error("Failed to load dashboard data", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [headers]);

  const requestedCount = dashboard?.statusCounts["REQUESTED"] || 0;
  const activeCount =
    (dashboard?.statusCounts["EN_ROUTE"] || 0) +
    (dashboard?.statusCounts["IN_PROGRESS"] || 0);
  const completedCount = dashboard?.statusCounts["COMPLETED"] || 0;
  const availableTechCount = dashboard?.availableTechnicians?.length || 0;

  // Filter bookings based on selected KPI or Status card
  const filteredBookings = bookings.filter((b) => {
    if (selectedFilter === "ALL") return true;
    if (selectedFilter === "TODAY") return isTodayDate(b.scheduledAt);
    if (selectedFilter === "ACTION_REQUIRED") return b.status === "REQUESTED";
    if (selectedFilter === "ACTIVE_IN_FIELD")
      return b.status === "EN_ROUTE" || b.status === "IN_PROGRESS";
    if (selectedFilter === "RESOLVED_JOBS") return b.status === "COMPLETED";
    return b.status === selectedFilter;
  });

  const getFilterTitle = () => {
    if (selectedFilter === "ALL") return "All Customer Queries & Bookings";
    if (selectedFilter === "TODAY") return "Today's Scheduled Inspection Queries";
    if (selectedFilter === "ACTION_REQUIRED") return "Action Required Queries (Pending Assignment)";
    if (selectedFilter === "ACTIVE_IN_FIELD") return "Active Field Jobs (En Route & In Progress)";
    if (selectedFilter === "RESOLVED_JOBS") return "Resolved & Completed Jobs";
    const meta = STATUS_PIPELINE.find((s) => s.key === selectedFilter);
    return meta ? `${meta.label} Queries` : "Filtered Customer Queries";
  };

  const getDispatcherUrl = () => {
    if (selectedFilter === "TODAY") return "/admin/assign?filter=today";
    if (selectedFilter === "ACTION_REQUIRED") return "/admin/assign?status=NEEDS_ASSIGNMENT";
    if (selectedFilter === "ACTIVE_IN_FIELD") return "/admin/assign?status=ACTIVE_IN_FIELD";
    if (selectedFilter === "RESOLVED_JOBS") return "/admin/assign?status=COMPLETED";
    if (selectedFilter === "ALL") return "/admin/assign";
    return `/admin/assign?status=${selectedFilter}`;
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/20 shadow-xs">
        <div>
          <h2 className="font-display text-headline-md text-primary tracking-tight">
            Welcome back, {user?.name || "Administrator"}
          </h2>
          <p className="mt-1 font-sans text-body-sm text-on-surface-variant">
            Platform Operations & Service Health · Central Administration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary" className="py-1 px-3 normal-case">
            Role: {role}
          </Badge>
          <span className="font-sans text-xs text-on-surface-variant">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-on-surface-variant font-sans text-sm">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading operations & customer queries…
        </div>
      ) : !dashboard ? (
        <div className="p-8 text-center text-error bg-error-container/10 rounded-2xl border border-error/20">
          Failed to load operations metrics. Please verify the API connection.
        </div>
      ) : (
        <>
          {/* Top 4 KPI Stat Cards — CLICKABLE TO FILTER & INSPECT LISTS */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                Operational Overview
              </span>
              <span className="font-sans text-xs text-outline">Tap card to filter</span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {/* Card 1: Today's Bookings */}
              <div
                onClick={() =>
                  setSelectedFilter(selectedFilter === "TODAY" ? "ALL" : "TODAY")
                }
                className={`cursor-pointer transition-all rounded-2xl sm:rounded-3xl p-4 sm:p-5 border flex flex-col justify-between ${
                  selectedFilter === "TODAY"
                    ? "bg-primary/5 border-primary ring-2 ring-primary/20 shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/20 hover:border-primary/40 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                    Today&apos;s Bookings
                  </span>
                  <div className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-icon text-lg">calendar_today</span>
                  </div>
                </div>
                <div className="mt-3 sm:mt-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-primary tabular-nums">
                      {dashboard.todayBookingsCount}
                    </span>
                    <span className="hidden sm:flex text-xs font-semibold text-primary items-center gap-0.5">
                      {selectedFilter === "TODAY" ? "Viewing ↓" : "View →"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                    Scheduled for today
                  </p>
                </div>
              </div>

              {/* Card 2: Action Required (Pending Assignment) */}
              <div
                onClick={() =>
                  setSelectedFilter(
                    selectedFilter === "ACTION_REQUIRED" ? "ALL" : "ACTION_REQUIRED",
                  )
                }
                className={`cursor-pointer transition-all rounded-2xl sm:rounded-3xl p-4 sm:p-5 border flex flex-col justify-between ${
                  selectedFilter === "ACTION_REQUIRED"
                    ? "bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/30 shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/20 hover:border-amber-400 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-amber-700">
                    Action Required
                  </span>
                  <div className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                    <span className="material-icon text-lg">inbox</span>
                  </div>
                </div>
                <div className="mt-3 sm:mt-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-amber-600 tabular-nums">
                      {requestedCount}
                    </span>
                    <span className="hidden sm:flex text-xs font-semibold text-amber-700 items-center gap-0.5">
                      {selectedFilter === "ACTION_REQUIRED" ? "Viewing ↓" : "View →"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                    Pending assignment
                  </p>
                </div>
              </div>

              {/* Card 3: Active in Field */}
              <div
                onClick={() =>
                  setSelectedFilter(
                    selectedFilter === "ACTIVE_IN_FIELD" ? "ALL" : "ACTIVE_IN_FIELD",
                  )
                }
                className={`cursor-pointer transition-all rounded-2xl sm:rounded-3xl p-4 sm:p-5 border flex flex-col justify-between ${
                  selectedFilter === "ACTIVE_IN_FIELD"
                    ? "bg-orange-500/10 border-orange-500 ring-2 ring-orange-500/30 shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/20 hover:border-orange-400 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-orange-700">
                    Active in Field
                  </span>
                  <div className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                    <span className="material-icon text-lg">engineering</span>
                  </div>
                </div>
                <div className="mt-3 sm:mt-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-orange-600 tabular-nums">
                      {activeCount}
                    </span>
                    <span className="hidden sm:flex text-xs font-semibold text-orange-700 items-center gap-0.5">
                      {selectedFilter === "ACTIVE_IN_FIELD" ? "Viewing ↓" : "View →"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                    En route or in progress
                  </p>
                </div>
              </div>

              {/* Card 4: Resolved Jobs */}
              <div
                onClick={() =>
                  setSelectedFilter(
                    selectedFilter === "RESOLVED_JOBS" ? "ALL" : "RESOLVED_JOBS",
                  )
                }
                className={`cursor-pointer transition-all rounded-2xl sm:rounded-3xl p-4 sm:p-5 border flex flex-col justify-between ${
                  selectedFilter === "RESOLVED_JOBS"
                    ? "bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/30 shadow-sm"
                    : "bg-surface-container-lowest border-outline-variant/20 hover:border-emerald-400 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Resolved Jobs
                  </span>
                  <div className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <span className="material-icon text-lg">task_alt</span>
                  </div>
                </div>
                <div className="mt-3 sm:mt-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-emerald-600 tabular-nums">
                      {completedCount}
                    </span>
                    <span className="hidden sm:flex text-xs font-semibold text-emerald-700 items-center gap-0.5">
                      {selectedFilter === "RESOLVED_JOBS" ? "Viewing ↓" : "View →"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                    Completed inspections
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Pipeline Distribution — CLICKABLE STATUS BADGES */}
          <Card className="p-4 sm:p-6 border-outline-variant/20">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-headline-sm text-primary">
                  Booking Status Pipeline
                </h3>
                <p className="font-sans text-xs text-on-surface-variant">
                  Click any stage to filter customer issue queries below.
                </p>
              </div>
              <Link
                href="/admin/assign"
                className="font-sans text-xs font-semibold text-primary hover:underline flex items-center gap-1 shrink-0"
              >
                <span>View full dispatcher</span>
                <span className="material-icon text-sm">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {STATUS_PIPELINE.map((status) => {
                const count = dashboard.statusCounts[status.key] ?? 0;
                const isSelected = selectedFilter === status.key;

                return (
                  <div
                    key={status.key}
                    onClick={() =>
                      setSelectedFilter(isSelected ? "ALL" : status.key)
                    }
                    className={`p-3 rounded-2xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                      isSelected
                        ? "bg-primary/10 border-primary ring-2 ring-primary/20 shadow-xs"
                        : "bg-surface-container-low/60 border-outline-variant/10 hover:border-outline-variant/40 hover:bg-surface-container-low"
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-xl ${status.color} flex items-center justify-center mb-1.5`}>
                      <span className="material-icon text-base">{status.icon}</span>
                    </div>
                    <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
                      {count}
                    </span>
                    <span className="font-sans text-[11px] font-semibold text-on-surface-variant mt-0.5">
                      {status.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* DYNAMIC INTERACTIVE CUSTOMER QUERIES & ISSUES LIST */}
          <Card className="p-4 sm:p-6 border-outline-variant/20 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant/20">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-icon text-xl">manage_search</span>
                </div>
                <div>
                  <h3 className="font-display text-headline-sm text-primary">
                    {getFilterTitle()} ({filteredBookings.length})
                  </h3>
                  <p className="font-sans text-xs text-on-surface-variant">
                    Customer issue reports and service requests matching the active filter.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setSelectedFilter("ALL")}
                    className="text-xs font-semibold text-outline hover:text-primary transition-colors px-3 py-1.5 rounded-xl border border-outline-variant/20 hover:bg-surface-container-low"
                  >
                    Clear Filter (Show All)
                  </button>
                )}
                <Link
                  href={getDispatcherUrl()}
                  className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold flex items-center gap-1 hover:opacity-90 shadow-xs transition-opacity"
                >
                  <span>Open in Dispatcher Hub</span>
                  <span className="material-icon text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="py-12 text-center text-on-surface-variant font-sans text-xs bg-surface-container-low/40 rounded-2xl border border-outline-variant/10">
                <span className="material-icon text-3xl text-outline mb-1">search_off</span>
                <p className="font-bold text-on-surface">No customer queries found for this filter</p>
                <p className="text-[11px] text-outline mt-0.5">
                  Click another card above or clear the filter to view all requests.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBookings.map((b) => {
                  const statusMeta = STATUS_BADGE_VARIANTS[b.status] || {
                    label: b.status,
                    color: "bg-surface-container-low text-on-surface",
                  };

                  return (
                    <div
                      key={b.id}
                      className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 hover:border-primary/40 hover:shadow-xs transition-all flex flex-col justify-between space-y-3.5"
                    >
                      <div>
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

                        <h4 className="font-sans text-sm font-bold text-on-surface">
                          {b.serviceTitle || "Custom Seepage Inspection & Repair"}
                        </h4>

                        {/* Customer Problem Description Box */}
                        <div className="mt-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-300/30 text-xs text-on-surface">
                          <span className="font-bold text-amber-800 text-[10px] uppercase tracking-wider block mb-1 flex items-center gap-1">
                            <span className="material-icon text-xs">report_problem</span>
                            Reported Issue:
                          </span>
                          <p className="line-clamp-2 italic leading-relaxed">
                            &quot;{b.problemDescription || "No detailed notes provided."}&quot;
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-outline-variant/10">
                        <div className="flex items-center justify-between text-xs text-on-surface-variant">
                          <span className="truncate max-w-[180px] font-semibold text-on-surface">
                            👤 {b.userName || b.userEmail}
                          </span>
                          <span className="text-[11px] text-outline">
                            📍 {b.propertyCity || "City on file"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-outline">
                          <span>🗓️ {formatDateTime(b.scheduledAt)}</span>
                          <span>
                            {b.technicianName ? (
                              <strong className="text-primary font-medium">Tech: {b.technicianName}</strong>
                            ) : (
                              <span className="text-amber-600 font-medium">Unassigned</span>
                            )}
                          </span>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <Link
                            href={`/admin/assign?bookingId=${b.id}`}
                            className="w-full py-2 px-3 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white text-primary text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                          >
                            <span>Inspect Full Details & Dispatch</span>
                            <span className="material-icon text-xs">arrow_forward</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Operational Modules Hub */}
          <div>
            <div className="mb-4">
              <h3 className="font-display text-headline-sm text-primary">
                Operational Modules
              </h3>
              <p className="font-sans text-xs text-on-surface-variant">
                Select a dedicated workspace to manage dispatch, catalog, feedback, or personnel.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Dispatch & Assign */}
              <Card className="p-6 border-outline-variant/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                <div>
                  <div className="h-11 w-11 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-4">
                    <span className="material-icon text-2xl">assignment</span>
                  </div>
                  <h4 className="font-display text-title-md text-primary mb-1">
                    Bookings & Dispatch Hub
                  </h4>
                  <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                    Match unassigned customer bookings with available field technicians based on rating and schedule.
                  </p>
                  <div className="flex items-center gap-2 text-xs font-semibold text-on-surface mb-6">
                    <span className="inline-block h-2 w-2 rounded-full bg-indigo-500" />
                    {availableTechCount} Technicians Available
                  </div>
                </div>
                <Link
                  href="/admin/assign"
                  className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white font-sans text-xs font-bold text-primary flex items-center justify-between transition-colors"
                >
                  <span>Open Dispatcher</span>
                  <span className="material-icon text-base">arrow_forward</span>
                </Link>
              </Card>

              {/* Services Catalog */}
              <Card className="p-6 border-outline-variant/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                <div>
                  <div className="h-11 w-11 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4">
                    <span className="material-icon text-2xl">home_repair_service</span>
                  </div>
                  <h4 className="font-display text-title-md text-primary mb-1">
                    Services Catalog
                  </h4>
                  <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                    Configure service offerings, base pricing, descriptions, and customer visibility toggles.
                  </p>
                  <div className="flex items-center gap-2 text-xs font-semibold text-on-surface mb-6">
                    <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                    Live Catalog Management
                  </div>
                </div>
                <Link
                  href="/admin/services"
                  className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white font-sans text-xs font-bold text-primary flex items-center justify-between transition-colors"
                >
                  <span>Manage Catalog</span>
                  <span className="material-icon text-base">arrow_forward</span>
                </Link>
              </Card>

              {/* Moderate Reviews */}
              <Card className="p-6 border-outline-variant/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                <div>
                  <div className="h-11 w-11 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4">
                    <span className="material-icon text-2xl">rate_review</span>
                  </div>
                  <h4 className="font-display text-title-md text-primary mb-1">
                    Review Moderation
                  </h4>
                  <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                    Approve, hide, or audit customer reviews and star ratings before they appear on the public website.
                  </p>
                  <div className="flex items-center gap-2 text-xs font-semibold text-on-surface mb-6">
                    <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                    Customer Feedback Queue
                  </div>
                </div>
                <Link
                  href="/admin/reviews"
                  className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white font-sans text-xs font-bold text-primary flex items-center justify-between transition-colors"
                >
                  <span>Moderate Reviews</span>
                  <span className="material-icon text-base">arrow_forward</span>
                </Link>
              </Card>

              {/* Job Photos */}
              <Card className="p-6 border-outline-variant/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                <div>
                  <div className="h-11 w-11 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                    <span className="material-icon text-2xl">photo_library</span>
                  </div>
                  <h4 className="font-display text-title-md text-primary mb-1">
                    Job Photos & Media
                  </h4>
                  <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                    Inspect before/after evidence photos, audit client consent, and feature visual results on the portfolio.
                  </p>
                  <div className="flex items-center gap-2 text-xs font-semibold text-on-surface mb-6">
                    <span className="inline-block h-2 w-2 rounded-full bg-purple-500" />
                    Field Proof Gallery
                  </div>
                </div>
                <Link
                  href="/admin/photos"
                  className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white font-sans text-xs font-bold text-primary flex items-center justify-between transition-colors"
                >
                  <span>View Photos</span>
                  <span className="material-icon text-base">arrow_forward</span>
                </Link>
              </Card>

              {/* Staff Management (Super Admin) */}
              {role === "SUPER_ADMIN" && (
                <Card className="p-6 border-outline-variant/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                  <div>
                    <div className="h-11 w-11 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center mb-4">
                      <span className="material-icon text-2xl">manage_accounts</span>
                    </div>
                    <h4 className="font-display text-title-md text-primary mb-1">
                      Staff & Technicians
                    </h4>
                    <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                      Directly add and manage certified field technicians, review applications, and configure staff roles.
                    </p>
                    <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 mb-6">
                      <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
                      Super Admin Access
                    </div>
                  </div>
                  <Link
                    href="/admin/staff"
                    className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white font-sans text-xs font-bold text-primary flex items-center justify-between transition-colors"
                  >
                    <span>Manage & Add Technicians</span>
                    <span className="material-icon text-base">arrow_forward</span>
                  </Link>
                </Card>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
