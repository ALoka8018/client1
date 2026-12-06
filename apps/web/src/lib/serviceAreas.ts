import { COMPANY } from "@/lib/company";

export interface ServiceArea {
  city: string;
  responseTimeLabel: string;
}

export const SERVICE_AREAS: ServiceArea[] = [
  { city: "Pan-India Dispatch", responseTimeLabel: "Available across India · Dynamic hub routing" },
  { city: "Bengaluru", responseTimeLabel: "Priority metro coverage" },
  { city: "Mumbai", responseTimeLabel: "Priority metro coverage" },
  { city: "Delhi NCR", responseTimeLabel: "Priority metro coverage" },
  { city: "Hyderabad", responseTimeLabel: "Priority metro coverage" },
  { city: "Bhubaneswar", responseTimeLabel: "Active launch hub" },
];

export const SERVICE_AREA_CITIES = SERVICE_AREAS.map((area) => area.city);

export function getCoverageRadiusLabel(radiusKm: number = COMPANY.serviceRadiusKm): string {
  if (COMPANY.coverageMode === "pan-india") {
    return `Pan-India Service · ${radiusKm}km radius per dispatch hub`;
  }
  return `Covering ${radiusKm}km radius around active launch hubs`;
}

export function checkServiceArea(city: string): ServiceArea | null {
  return SERVICE_AREAS.find((area) => area.city.toLowerCase() === city.trim().toLowerCase()) ?? null;
}
