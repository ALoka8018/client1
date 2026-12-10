import type { Metadata } from "next";
import { buildMetadata } from "@repo/seo";
import { TechnicianApplicationForm } from "@/components/careers/TechnicianApplicationForm";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Become a Certified Technician | ${COMPANY.brandName}`,
  description: `Apply to join the ${COMPANY.brandName} field engineering and waterproofing specialist network across India.`,
  path: "/become-a-technician",
});

export default function BecomeATechnicianPage() {
  return (
    <div className="container-max py-section-mobile md:py-section-desktop">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="mb-3 font-display text-headline-lg-mobile text-primary sm:mb-4 md:text-headline-lg">
            Become a Technician
          </h1>
          <p className="font-sans text-body-md text-on-surface-variant">
            Expert in structural repair, waterproofing, or plumbing? Join the Seepage Leakage All Solutions field team.
          </p>
        </div>

        <div className="rounded-3xl border border-white/40 bg-surface-container-lowest p-5 shadow-xl shadow-primary/5 sm:p-8 md:rounded-[32px] md:p-12">
          <TechnicianApplicationForm />
        </div>
      </div>
    </div>
  );
}
