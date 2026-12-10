import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NotificationBell } from "@/components/NotificationBell";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = {
  title: "Technician Portal | Seepage Leakage All Solutions",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function TechnicianGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="h-16 border-b border-outline-variant/30 bg-surface-container-lowest px-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Image
            src={COMPANY.logoIconPath}
            alt={`${COMPANY.brandName} logo`}
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-xs"
          />
          <div className="flex min-w-0 flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-2">
            <span className="truncate font-display text-sm font-bold text-primary sm:text-base">
              {COMPANY.brandName}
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
