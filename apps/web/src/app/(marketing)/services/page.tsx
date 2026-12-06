import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildServiceCatalogJsonLd,
} from "@repo/seo";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { AdvancedEquipment } from "@/components/services/AdvancedEquipment";
import { CtaBanner } from "@/components/services/CtaBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Waterproofing & Leak Detection Services | ${COMPANY.brandName}`,
  description:
    "Explore precision plumbing, non-destructive leak detection, terrace & bathroom waterproofing, and structural moisture diagnostics across India.",
  path: "/services",
  keywords: [
    "waterproofing services",
    "hidden pipe leak detection",
    "seepage treatment",
    "terrace waterproofing India",
    "non-destructive plumbing diagnostics",
  ],
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd(COMPANY.siteUrl, [
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
          buildServiceCatalogJsonLd(COMPANY.siteUrl, COMPANY.brandName, [
            {
              name: "Thermal & Acoustic Leak Detection",
              description: "Non-destructive concealed pipeline and wall leak scanning.",
            },
            {
              name: "Terrace & Roof Waterproofing",
              description: "UV-resistant polyurethane and elastomeric waterproofing coatings.",
            },
            {
              name: "Bathroom & Wet Area Grouting",
              description: "Tile-safe epoxy and nano-injection waterproofing without demolition.",
            },
          ]),
        ]}
      />
      <section className="py-section-mobile md:py-section-desktop">
        <div className="container-max">
          <div className="mb-8 max-w-3xl">
            <h1 className="mb-6 font-display text-display-sm text-primary md:text-display-lg">
              Precision Solutions for Every Structural Challenge.
            </h1>
            <p className="mb-12 font-sans text-body-lg text-on-surface-variant">
              Discover our comprehensive directory of engineering and
              diagnostic services. From invisible leaks to complex moisture
              ingress, our advanced technology finds the root cause.
            </p>
          </div>
          <ServiceGrid />
        </div>
      </section>

      <AdvancedEquipment />

      <CtaBanner
        title="Don't guess. Know."
        description="Schedule a diagnostic survey today and receive a comprehensive engineering report with actionable solutions."
        primaryLabel="Book a Survey"
        primaryHref="/book"
        secondaryLabel="Request a Quote"
        secondaryHref="/book"
      />
    </>
  );
}
