import Link from "next/link";

const ACTIONS = [
  { href: "/book", icon: "add_task", label: "Book Enquiry", accent: false },
  { href: "/services/explore", icon: "home_repair_service", label: "Explore Services", accent: false },
  { href: "/bookings", icon: "history", label: "Booking History", accent: true },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-gutter">
      {ACTIONS.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className="glass group flex flex-col items-center justify-center gap-2.5 rounded-2xl p-4 text-center transition-all hover:bg-primary-container/5 sm:gap-4 sm:rounded-3xl sm:p-6"
        >
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 sm:h-14 sm:w-14 ${
              action.accent
                ? "bg-secondary-container/10 text-secondary"
                : "bg-primary-container/10 text-primary"
            }`}
          >
            <span className="material-icon text-2xl sm:text-3xl">
              {action.icon}
            </span>
          </div>
          <span
            className={`font-sans text-label-sm sm:text-label-md ${
              action.accent ? "text-secondary" : "text-primary"
            }`}
          >
            {action.label}
          </span>
        </Link>
      ))}
    </div>
  );
}
