"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buttonClasses } from "@repo/ui/Button";
import { createClient } from "@/lib/supabase/client";

export function ProfileHero() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
    initial: string;
  }>({
    name: "Customer Account",
    email: "",
    role: "CUSTOMER",
    initial: "C",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const email = session.user.email || "";
          const name =
            session.user.user_metadata?.full_name ||
            email.split("@")[0] ||
            "Customer Account";
          const initial = (name[0] || email[0] || "C").toUpperCase();

          if (!cancelled) {
            setUser({
              name,
              email,
              role: session.user.user_metadata?.role || "CUSTOMER",
              initial,
            });
          }
        }
      } catch {
        // Fall back gracefully
      }
    }

    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mb-8 md:mb-12">
      <div className="glass relative flex flex-col items-center gap-6 overflow-hidden rounded-3xl p-6 sm:gap-8 sm:p-8 md:flex-row md:items-end">
        <div className="pointer-events-none absolute top-0 right-0 p-8 opacity-10">
          <span className="material-icon text-9xl">water_damage</span>
        </div>

        <div className="group relative">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-primary text-3xl font-display font-bold text-white shadow-xl sm:h-32 sm:w-32 sm:text-4xl">
            {user.initial}
          </div>
        </div>

        <div className="min-w-0 flex-grow text-center md:text-left">
          <h1 className="mb-1 font-display text-headline-lg-mobile text-primary md:text-headline-lg capitalize">
            {user.name}
          </h1>
          <p className="mb-4 flex flex-wrap items-center justify-center gap-2 break-all font-sans text-body-md text-on-surface-variant sm:text-body-lg md:justify-start">
            <span className="material-icon shrink-0 text-lg text-primary">verified</span>
            {user.email || "Verified Seepage Leakage All Solutions Account"}
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <span className="rounded-full bg-surface-container-high px-4 py-1 font-sans text-label-md text-on-surface-variant">
              {user.role === "SUPER_ADMIN"
                ? "Super Admin"
                : user.role === "ADMIN"
                  ? "Administrator"
                  : user.role === "TECHNICIAN"
                    ? "Field Technician"
                    : "Verified Customer"}
            </span>
            <span className="rounded-full bg-surface-container-high px-4 py-1 font-sans text-label-md text-on-surface-variant">
              Active Member
            </span>
          </div>
        </div>

        <Link
          href="/bookings"
          className={buttonClasses({
            variant: "primary",
            pill: true,
            className: "w-full shadow-lg md:w-auto",
          })}
        >
          My Booking History
        </Link>
      </div>
    </section>
  );
}
