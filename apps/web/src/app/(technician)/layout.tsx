import Link from "next/link";
import { NotificationBell } from "@/components/NotificationBell";

export default function TechnicianGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="h-16 border-b border-outline-variant/30 bg-surface-container-lowest px-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs">
            <span className="material-icon text-lg">engineering</span>
          </div>
          <div className="flex min-w-0 flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-2">
            <span className="truncate font-display text-brand-sm text-primary sm:text-headline-sm">
              Seepage Doctor
            </span>
            <span className="font-sans text-label-xs font-bold text-secondary uppercase tracking-wider">
              Technician Portal
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <NotificationBell />
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center px-2 font-sans text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            Public Site
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
