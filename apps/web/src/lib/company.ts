export const COMPANY = {
  brandName: "Seepage Leakage All Solutions",
  legalName: "Seepage Leakage All Solutions Private Limited",
  foundedYear: 2026,
  tagline: "Plumbing, Waterproofing & Non-Invasive Leak Detection across India.",
  phoneDisplay: "+91 90357 24881",
  phoneHref: "tel:+919035724881",
  whatsappNumber: "919035724881",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@seepageleakageallsolutions.com",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://seepageleakageallsolutions.com",
  coverageMode: (process.env.NEXT_PUBLIC_COVERAGE_MODE === "zones"
    ? "zones"
    : "pan-india") as "pan-india" | "zones",
  serviceRadiusKm: Number(process.env.NEXT_PUBLIC_SERVICE_RADIUS_KM || 50),
  country: "India",
  logoIconPath: "/brand/dummy-logo.svg",
  logoStackedPath: "/brand/dummy-logo.svg",
} as const;

export function getCopyrightText(): string {
  const currentYear = new Date().getFullYear();
  return `© ${currentYear} ${COMPANY.legalName}. All Rights Reserved.`;
}
