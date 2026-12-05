"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type CompletedBooking = {
  id: string;
  code: string;
  status: string;
  scheduledAt: string;
  service: { title: string } | null;
  invoice: { amount: string } | null;
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function MaintenanceHistory() {
  const [completedJobs, setCompletedJobs] = useState<CompletedBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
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

        if (!res.ok) {
          if (!cancelled) setLoading(false);
          return;
        }

        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          const completed = data.filter((b: { status: string }) => b.status === "COMPLETED");
          setCompletedJobs(completed);
        }
      } catch {
        // Fall back to empty state on network/auth issue
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mt-12">
      <div className="mb-6 flex items-center justify-between px-4">
        <h3 className="font-display text-headline-md text-primary-container">
          Maintenance History
        </h3>
        {completedJobs.length > 0 && (
          <Link
            href="/bookings"
            className="font-sans text-label-md text-primary hover:underline"
          >
            View all ({completedJobs.length})
          </Link>
        )}
      </div>

      {loading ? (
        <div className="glass rounded-3xl p-8 text-center font-sans text-body-md text-on-surface-variant">
          Loading maintenance records…
        </div>
      ) : completedJobs.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl p-10 text-center">
          <span className="material-icon mb-3 text-5xl text-outline">build_circle</span>
          <h4 className="font-display text-headline-sm text-primary">No Maintenance History</h4>
          <p className="mt-2 max-w-md font-sans text-body-md text-on-surface-variant">
            You don&apos;t have any completed service records or maintenance history yet. Once a service is completed, your warranty coverage and maintenance log will appear here.
          </p>
          <Link
            href="/book"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-sans text-label-md text-white shadow-sm transition hover:opacity-90"
          >
            <span className="material-icon text-sm">add_task</span>
            Book an Inspection
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {completedJobs.map((row) => (
              <div key={row.id} className="glass rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-icon shrink-0 text-primary">verified</span>
                    <div className="min-w-0">
                      <p className="truncate font-sans text-body-md font-semibold text-primary">
                        {row.service?.title ?? "Service Visit"}
                      </p>
                      <p className="font-sans text-label-sm text-on-surface-variant">{row.code}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 font-sans text-label-sm font-semibold text-primary">
                    COMPLETED
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-outline-variant/20 pt-2.5 text-body-sm">
                  <span className="text-on-surface-variant">
                    {new Date(row.scheduledAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {row.invoice?.amount
                      ? ` • ${currencyFormatter.format(Number(row.invoice.amount))}`
                      : ""}
                  </span>
                  <Link href="/bookings" className="font-sans text-label-md font-semibold text-primary hover:underline">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="glass hidden overflow-x-auto no-scrollbar rounded-3xl md:block">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-surface-container font-sans text-label-md text-on-surface-variant">
                <tr>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container font-sans text-body-md">
                {completedJobs.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-surface-container-low">
                    <td className="flex items-center gap-3 px-6 py-4">
                      <span className="material-icon text-primary">
                        verified
                      </span>
                      <div>
                        <p className="font-semibold text-primary">{row.service?.title ?? "Service Visit"}</p>
                        <p className="text-label-md text-on-surface-variant">{row.code}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-on-surface-variant">
                      {new Date(row.scheduledAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 font-semibold text-primary">
                      {row.invoice?.amount ? currencyFormatter.format(Number(row.invoice.amount)) : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-label-md font-semibold text-primary">
                        COMPLETED
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/bookings"
                        className="text-label-md text-primary hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
