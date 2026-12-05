"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@repo/ui/cn";
import { Badge } from "@repo/ui/Badge";
import { createClient } from "@/lib/supabase/client";
import { NotificationBell } from "@/components/NotificationBell";

export type AdminUser = {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
};

type NavItem = {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
};

interface AdminShellProps {
  children: ReactNode;
  user?: AdminUser;
  role: "ADMIN" | "SUPER_ADMIN";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: "dashboard",
    exact: true,
  },
  {
    href: "/admin/assign",
    label: "Bookings & Dispatch",
    icon: "assignment",
  },
  {
    href: "/admin/services",
    label: "Services Catalog",
    icon: "home_repair_service",
  },
  {
    href: "/admin/reviews",
    label: "Moderate Reviews",
    icon: "reviews",
  },
  {
    href: "/admin/photos",
    label: "Job Photos",
    icon: "photo_library",
  },
];

const SUPER_ADMIN_ITEMS: NavItem[] = [
  {
    href: "/admin/staff",
    label: "Staff & Users",
    icon: "manage_accounts",
  },
];

function getInitials(name?: string, email?: string) {
  const source = name?.trim() || email?.trim() || "Admin";
  return source
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AdminShell({ children, user, role }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (e) {
      console.error("Sign out error", e);
    } finally {
      window.location.href = "/login";
    }
  };

  const navLinks = [
    ...NAV_ITEMS,
    ...(role === "SUPER_ADMIN" ? SUPER_ADMIN_ITEMS : []),
  ];

  const currentNav = navLinks.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href),
  );

  return (
    <div className="min-h-screen bg-surface flex flex-col lg:flex-row text-on-surface">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop fixed / Mobile Drawer) */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 w-[85vw] max-w-72 bg-surface-container-lowest border-r border-outline-variant/30 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto lg:w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand Header */}
        <div className="h-18 px-6 border-b border-outline-variant/20 flex items-center justify-between">
          <Link
            href="/admin"
            className="flex items-center gap-3 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <span className="material-icon text-xl text-white">water_damage</span>
            </div>
            <div>
              <span className="font-display text-headline-sm text-primary tracking-tight block">
                Seepage Doctor
              </span>
              <span className="font-sans text-[11px] font-semibold text-secondary uppercase tracking-widest block">
                Admin Console
              </span>
            </div>
          </Link>

          <button
            type="button"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <span className="material-icon">close</span>
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          <div>
            <p className="px-3 mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-outline">
              Operational Management
            </p>
            <nav className="space-y-1">
              {navLinks.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-sans text-sm font-semibold transition-all",
                      isActive
                        ? "bg-primary text-white shadow-xs"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "material-icon text-xl",
                        isActive ? "text-white" : "text-outline",
                      )}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-3 mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-outline">
              Quick Portals
            </p>
            <nav className="space-y-1">
              <Link
                href="/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-sans text-sm font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="material-icon text-xl text-outline">public</span>
                  <span>View Public Website</span>
                </div>
                <span className="material-icon text-base text-outline">open_in_new</span>
              </Link>
            </nav>
          </div>
        </div>

        {/* User Info & Sign Out Footer */}
        <div className="p-4 border-t border-outline-variant/20 bg-surface-container-low/40">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="h-10 w-10 rounded-full bg-primary-container/20 border border-primary/20 flex items-center justify-center font-sans text-sm font-bold text-primary shrink-0">
              {getInitials(user?.name, user?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-sans text-sm font-bold text-on-surface leading-tight">
                {user?.name || "Admin"}
              </p>
              <p className="truncate font-sans text-xs text-on-surface-variant">
                {user?.email || "admin@seepagedoctor.com"}
              </p>
              <span className="inline-block mt-0.5 text-[10px] uppercase font-bold tracking-wider text-primary font-mono">
                {role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-outline-variant/40 bg-surface-container-lowest font-sans text-xs font-semibold text-on-surface-variant hover:text-error hover:border-error/30 hover:bg-error-container/10 transition-colors"
          >
            <span className="material-icon text-base">logout</span>
            {signingOut ? "Signing out…" : "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 md:h-18 px-4 md:px-8 border-b border-outline-variant/20 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="flex h-11 w-11 -ml-2 shrink-0 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-low lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <span className="material-icon">menu</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-sans text-xs font-semibold text-outline uppercase tracking-wider hidden sm:inline">
                  Admin
                </span>
                <span className="text-outline text-xs hidden sm:inline">/</span>
                <h1 className="truncate font-sans text-base md:text-lg font-bold text-on-surface">
                  {currentNav?.label || "Admin Console"}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <Badge variant="primary" className="hidden sm:inline-flex normal-case py-1 px-3">
              <span className="h-2 w-2 rounded-full bg-emerald-500 motion-safe:animate-pulse mr-1" />
              Live Operations
            </Badge>

            <NotificationBell />

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-on-surface-variant hover:text-error hover:bg-surface-container-low transition-colors"
            >
              <span className="material-icon text-base">logout</span>
              Sign Out
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
