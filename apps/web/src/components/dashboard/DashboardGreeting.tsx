"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Property = {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  isPrimary: boolean;
};

export function DashboardGreeting() {
  const [userName, setUserName] = useState<string>("there");
  const [propertyText, setPropertyText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUserAndProperty() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) return;

        const fullName =
          session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0] ||
          "there";
        if (!cancelled) setUserName(fullName);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/properties`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.ok) {
          const properties = (await res.json()) as Property[];
          if (!cancelled && Array.isArray(properties) && properties.length > 0) {
            const primary = properties.find((p) => p.isPrimary) || properties[0];
            setPropertyText(`${primary.addressLine}, ${primary.city}`);
          }
        }
      } catch {
        // Fall back gracefully
      }
    }

    loadUserAndProperty();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mb-12">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-headline-lg-mobile text-primary md:text-headline-lg capitalize">
            Welcome back, {userName}
          </h1>
          <p className="mt-2 font-sans text-body-lg text-on-surface-variant">
            {propertyText ? (
              <>
                Managing your property at{" "}
                <span className="font-semibold text-on-surface">
                  {propertyText}.
                </span>
              </>
            ) : (
              <span>
                No property registered yet — schedule an inspection to link your site.
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-surface-container px-4 py-2 font-sans text-label-md text-primary">
          <span className="material-icon text-[18px]">verified_user</span>
          Verified Account
        </div>
      </div>
    </section>
  );
}
