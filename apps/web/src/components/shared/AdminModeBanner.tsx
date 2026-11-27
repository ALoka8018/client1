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
    <div className="bg-primary text-white text-xs py-1.5 px-4 flex items-center justify-between font-sans border-b border-white/10 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="material-icon text-amber-400 text-sm">shield</span>
        <span>
          <strong>Administrator Mode:</strong> You are viewing customer-facing screens.
        </span>
      </div>
      <Link
        href="/admin"
        className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white font-semibold flex items-center gap-1 transition-colors text-[11px]"
      >
        <span>Open Admin Console</span>
        <span className="material-icon text-xs">arrow_forward</span>
      </Link>
    </div>
  );
}
