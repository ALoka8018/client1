"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card } from "@repo/ui/Card";
import { Button } from "@repo/ui/Button";
import { Badge } from "@repo/ui/Badge";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError || !data.session) {
        setError(signInError?.message || "Invalid administrative credentials.");
        setLoading(false);
        return;
      }

      // Verify the user's role on the backend
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const res = await fetch(`${apiUrl}/v1/me`, {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      if (!res.ok) {
        await supabase.auth.signOut();
        setError("Could not verify administrative permissions. Please try again.");
        setLoading(false);
        return;
      }

      const me = await res.json();

      if (me.role !== "ADMIN" && me.role !== "SUPER_ADMIN") {
        await supabase.auth.signOut();
        setError(
          "Access Denied: This account is registered as a Customer and does not have administrative privileges. Please use the customer portal.",
        );
        setLoading(false);
        return;
      }

      // Valid admin -> redirect to admin dashboard
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-primary items-center justify-center text-white shadow-md mb-2">
            <span className="material-icon text-3xl">shield</span>
          </div>
          <h1 className="font-display text-headline-md text-primary tracking-tight">
            Seepage Doctor
          </h1>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="primary" className="py-0.5 px-3 normal-case text-xs">
              🔒 Admin Console · Staff Only
            </Badge>
          </div>
          <p className="font-sans text-xs text-on-surface-variant max-w-xs mx-auto">
            Internal operations portal for booking dispatch, service catalog, and system administration.
          </p>
        </div>

        {/* Login Card */}
        <Card className="p-5 sm:p-8 border-outline-variant/30 shadow-sm bg-surface-container-lowest">
          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="font-sans text-xs font-bold uppercase tracking-wider text-outline px-1">
                Admin Email Address
              </label>
              <div className="relative">
                <span className="material-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline">
                  mail
                </span>
                <input
                  type="email"
                  required
                  autoFocus
                  placeholder="admin@seepagedoctor.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low py-3 sm:py-2.5 pl-10 pr-4 font-sans text-base sm:text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <label className="font-sans text-xs font-bold uppercase tracking-wider text-outline">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="material-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-outline">
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low py-3 sm:py-2.5 pl-10 pr-12 font-sans text-base sm:text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-outline hover:text-on-surface"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <span className="material-icon text-lg">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-error-container/20 border border-error/30 text-error font-sans text-xs flex items-start gap-2">
                <span className="material-icon text-base shrink-0 mt-0.5">error</span>
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="accent"
              fullWidth
              disabled={loading}
              className="py-3 text-sm font-bold shadow-xs"
            >
              {loading ? "Authenticating Admin…" : "Sign In to Operations Console"}
            </Button>
          </form>
        </Card>

        {/* Isolation Nav Links */}
        <div className="text-center space-y-2 pt-2">
          <p className="font-sans text-xs text-on-surface-variant">
            Not an administrator?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              Go to Customer Login
            </Link>
          </p>
          <p className="font-sans text-xs text-outline">
            Accounts and privileges are granted by system administrators. Public signups are not permitted for this console.
          </p>
        </div>
      </div>
    </div>
  );
}
