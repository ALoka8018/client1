"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COMPANY } from "@/lib/company";
import { getCoverageRadiusLabel, SERVICE_AREA_CITIES } from "@/lib/serviceAreas";

type ServiceAreasResponse = {
  mode: "pan-india" | "zones";
  radiusKm: number;
  cities: string[];
};

export function ServiceZoneMap() {
  const [cities, setCities] = useState<string[]>(SERVICE_AREA_CITIES);
  const [mode, setMode] = useState<"pan-india" | "zones">(COMPANY.coverageMode);
  const [radiusKm, setRadiusKm] = useState<number>(COMPANY.serviceRadiusKm);

  useEffect(() => {
    let cancelled = false;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return;

    fetch(`${apiUrl}/v1/service-areas`)
      .then((res) => (res.ok ? (res.json() as Promise<ServiceAreasResponse>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.cities) && data.cities.length > 0) {
          setCities(
            data.mode === "pan-india"
              ? ["Pan-India Dispatch", ...data.cities.filter((c) => c !== "Pan-India Dispatch")]
              : data.cities,
          );
        }
        if (data.mode) setMode(data.mode);
        if (typeof data.radiusKm === "number" && data.radiusKm > 0) {
          setRadiusKm(data.radiusKm);
        }
      })
      .catch(() => {
        // Keep static fallback list if API is unreachable during SSR/offline preview.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const radiusLabel =
    mode === "pan-india"
      ? `Pan-India Service · ${radiusKm}km radius per dispatch hub`
      : getCoverageRadiusLabel(radiusKm);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-headline-md text-primary-container">
          Service Zones
        </h3>
        <span className="flex items-center gap-2 font-sans text-label-md text-secondary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
          {mode === "pan-india" ? "Pan-India Enabled" : "Active Launch Hubs"}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-primary via-primary-container to-[#120438] p-6 text-white shadow-inner sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-secondary/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-tertiary/20 blur-3xl" />

        <div className="relative z-10 flex min-h-[220px] flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-sans text-label-sm uppercase tracking-widest text-white/90">
                <span className="material-icon text-sm">public</span>
                All-India Coverage Network
              </span>
              <h4 className="mt-3 font-display text-headline-md text-white">
                {mode === "pan-india"
                  ? "Available Across India"
                  : "Expanding City-by-City Across India"}
              </h4>
              <p className="mt-2 max-w-md font-sans text-body-sm text-white/80">
                Dispatch hubs scale dynamically as new cities come online.
                Check your 6-digit pincode or book an inspection from any
                serviceable location.
              </p>
            </div>
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:flex">
              <span className="material-icon text-2xl text-secondary-container">
                radar
              </span>
            </div>
          </div>

          <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3 text-primary sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="material-icon text-primary">distance</span>
              <span className="font-sans text-label-sm text-primary sm:text-label-md">
                {radiusLabel}
              </span>
            </div>
            <Link
              href="/book"
              className="inline-flex min-h-[40px] items-center px-1 text-xs font-bold text-secondary hover:underline sm:text-sm"
            >
              Book Inspection →
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {cities.map((city) => (
          <span
            key={city}
            className="rounded-full border border-outline-variant bg-surface-container px-4 py-1.5 text-xs font-bold text-on-surface-variant"
          >
            {city}
          </span>
        ))}
      </div>
    </div>
  );
}
