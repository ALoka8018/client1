import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@repo/seo";
import { buttonClasses } from "@repo/ui/Button";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Careers | ${COMPANY.brandName}`,
  description: `Join ${COMPANY.legalName} — open roles for structural engineers, leak-detection field technicians, and waterproofing specialists across India.`,
  path: "/careers",
});

const ROLES = [
  {
    title: "Senior Structural Engineer",
    location: "Pan-India · Active Metro Hubs",
    type: "Full-time",
    description:
      "Lead structural integrity audits and sign off on engineering reports for commercial and industrial clients.",
  },
  {
    title: "Field Diagnostic Technician",
    location: "Pan-India · Regional Dispatch",
    type: "Full-time",
    description:
      "Operate thermal imaging and acoustic leak-detection equipment on residential and commercial sites.",
  },
  {
    title: "Waterproofing Applicator",
    location: "Pan-India · Field Operations",
    type: "Contract",
    description:
      "Apply polyurethane and epoxy membrane systems to rooftops and terraces under senior supervision.",
  },
];

export default function CareersPage() {
  return (
    <>
      <section className="pt-section-mobile md:pt-section-desktop">
        <div className="container-max text-center">
          <h1 className="mx-auto mb-6 max-w-2xl font-display text-display-sm text-primary md:text-display-lg">
            Build Your Career in Structural Engineering.
          </h1>
          <p className="mx-auto max-w-2xl font-sans text-body-lg text-on-surface-variant">
            Join a team that treats every leak as an engineering problem,
            not a patch job. We invest in certification, equipment, and
            career growth for field and office staff alike.
          </p>
        </div>
      </section>

      <section className="py-section-mobile md:py-section-desktop">
        <div className="container-max max-w-3xl space-y-6">
          {ROLES.map((role) => (
            <div
              key={role.title}
              className="flex flex-col gap-4 rounded-2xl bg-surface-container-lowest p-6 shadow-level-1 sm:p-8 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <h3 className="mb-1 font-display text-headline-md text-primary-container">
                  {role.title}
                </h3>
                <p className="mb-3 font-sans text-label-md text-on-surface-variant">
                  {role.location} • {role.type}
                </p>
                <p className="max-w-lg font-sans text-body-md text-on-surface-variant">
                  {role.description}
                </p>
              </div>
              <Link
                href="/contact"
                className={buttonClasses({ variant: "outline", pill: true, className: "w-full md:w-auto" })}
              >
                Apply Now
              </Link>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
