"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge } from "@repo/ui/Badge";
import { Card } from "@repo/ui/Card";
import { Button } from "@repo/ui/Button";
import { useAdminRole, Restricted } from "../layout";

type Role = "CUSTOMER" | "TECHNICIAN" | "ADMIN" | "SUPER_ADMIN";

type TechnicianApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  certifications: string | null;
  availability: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

type StaffUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  createdAt: string;
  technicianActive: boolean | null;
};

const ROLES: Role[] = ["CUSTOMER", "TECHNICIAN", "ADMIN", "SUPER_ADMIN"];

const fieldClasses =
  "w-full rounded-2xl border-none bg-surface-container-low px-4 py-2.5 font-sans text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary/20";

export default function AdminStaffPage() {
  const { role, headers } = useAdminRole();

  if (role !== "SUPER_ADMIN") {
    return <Restricted />;
  }

  return <StaffManagement headers={headers} />;
}

function StaffManagement({ headers }: { headers: { Authorization: string } }) {
  const [applications, setApplications] = useState<TechnicianApplication[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "">("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add Technician Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("Tech@123456");
  const [newActive, setNewActive] = useState(true);
  const [submittingTech, setSubmittingTech] = useState(false);

  const loadApplications = useCallback(async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/technician-applications`, {
      headers,
    });
    if (res.ok) setApplications(await res.json());
  }, [headers]);

  const loadUsers = useCallback(async () => {
    const params = new URLSearchParams();
    if (roleFilter) params.set("role", roleFilter);
    if (q) params.set("q", q);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/admin/users?${params.toString()}`,
      { headers },
    );
    if (res.ok) setUsers(await res.json());
  }, [headers, roleFilter, q]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleReviewApplication = async (id: string, status: "APPROVED" | "REJECTED") => {
    setError(null);
    setSuccess(null);
    setBusyId(id);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/admin/technician-applications/${id}`,
      {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      },
    );
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not update application.");
      setBusyId(null);
      return;
    }
    await loadApplications();
    await loadUsers();
    setBusyId(null);
    setSuccess(`Application marked as ${status.toLowerCase()}.`);
  };

  const handleUpdateUser = async (id: string, update: Partial<Pick<StaffUser, "role" | "technicianActive">>) => {
    setError(null);
    setSuccess(null);
    setBusyId(id);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/users/${id}`, {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Could not update user.");
      setBusyId(null);
      return;
    }
    await loadUsers();
    setBusyId(null);
    setSuccess("User updated successfully.");
  };

  const handleCreateTechnician = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmittingTech(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/technicians`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          phone: newPhone,
          password: newPassword,
          active: newActive,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to create technician");
      }

      const created = await res.json();
      setSuccess(
        `Technician "${created.name}" created successfully! They can log in with ${created.email} (Password: ${newPassword}) and receive assignments in the Dispatch Hub.`,
      );

      // Reset form
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewPassword("Tech@123456");
      setNewActive(true);
      setIsModalOpen(false);

      // Refresh staff list
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating technician");
    } finally {
      setSubmittingTech(false);
    }
  };

  const pendingApplications = applications.filter((a) => a.status === "PENDING");
  const reviewedApplications = applications.filter((a) => a.status !== "PENDING");
  const technicianCount = users.filter((u) => u.role === "TECHNICIAN").length;

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
      >
        <span className="material-icon text-base">arrow_back</span>
        Back to Overview
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-headline-lg-mobile text-primary md:text-headline-lg">
            Manage Staff & Technicians
          </h1>
          <p className="mt-1 font-sans text-body-sm text-on-surface-variant">
            Create field technicians, review applications, and manage system roles ({technicianCount} technicians in fleet).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover active:scale-95"
        >
          <span className="material-icon text-base">person_add</span>
          Add New Technician
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-2xl bg-secondary-container/20 p-4 font-sans text-sm text-secondary">
          <span className="material-icon text-base">check_circle</span>
          {success}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-error-container/20 p-4 font-sans text-sm text-error" role="alert">
          <span className="material-icon text-base">error</span>
          {error}
        </div>
      )}

      {/* Add Technician Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="glass max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <span className="material-icon text-2xl">engineering</span>
                </div>
                <div>
                  <h3 className="font-display text-headline-sm text-primary">
                    Add New Technician
                  </h3>
                  <p className="font-sans text-xs text-on-surface-variant">
                    Create verified technician credentials for field jobs & dispatches.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1.5 text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-icon text-xl">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTechnician} className="space-y-4">
              <div>
                <label className="mb-1 block font-sans text-xs font-semibold text-on-surface-variant">
                  Technician Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className={fieldClasses}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-sans text-xs font-semibold text-on-surface-variant">
                    Email Address (Login) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. ramesh.tech@seepageleakageallsolutions.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className={fieldClasses}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-sans text-xs font-semibold text-on-surface-variant">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className={fieldClasses}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-sans text-xs font-semibold text-on-surface-variant">
                  Initial Password *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Password for initial login"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={fieldClasses}
                />
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  The technician can use this password to sign in at /login and access their field dashboard.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="active-tech-check"
                  checked={newActive}
                  onChange={(e) => setNewActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-primary"
                />
                <label htmlFor="active-tech-check" className="font-sans text-sm text-on-surface">
                  Mark active for immediate job assignments
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/20">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submittingTech}
                >
                  {submittingTech ? "Creating Technician…" : "Create Technician"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Technician Applications Section */}
      <div className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-headline-sm text-primary">Technician Applications</h2>
          {pendingApplications.length > 0 && (
            <Badge variant="neutral" className="w-fit normal-case">
              {pendingApplications.length} pending
            </Badge>
          )}
        </div>

        {applications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-3xl bg-surface-container-low py-12 text-center">
            <span className="material-icon text-4xl text-outline">assignment_ind</span>
            <p className="font-sans text-body-sm text-on-surface-variant">
              No pending applications. Direct technician additions can be made using the &quot;Add New Technician&quot; button above.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {[...pendingApplications, ...reviewedApplications].map((a) => (
              <Card key={a.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-sans text-sm font-bold text-on-surface">
                      {a.name}
                    </p>
                    <Badge
                      variant={
                        a.status === "APPROVED"
                          ? "primary"
                          : a.status === "REJECTED"
                            ? "error"
                            : "neutral"
                      }
                    >
                      {a.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {a.email} — {a.phone} — {a.city}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {a.experience} experience · Available {a.availability}
                  </p>
                </div>
                {a.status === "PENDING" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => handleReviewApplication(a.id, "APPROVED")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/30 px-4 py-2 font-sans text-label-md text-primary hover:bg-surface-container-low disabled:opacity-50"
                    >
                      <span className="material-icon text-base">check_circle</span>
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => handleReviewApplication(a.id, "REJECTED")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/30 px-4 py-2 font-sans text-label-md text-error hover:bg-error-container/30 disabled:opacity-50"
                    >
                      <span className="material-icon text-base">cancel</span>
                      Reject
                    </button>
                  </div>
                )}
              </Card>
            ))}
          </ul>
        )}
      </div>

      {/* People / Staff Section */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-headline-sm text-primary">All Accounts & Staff</h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-sans text-xs font-semibold text-primary">
              {users.length} Total
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              placeholder="Search name or email…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={`${fieldClasses} sm:w-64`}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as Role | "")}
              className={`${fieldClasses} sm:w-auto`}
            >
              <option value="">All roles</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-3xl bg-surface-container-low py-16 text-center">
            <span className="material-icon text-4xl text-outline">group</span>
            <p className="font-sans text-body-sm text-on-surface-variant">No users found.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {users.map((u) => (
              <Card key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-sans text-sm font-bold text-on-surface">{u.name}</p>
                    {u.role === "TECHNICIAN" && (
                      <span className="flex items-center gap-1 rounded-full bg-secondary-container/30 px-2 py-0.5 text-[11px] font-semibold text-secondary">
                        <span className="material-icon text-[12px]">engineering</span>
                        Technician
                      </span>
                    )}
                    {u.role === "SUPER_ADMIN" && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        Super Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {u.email}
                    {u.phone ? ` — ${u.phone}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {u.technicianActive !== null && (
                    <label className="flex items-center gap-1.5 font-sans text-label-md text-on-surface-variant">
                      <input
                        type="checkbox"
                        checked={u.technicianActive}
                        disabled={busyId === u.id}
                        onChange={(e) =>
                          handleUpdateUser(u.id, { technicianActive: e.target.checked })
                        }
                      />
                      Active
                    </label>
                  )}
                  <select
                    value={u.role}
                    disabled={busyId === u.id}
                    onChange={(e) => handleUpdateUser(u.id, { role: e.target.value as Role })}
                    className={`${fieldClasses} w-auto`}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </Card>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
