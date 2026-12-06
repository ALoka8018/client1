"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge } from "@repo/ui/Badge";
import { Button } from "@repo/ui/Button";
import { Card } from "@repo/ui/Card";
import { COMPANY } from "@/lib/company";
import { useAdminRole } from "../layout";

type ServiceAreaItem = {
  id: string;
  city: string;
  area: string | null;
  pincode: string;
  active: boolean;
};

const fieldClasses =
  "w-full rounded-2xl border-none bg-surface-container-low px-4 py-3 font-sans text-base text-on-surface outline-none focus:ring-2 focus:ring-primary/20 sm:px-5";
const labelClasses = "px-1 font-sans text-label-md text-on-surface-variant";

export default function AdminServiceAreasPage() {
  const { headers } = useAdminRole();
  const [areas, setAreas] = useState<ServiceAreaItem[]>([]);
  const [city, setCity] = useState("");
  const [areaName, setAreaName] = useState("");
  const [pincode, setPincode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAreas = useCallback(async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/service-areas`, {
      headers,
    });
    if (res.ok) {
      setAreas(await res.json());
    }
  }, [headers]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/service-areas`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled) setAreas(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [headers]);

  const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/service-areas`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          city: city.trim(),
          area: areaName.trim() || undefined,
          pincode: pincode.trim(),
          active: true,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Unable to add service area.");
        return;
      }
      setCity("");
      setAreaName("");
      setPincode("");
      await loadAreas();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: ServiceAreaItem) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/service-areas/${item.id}`, {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ active: !item.active }),
    });
    await loadAreas();
  };

  const handleDelete = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/service-areas/${id}`, {
      method: "DELETE",
      headers,
    });
    await loadAreas();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-headline-lg text-primary">
            Service Areas &amp; Launch Cities
          </h1>
          <p className="mt-1 font-sans text-body-sm text-on-surface-variant">
            Manage serviceable Indian cities and pincodes. Current coverage mode:{" "}
            <span className="font-semibold text-primary">
              {COMPANY.coverageMode === "pan-india" ? "Pan-India Dispatch" : "Active Zones Only"}
            </span>{" "}
            ({COMPANY.serviceRadiusKm}km radius per hub).
          </p>
        </div>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 font-display text-headline-sm text-primary">
          Add Launch City or Pincode
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end">
          <div className="space-y-1.5">
            <label className={labelClasses}>City</label>
            <input
              required
              placeholder="e.g. Bengaluru"
              className={fieldClasses}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className={labelClasses}>Locality / Hub (Optional)</label>
            <input
              placeholder="e.g. Indiranagar"
              className={fieldClasses}
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className={labelClasses}>6-Digit Pincode</label>
            <input
              required
              maxLength={6}
              pattern="[1-9][0-9]{5}"
              placeholder="e.g. 560038"
              className={fieldClasses}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={saving} className="h-12 rounded-2xl">
            {saving ? "Adding…" : "Add Pincode"}
          </Button>
        </form>
        {error && (
          <p className="mt-3 font-sans text-body-sm text-error" role="alert">
            {error}
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {areas.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-headline-sm text-primary">{item.city}</h3>
                <p className="font-sans text-body-sm text-on-surface-variant">
                  {item.area ? `${item.area} · ` : ""}
                  <span className="font-mono font-semibold text-on-surface">{item.pincode}</span>
                </p>
              </div>
              <Badge variant={item.active ? "primary" : "neutral"}>
                {item.active ? "Active" : "Paused"}
              </Badge>
            </div>
            <div className="flex items-center gap-2 border-t border-outline-variant/20 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleToggle(item)}
              >
                {item.active ? "Pause" : "Activate"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(item.id)}
                className="text-error"
              >
                Remove
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
