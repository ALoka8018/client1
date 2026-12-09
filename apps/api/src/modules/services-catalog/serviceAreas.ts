import { prisma, type Lead, type ServiceArea } from "@repo/database";
import type {
  CreateLeadInput,
  CreateServiceAreaInput,
  UpdateServiceAreaInput,
} from "@repo/validation";

export type CoverageMode = "pan-india" | "zones";

export function getCoverageConfig(): { mode: CoverageMode; radiusKm: number } {
  const mode: CoverageMode =
    process.env.SERVICE_COVERAGE_MODE === "zones" ? "zones" : "pan-india";
  const parsedRadius = Number(process.env.SERVICE_RADIUS_KM ?? 50);
  const radiusKm = Number.isFinite(parsedRadius) && parsedRadius > 0 ? parsedRadius : 50;
  return { mode, radiusKm };
}

export interface ServiceAreaCheckResult {
  available: boolean;
  panIndia?: boolean;
  mode: CoverageMode;
  radiusKm: number;
  city?: string;
  area?: string;
  pincode?: string;
  reason?: string;
}

const INDIAN_PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const DIGITS_ONLY_REGEX = /^[0-9]+$/;

export async function checkServiceArea(query: string): Promise<ServiceAreaCheckResult> {
  const normalized = query.trim();
  const { mode, radiusKm } = getCoverageConfig();

  if (!normalized || normalized.length < 2) {
    return {
      available: false,
      mode,
      radiusKm,
      reason: "Please enter a valid city name or 6-digit Indian pincode.",
    };
  }

  if (DIGITS_ONLY_REGEX.test(normalized)) {
    if (!INDIAN_PINCODE_REGEX.test(normalized)) {
      return {
        available: false,
        mode,
        radiusKm,
        reason: "Please enter a valid 6-digit Indian pincode.",
      };
    }

    const match = await prisma.serviceArea.findFirst({
      where: { pincode: normalized, active: true },
    });

    if (match) {
      return {
        available: true,
        mode,
        radiusKm,
        city: match.city,
        area: match.area ?? undefined,
        pincode: match.pincode,
      };
    }

    if (mode === "pan-india") {
      return {
        available: true,
        panIndia: true,
        mode,
        radiusKm,
        city: "Pan-India Dispatch",
        area: `All-India Coverage (${radiusKm}km radius per dispatch hub)`,
        pincode: normalized,
      };
    }

    return { available: false, mode, radiusKm };
  }

  const cityMatch = await prisma.serviceArea.findFirst({
    where: {
      active: true,
      OR: [
        { city: { equals: normalized, mode: "insensitive" } },
        { city: { contains: normalized, mode: "insensitive" } },
        { area: { contains: normalized, mode: "insensitive" } },
      ],
    },
  });

  if (cityMatch) {
    return {
      available: true,
      mode,
      radiusKm,
      city: cityMatch.city,
      area: cityMatch.area ?? undefined,
    };
  }

  if (mode === "pan-india") {
    return {
      available: true,
      panIndia: true,
      mode,
      radiusKm,
      city: normalized,
      area: `Pan-India Coverage (${radiusKm}km radius per dispatch hub)`,
    };
  }

  return { available: false, mode, radiusKm };
}

export async function checkServiceAreaByPincode(pincode: string): Promise<ServiceAreaCheckResult> {
  return checkServiceArea(pincode);
}

export async function listPublicServiceAreas() {
  const { mode, radiusKm } = getCoverageConfig();
  const areas = await prisma.serviceArea.findMany({
    where: { active: true },
    orderBy: [{ city: "asc" }, { area: "asc" }],
  });

  const cities = Array.from(new Set(areas.map((item) => item.city)));
  return { mode, radiusKm, cities, areas };
}

export async function listServiceAreasForAdmin(): Promise<ServiceArea[]> {
  return prisma.serviceArea.findMany({
    orderBy: [{ active: "desc" }, { city: "asc" }, { pincode: "asc" }],
  });
}

export async function createServiceArea(input: CreateServiceAreaInput): Promise<ServiceArea> {
  return prisma.serviceArea.create({ data: input });
}

export async function updateServiceArea(
  id: string,
  input: UpdateServiceAreaInput,
): Promise<ServiceArea> {
  return prisma.serviceArea.update({ where: { id }, data: input });
}

export async function deleteServiceArea(id: string): Promise<void> {
  await prisma.serviceArea.delete({ where: { id } });
}

export async function createLead(input: CreateLeadInput): Promise<Lead> {
  return prisma.lead.create({ data: input });
}
