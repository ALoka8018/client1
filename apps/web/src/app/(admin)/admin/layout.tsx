"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAuthHeader } from "@/lib/supabase/authHeader";
import { AdminShell, type AdminUser } from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/client";

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

type AdminRoleContextValue = {
  role: AdminRole;
  headers: { Authorization: string };
  user?: AdminUser;
};

const AdminRoleContext = createContext<AdminRoleContextValue | null>(null);

export function useAdminRole(): AdminRoleContextValue {
  const ctx = useContext(AdminRoleContext);
  if (!ctx) {
    throw new Error("useAdminRole must be used within the /admin layout");
  }
  return ctx;
}

export function Restricted() {
  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      window.location.href = "/admin/login";
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/30 shadow-sm space-y-4">
        <div className="h-16 w-16 mx-auto rounded-2xl bg-error-container/20 flex items-center justify-center text-error">
          <span className="material-icon text-3xl">lock</span>
        </div>
        <h1 className="font-display text-headline-sm text-primary">
          Admin Console Restricted
        </h1>
        <p className="font-sans text-body-sm text-on-surface-variant">
          This area is strictly limited to authorized Seepage Doctor operations and management accounts. Customer accounts cannot access the admin console.
        </p>
        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-primary text-white font-sans text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Sign In with Staff Account
          </button>
          <Link
            href="/dashboard"
            className="w-full py-2.5 px-4 rounded-xl border border-outline-variant/30 text-on-surface-variant font-sans text-sm font-medium hover:bg-surface-container transition-colors"
          >
            Return to Customer Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

type State =
  | { status: "loading" }
  | { status: "restricted" }
  | { status: "ok"; value: AdminRoleContextValue };

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    // Dedicated login page does not require auth check in layout
    if (pathname === "/admin/login") {
      return;
    }

    (async () => {
      const headers = await getAuthHeader();
      if (!headers) {
        setState({ status: "restricted" });
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/me`, { headers });
      if (res.ok) {
        const me = await res.json();
        if (me.role === "ADMIN" || me.role === "SUPER_ADMIN") {
          setState({
            status: "ok",
            value: {
              role: me.role,
              headers,
              user: {
                id: me.id,
                name: me.name,
                email: me.email,
                role: me.role,
              },
            },
          });
          return;
        }
      }
      setState({ status: "restricted" });
    })();
  }, [pathname]);

  // Bypass shell and protection for the admin login route itself
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (state.status === "loading") {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
        <div className="h-10 w-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-sans text-sm text-on-surface-variant">Verifying admin credentials…</p>
      </div>
    );
  }

  if (state.status === "restricted") {
    return <Restricted />;
  }

  return (
    <AdminRoleContext.Provider value={state.value}>
      <AdminShell role={state.value.role} user={state.value.user}>
        {children}
      </AdminShell>
    </AdminRoleContext.Provider>
  );
}
