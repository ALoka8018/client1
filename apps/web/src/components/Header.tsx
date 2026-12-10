"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClasses, type ButtonVariant } from "@repo/ui/Button";
import { cn } from "@repo/ui/cn";
import { NotificationBell } from "@/components/NotificationBell";
import { COMPANY } from "@/lib/company";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export interface HeaderProps {
  navLinks?: { href: string; label: string }[];
  logoHref?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaVariant?: ButtonVariant;
  showNotifications?: boolean;
}

export function Header({
  navLinks = DEFAULT_NAV_LINKS,
  logoHref = "/",
  ctaLabel = "Book Now",
  ctaHref = "/book",
  ctaVariant = "accent",
  showNotifications = false,
}: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name?: string; email?: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser({
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email?.split("@")[0],
        });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCurrentUser({
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email?.split("@")[0],
        });
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="glass fixed top-0 z-50 w-full">
      <div className="container-max grid h-16 grid-cols-[auto_1fr_auto] items-center gap-2">
        <div className="flex min-w-0 items-center gap-1 lg:gap-4">
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center text-primary lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="material-icon">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
          <Link
            href={logoHref}
            className="inline-flex min-h-[40px] min-w-0 items-center gap-2 truncate font-display text-sm font-bold text-primary sm:text-base lg:text-[17px] xl:text-headline-sm"
          >
            <Image
              src={COMPANY.logoIconPath}
              alt={`${COMPANY.brandName} logo`}
              width={34}
              height={34}
              className="h-8 w-8 shrink-0 rounded-lg object-cover sm:h-9 sm:w-9"
              priority
            />
            <span className="truncate">{COMPANY.brandName}</span>
          </Link>
        </div>

        <nav className="hidden items-center justify-center gap-5 xl:gap-8 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-sans text-label-md",
                  active
                    ? "font-bold text-primary"
                    : "text-on-surface-variant hover:opacity-80 transition-opacity",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {showNotifications && <NotificationBell />}
          {currentUser ? (
            <Link
              href="/account"
              className="hidden font-sans text-label-md font-semibold text-primary hover:opacity-80 transition-opacity md:inline-flex items-center gap-1.5 px-3 py-2"
            >
              <span className="material-icon text-lg">account_circle</span>
              <span className="truncate max-w-[120px]">{currentUser.name || "Account"}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden font-sans text-label-md font-semibold text-primary hover:opacity-80 transition-opacity md:inline-flex px-3 py-2"
            >
              Sign In
            </Link>
          )}
          <Link
            href={ctaHref}
            className={buttonClasses({
              variant: ctaVariant,
              size: "sm",
              pill: true,
              className: "h-10 px-3.5 text-xs sm:px-4 sm:text-sm",
            })}
          >
            {ctaLabel}
          </Link>
        </div>
      </div>

      {menuOpen && (
        <nav className="flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto border-t border-outline-variant bg-surface-container-lowest px-margin-mobile py-4 shadow-level-2 lg:hidden">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex min-h-11 items-center rounded-xl px-3 py-2 font-sans text-body-md",
                  active
                    ? "font-bold text-primary bg-surface-container"
                    : "text-on-surface-variant",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          {currentUser ? (
            <>
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 font-sans text-body-md font-semibold text-primary"
              >
                <span className="material-icon text-lg">account_circle</span>
                My Profile ({currentUser.name || "Account"})
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  const supabase = createClient();
                  await supabase.auth.signOut();
                  window.location.href = "/login";
                }}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 font-sans text-body-md font-semibold text-error hover:bg-error-container/20 text-left transition-colors"
              >
                <span className="material-icon text-lg">logout</span>
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex min-h-11 items-center rounded-xl px-3 py-2 font-sans text-body-md font-semibold text-primary"
            >
              Sign In / Account
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
