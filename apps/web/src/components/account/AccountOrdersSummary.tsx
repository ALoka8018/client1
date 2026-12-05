"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { BOOKING_STATUS_META, type BookingStatus } from "@/lib/bookingStatus";

type BookingItem = {
  id: string;
  code: string;
  status: BookingStatus;
  scheduledAt: string;
  problemDescription: string;
  service: { title: string } | null;
  property: { addressLine: string; city: string };
  invoice: { id: string; number: string; status: string; amount: string } | null;
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function AccountOrdersSummary() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadBookings() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          if (!cancelled) setLoading(false);
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/bookings`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.ok) {
          const data = (await res.json()) as BookingItem[];
          if (!cancelled && Array.isArray(data)) {
            setBookings(data);
          }
        }
      } catch {
        // Fall back gracefully
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBookings();
    return () => {
      cancelled = true;
    };
  }, []);

  const total = bookings.length;
  const active = bookings.filter((b) => b.status !== "COMPLETED" && b.status !== "CANCELLED").length;
  const completed = bookings.filter((b) => b.status === "COMPLETED").length;

  return (
    <div className="glass rounded-3xl p-5 sm:p-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="font-display text-headline-md text-primary-container">
            My Orders & Service Requests
          </h3>
          <p className="font-sans text-body-sm text-on-surface-variant sm:text-body-md">
            Track your inspections, active field jobs, and billing records.
          </p>
        </div>
        <Link
          href="/bookings"
          className="shrink-0 font-sans text-label-md text-primary hover:underline"
        >
          View All History →
        </Link>
      </div>

      {/* KPI Counters */}
      <div className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-3 text-center sm:p-4">
          <p className="font-display text-xl font-bold text-primary sm:text-2xl">{total}</p>
          <p className="font-sans text-label-xs text-on-surface-variant sm:text-label-sm">Total Orders</p>
        </div>
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-3 text-center sm:p-4">
          <p className="font-display text-xl font-bold text-secondary sm:text-2xl">{active}</p>
          <p className="font-sans text-label-xs text-on-surface-variant sm:text-label-sm">In Progress</p>
        </div>
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-3 text-center sm:p-4">
          <p className="font-display text-xl font-bold text-primary sm:text-2xl">{completed}</p>
          <p className="font-sans text-label-xs text-on-surface-variant sm:text-label-sm">Completed</p>
        </div>
      </div>

      {loading ? (
        <p className="py-8 text-center font-sans text-body-md text-on-surface-variant">
          Loading your orders…
        </p>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant/50 p-8 text-center">
          <span className="material-icon mb-2 text-4xl text-outline">receipt_long</span>
          <h4 className="font-display text-headline-sm text-primary">No Orders Placed Yet</h4>
          <p className="mt-1 max-w-sm font-sans text-body-md text-on-surface-variant">
            You don&apos;t have any active or past service requests. Schedule an inspection to get your seepage diagnosed.
          </p>
          <Link
            href="/book"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-sans text-label-md text-white shadow-sm transition hover:opacity-90"
          >
            <span className="material-icon text-sm">add_task</span>
            Book a Service Now
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.slice(0, 4).map((b) => {
            const meta = BOOKING_STATUS_META[b.status];
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-label-md font-bold text-primary">{b.code}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta?.badgeClass ?? "bg-surface-container text-on-surface-variant"}`}
                    >
                      {meta?.label ?? b.status}
                    </span>
                  </div>
                  <p className="font-sans text-body-md font-medium text-on-surface">
                    {b.service?.title ?? "Seepage Doctor Service"}
                  </p>
                  <p className="text-label-sm text-on-surface-variant">
                    {new Date(b.scheduledAt).toLocaleDateString("en-IN", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}{" "}
                    • {b.property?.city}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  {b.invoice && (
                    <span className="font-sans text-label-md font-semibold text-primary">
                      {currencyFormatter.format(Number(b.invoice.amount))}
                    </span>
                  )}
                  <Link
                    href="/bookings"
                    className="font-sans text-label-sm font-semibold text-primary hover:underline"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
