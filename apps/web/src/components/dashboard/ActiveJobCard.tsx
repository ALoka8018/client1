import { cn } from "@repo/ui/cn";
import {
  type BookingStatus,
  BOOKING_STATUS_META,
  BOOKING_PROGRESS_STEP,
} from "@/lib/bookingStatus";

export type ActiveJobBooking = {
  id: string;
  code: string;
  status: BookingStatus;
  scheduledAt: string;
  service: { title: string } | null;
  statusEvents: { status: BookingStatus; note: string | null; createdAt: string }[];
};

const STEPS = [
  { key: "requested", label: "Requested", icon: "check" },
  { key: "assigned", label: "Assigned", icon: "engineering" },
  { key: "enroute", label: "En Route", icon: "local_shipping" },
  { key: "completion", label: "Completion", icon: "home_repair_service" },
];

function formatStepTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const isToday = date.toDateString() === new Date().toDateString();
  const time = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  return isToday ? time : date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

/** Earliest event that reached this step index — i.e. "when we entered this stage". */
function timeForStep(
  events: ActiveJobBooking["statusEvents"],
  stepIndex: number,
): string | null {
  const match = events.find((e) => BOOKING_PROGRESS_STEP[e.status] === stepIndex);
  return match ? formatStepTime(match.createdAt) : null;
}

function formatScheduled(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const isToday = date.toDateString() === new Date().toDateString();
  const time = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  return isToday
    ? `Scheduled for today, ${time}`
    : `Scheduled for ${date.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}, ${time}`;
}

export function ActiveJobCard({ booking }: { booking?: ActiveJobBooking }) {
  if (!booking) {
    return (
      <section className="glass flex flex-col items-center justify-center gap-3 rounded-3xl p-6 text-center sm:p-8">
        <span className="material-icon text-4xl text-on-surface-variant">
          task_alt
        </span>
        <h3 className="font-display text-headline-md text-primary-container">No active jobs</h3>
        <p className="max-w-sm text-body-md text-on-surface-variant">
          You don&apos;t have any bookings in progress right now. Schedule a service to get
          started.
        </p>
      </section>
    );
  }

  const meta = BOOKING_STATUS_META[booking.status];
  const currentStep = BOOKING_PROGRESS_STEP[booking.status];

  return (
    <section className="glass relative overflow-hidden rounded-3xl p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3 sm:mb-8">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
          <div className="shrink-0 rounded-2xl bg-primary-container/10 p-2.5 sm:p-3">
            <span className="material-icon text-2xl text-primary sm:text-3xl">
              water_damage
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-headline-sm text-primary-container sm:text-headline-md">
              {booking.service?.title ?? "Service Request"}
            </h3>
            <p className="mt-0.5 font-sans text-body-sm text-on-surface-variant sm:text-body-md">
              {booking.code} • {formatScheduled(booking.scheduledAt)}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-3 py-1 font-sans text-label-sm sm:text-label-md",
            meta.badgeClass,
          )}
        >
          {meta.label.toUpperCase()}
        </span>
      </div>

      <div className="mt-6 mb-2 flex items-start justify-between gap-1 sm:mt-8">
        {STEPS.map((step, index) => {
          const done = index <= currentStep;
          const current = index === currentStep;
          const timestamp = done ? timeForStep(booking.statusEvents, index) : null;

          return (
            <div key={step.key} className="flex flex-1 items-center min-w-0">
              <div className="flex w-full flex-col items-center gap-1.5 sm:gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10",
                    current
                      ? "border-4 border-primary/20 bg-primary text-white shadow-lg shadow-primary/20"
                      : done
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "bg-surface-container-high text-outline",
                  )}
                >
                  <span className="material-icon text-[18px] sm:text-[20px]">
                    {step.icon}
                  </span>
                </div>
                <span
                  className={cn(
                    "text-center font-sans text-label-xs leading-tight sm:text-label-md",
                    done ? "text-primary" : "text-on-surface-variant",
                  )}
                >
                  {step.label}
                </span>
                {timestamp && (
                  <span className="text-center text-xs text-on-surface-variant">
                    {timestamp}
                  </span>
                )}
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "-mt-6 h-0.5 flex-1",
                    index < currentStep ? "bg-primary" : "bg-surface-container-high",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
