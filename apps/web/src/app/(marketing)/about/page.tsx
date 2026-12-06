import type { Metadata } from "next";
import { buildMetadata } from "@repo/seo";
import { OurStory } from "@/components/about/OurStory";
import { ValuesGrid } from "@/components/about/ValuesGrid";
import { TrustIndicators } from "@/components/home/TrustIndicators";
import { CtaBanner } from "@/components/services/CtaBanner";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `About Us | ${COMPANY.brandName}`,
  description: `Learn about ${COMPANY.legalName} — founded in ${COMPANY.foundedYear} to deliver non-invasive water leak detection and waterproofing engineering across India.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <section className="pt-section-mobile md:pt-section-desktop">
        <div className="container-max text-center">
          <span className="mb-6 inline-block rounded-full bg-primary/10 px-4 py-1 font-sans text-label-md uppercase tracking-widest text-primary">
            About {COMPANY.brandName}
          </span>
          <h1 className="mx-auto mb-6 max-w-3xl font-display text-display-sm text-primary md:text-display-lg">
            Engineering Trust Across India Since {COMPANY.foundedYear}.
          </h1>
          <p className="mx-auto max-w-2xl font-sans text-body-lg text-on-surface-variant">
            We&apos;re a team of civil engineers and diagnostic specialists
            at {COMPANY.legalName} who believe every leak, crack, and
            structural issue has a root cause worth finding — and a permanent,
            non-destructive fix worth engineering.
          </p>
        </div>
      </section>

      <OurStory />
      <ValuesGrid />
      <TrustIndicators />

      <CtaBanner
        title="Ready to work with engineers, not patch-jobs?"
        description={`Schedule a diagnostic survey with ${COMPANY.brandName} for accurate, non-invasive leak detection and lasting repair.`}
        primaryLabel="Book a Survey"
        primaryHref="/book"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </>
  );
}
