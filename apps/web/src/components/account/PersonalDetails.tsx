"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@repo/ui/Button";

type UserProfile = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: string;
};

export function PersonalDetails() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          if (!cancelled) setLoading(false);
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/users/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.ok) {
          const data = (await res.json()) as UserProfile;
          if (!cancelled) {
            setProfile(data);
            setName(data.name || "");
            setPhone(data.phone || "");
          }
        } else {
          // Fallback to Supabase session metadata
          const email = session.user.email || "";
          const metaName =
            session.user.user_metadata?.full_name || email.split("@")[0] || "User";
          const metaPhone = session.user.user_metadata?.phone || "";
          if (!cancelled) {
            setProfile({
              id: session.user.id,
              email,
              name: metaName,
              phone: metaPhone,
              role: session.user.user_metadata?.role || "CUSTOMER",
              createdAt: session.user.created_at || new Date().toISOString(),
            });
            setName(metaName);
            setPhone(metaPhone);
          }
        }
      } catch {
        // Fall back gracefully
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setErrorMessage("Please sign in to update details.");
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ name, phone }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to update profile");
      }

      const updated = (await res.json()) as UserProfile;
      setProfile((prev) => (prev ? { ...prev, ...updated } : updated));
      setSuccessMessage("Personal details updated successfully!");

      // Update Supabase user_metadata in sync
      await supabase.auth.updateUser({
        data: { full_name: name, phone },
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error saving profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="glass rounded-3xl p-8">
        <p className="font-sans text-body-md text-on-surface-variant">Loading personal details…</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-5 sm:p-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="font-display text-headline-md text-primary-container">
            Personal Details
          </h3>
          <p className="font-sans text-body-sm text-on-surface-variant sm:text-body-md">
            Manage your personal profile, contact information, and account settings.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-sans text-label-sm font-semibold text-primary">
          <span className="material-icon text-sm">badge</span>
          {profile?.role === "SUPER_ADMIN"
            ? "Super Admin"
            : profile?.role === "ADMIN"
              ? "Administrator"
              : profile?.role === "TECHNICIAN"
                ? "Technician"
                : "Customer"}
        </span>
      </div>

      {successMessage && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl bg-secondary-container/20 p-4 font-sans text-label-md text-secondary">
          <span className="material-icon text-base">check_circle</span>
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl bg-error-container/20 p-4 font-sans text-label-md text-error">
          <span className="material-icon text-base">error</span>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name-input" className="mb-1.5 block font-sans text-label-md text-on-surface-variant">
              Full Name
            </label>
            <input
              id="name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alok Kumar"
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container-lowest px-4 py-3 font-sans text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="phone-input" className="mb-1.5 block font-sans text-label-md text-on-surface-variant">
              Phone Number
            </label>
            <input
              id="phone-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container-lowest px-4 py-3 font-sans text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email-input" className="mb-1.5 block font-sans text-label-md text-on-surface-variant">
              Email Address
            </label>
            <div className="relative">
              <input
                id="email-input"
                type="email"
                disabled
                value={profile?.email || ""}
                className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container px-4 py-3 pr-24 font-sans text-body-md text-on-surface-variant opacity-80"
              />
              <span className="absolute top-3.5 right-4 flex items-center gap-1 text-label-sm font-semibold text-primary">
                <span className="material-icon text-sm">verified</span>
                Verified
              </span>
            </div>
            <p className="mt-1 text-[12px] text-on-surface-variant">
              Email is managed through your login credentials.
            </p>
          </div>

          <div>
            <label htmlFor="member-since" className="mb-1.5 block font-sans text-label-md text-on-surface-variant">
              Account Registration
            </label>
            <input
              id="member-since"
              type="text"
              disabled
              value={
                profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "Active Member"
              }
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container px-4 py-3 font-sans text-body-md text-on-surface-variant opacity-80"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving Changes…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
