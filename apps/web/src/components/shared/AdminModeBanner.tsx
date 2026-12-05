"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAuthHeader } from "@/lib/supabase/authHeader";

export function AdminModeBanner() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const headers = await getAuthHeader();
        if (!headers) return;
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/me`, { headers });
        if (res.ok) {
          const me = await res.json();
          if (me.role === "ADMIN" || me.role === "SUPER_ADMIN") {
            setIsAdmin(true);
          }
        }
      } catch {
        // Ignore errors
      }
    })();
  }, []);

  if (!isAdmin) return null;

  return (
    <div className="bg-primary text-white text-xs py-1.5 px-4 flex flex-wrap items-center justify-between gap-2 font-sans border-b border-white/10 shadow-xs">
      <div className="flex min-w-0 items-center gap-2">
        <span className="material-icon text-amber-400 text-sm shrink-0">shield</span>
        <span className="truncate">
          <strong>Admin Mode:</strong>{" "}
          <span className="hidden sm:inline">You are viewing customer-facing screens.</span>
        </span>
      </div>
      <Link
        href="/admin"
        className="shrink-0 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-semibold flex items-center gap-1 transition-colors text-xs"
      >
        <span>Admin Console</span>
        <span className="material-icon text-xs">arrow_forward</span>
      </Link>
    </div>
  );
}
