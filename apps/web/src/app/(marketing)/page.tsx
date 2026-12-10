import type { Metadata } from "next";
import {
  buildMetadata,
  buildServiceCatalogJsonLd,
  buildWebSiteJsonLd,
} from "@repo/seo";
import { Hero } from "@/components/home/Hero";
import { TrustIndicators } from "@/components/home/TrustIndicators";
import { CoreSolutions } from "@/components/home/CoreSolutions";
import { InspectionProcess } from "@/components/home/InspectionProcess";
import { EmergencyBanner } from "@/components/home/EmergencyBanner";
import { VisibleResults } from "@/components/home/VisibleResults";
import { ServiceAreaCheck } from "@/components/ServiceAreaCheck";
import { JsonLd } from "@/components/seo/JsonLd";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `${COMPANY.brandName} | Non-Invasive Water Leak Detection & Waterproofing India`,
  description:
    "Hidden water leakage? Seepage Leakage All Solutions finds and seals leaks across India without breaking tiles or walls using thermal imaging, acoustic sensors, and moisture mapping.",
  path: "/",
  keywords: [
    "water leak detection India",
    "seepage repair without breaking tiles",
    "thermal imaging leak detection",
    "waterproofing services India",
    "bathroom leakage repair",
    "terrace waterproofing",
    "Seepage Leakage All Solutions",
  ],
});

const CORE_SERVICES_LD = [
  {
    name: "Non-Invasive Acoustic & Thermal Leak Detection",
    description:
      "Pinpoint concealed plumbing, wall, and slab leaks without breaking tiles using thermal cameras and acoustic sensors.",
  },
  {
    name: "Bathroom & Terrace Waterproofing",
    description:
      "Polyurethane, epoxy, and nano-injection waterproofing systems backed by 5–15 year written warranties.",
  },
  {
    name: "Structural Dampness & Moisture Mapping",
    description:
      "Root-cause structural dampness audits, basement sealing, and pipeline diagnostics across India.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          buildWebSiteJsonLd(
            COMPANY.siteUrl,
            COMPANY.brandName,
            COMPANY.tagline,
          ),
          buildServiceCatalogJsonLd(
            COMPANY.siteUrl,
            COMPANY.brandName,
            CORE_SERVICES_LD,
          ),
        ]}
      />
      <Hero />
      <div className="container-max py-8">
        <ServiceAreaCheck className="mx-auto max-w-2xl" />
      </div>
      <TrustIndicators />
      <CoreSolutions />
      <InspectionProcess />
      <EmergencyBanner />
      <VisibleResults />
    </>
  );
}
