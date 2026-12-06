import type { Metadata } from "next";
import { buildMetadata } from "@repo/seo";
import { ExploreHero } from "@/components/services/ExploreHero";
import { EstimateCalculator } from "@/components/services/EstimateCalculator";
import { Marketplace } from "@/components/services/Marketplace";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Seepage Repair Cost Estimator & Services | ${COMPANY.brandName}`,
  description:
    "Calculate an instant waterproofing or leak-detection price estimate in INR and compare diagnostic solutions before booking.",
  path: "/services/explore",
  keywords: [
    "waterproofing cost calculator India",
    "leak detection price",
    "seepage repair estimate",
  ],
});

export default function ExploreServicesPage() {
  return (
    <div className="container-max py-section-mobile md:py-section-desktop">
      <ExploreHero />
      <EstimateCalculator />
      <Marketplace />
    </div>
  );
}
