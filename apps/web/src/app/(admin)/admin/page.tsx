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

const STATUS_PIPELINE = [
  { key: "REQUESTED", label: "Requested", icon: "inbox", color: "text-amber-600 bg-amber-500/10" },
  { key: "CONFIRMED", label: "Confirmed", icon: "check_circle", color: "text-blue-600 bg-blue-500/10" },
  { key: "ASSIGNED", label: "Assigned", icon: "person_pin", color: "text-indigo-600 bg-indigo-500/10" },
  { key: "EN_ROUTE", label: "En Route", icon: "directions_car", color: "text-purple-600 bg-purple-500/10" },
  { key: "IN_PROGRESS", label: "In Progress", icon: "engineering", color: "text-orange-600 bg-orange-500/10" },
  { key: "COMPLETED", label: "Completed", icon: "task_alt", color: "text-emerald-600 bg-emerald-500/10" },
  { key: "CANCELLED", label: "Cancelled", icon: "cancel", color: "text-rose-600 bg-rose-500/10" },
];

export default function AdminOverviewPage() {
  const { role, headers, user } = useAdminRole();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const dashboardRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/v1/admin/dashboard`,
          { headers },
        );
        if (dashboardRes.ok) {
          setDashboard(await dashboardRes.json());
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
          Loading system metrics…
        </div>
      ) : !dashboard ? (
        <div className="p-8 text-center text-error bg-error-container/10 rounded-2xl border border-error/20">
          Failed to load operations metrics. Please verify the API connection.
        </div>
      ) : (
        <>
          {/* Top 4 KPI Stat Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="p-5 border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                  Today&apos;s Bookings
                </span>
                <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-icon text-lg">calendar_today</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold text-primary tabular-nums">
                  {dashboard.todayBookingsCount}
                </span>
                <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                  Scheduled for today
                </p>
              </div>
            </Card>

            <Card className="p-5 border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                  Action Required
                </span>
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                  <span className="material-icon text-lg">inbox</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold text-amber-600 tabular-nums">
                  {requestedCount}
                </span>
                <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                  Pending assignment
                </p>
              </div>
            </Card>

            <Card className="p-5 border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                  Active in Field
                </span>
                <div className="h-9 w-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                  <span className="material-icon text-lg">engineering</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold text-orange-600 tabular-nums">
                  {activeCount}
                </span>
                <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                  En route or in progress
                </p>
              </div>
            </Card>

            <Card className="p-5 border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                  Resolved Jobs
                </span>
                <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <span className="material-icon text-lg">task_alt</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold text-emerald-600 tabular-nums">
                  {completedCount}
                </span>
                <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                  Completed inspections
                </p>
              </div>
            </Card>
          </div>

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
                    <span className="material-icon text-2xl">assignment_ind</span>
                  </div>
                  <h4 className="font-display text-title-md text-primary mb-1">
                    Assign & Dispatch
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
                      Staff & User Roles
                    </h4>
                    <p className="font-sans text-body-sm text-on-surface-variant mb-4">
                      Review incoming technician applications and promote accounts to TECHNICIAN, ADMIN, or SUPER_ADMIN.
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
                    <span>Manage Staff</span>
                    <span className="material-icon text-base">arrow_forward</span>
                  </Link>
                </Card>
              )}
            </div>
          </div>

          {/* Booking Pipeline Distribution */}
          <Card className="p-6 border-outline-variant/20">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-display text-headline-sm text-primary">
                  Booking Status Pipeline
                </h3>
                <p className="font-sans text-xs text-on-surface-variant">
                  Distribution of all bookings across their lifecycle stages.
                </p>
              </div>
              <Link
                href="/admin/assign"
                className="font-sans text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>View all bookings</span>
                <span className="material-icon text-sm">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {STATUS_PIPELINE.map((status) => {
                const count = dashboard.statusCounts[status.key] ?? 0;
                return (
                  <div
                    key={status.key}
                    className="p-4 rounded-2xl bg-surface-container-low/60 border border-outline-variant/10 flex flex-col items-center text-center"
                  >
                    <div className={`h-8 w-8 rounded-xl ${status.color} flex items-center justify-center mb-2`}>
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
        </>
      )}
    </div>
  );
}
