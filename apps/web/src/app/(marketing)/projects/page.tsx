import type { Metadata } from "next";
import { buildFaqJsonLd, buildMetadata } from "@repo/seo";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { Testimonials } from "@/components/projects/Testimonials";
import { FaqAndInsights } from "@/components/projects/FaqAndInsights";
import { JsonLd } from "@/components/seo/JsonLd";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Projects, Case Studies & FAQs | ${COMPANY.brandName}`,
  description:
    "See before-and-after waterproofing and leak repair results, verified customer reviews, and answers to common seepage diagnostic questions.",
  path: "/projects",
});

const PAGE_FAQS = [
  {
    question: "Do you break walls?",
    answer:
      'No. Our "No-Breakage" philosophy utilizes nano-injection and advanced surface treatments to fix leakage without disturbing your existing structural integrity or aesthetics.',
  },
  {
    question: "Is there a warranty?",
    answer:
      "Yes. Every solution we provide comes with a written warranty ranging from 5 to 15 years, depending on the material and application technique chosen for your project.",
  },
  {
    question: "How soon can you start?",
    answer:
      "We typically conduct a site inspection within 24 hours. Depending on the scale of the solution, physical work can begin within 2-3 business days.",
  },
];

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={buildFaqJsonLd(PAGE_FAQS)} />
      <header className="container-max pt-section-mobile mb-10 text-center md:mb-16 md:pt-section-desktop">
        <h1 className="mb-4 font-display text-display-sm text-primary md:text-display-lg">
          Engineering Mastery.
        </h1>
        <p className="mx-auto max-w-2xl font-sans text-body-lg text-on-surface-variant">
          Witness the transformation from structural decay to long-term
          engineering excellence. Our gallery showcases real-world solutions
          for complex leakage issues.
        </p>
      </header>

      <ProjectGallery />
      <Testimonials />
      <FaqAndInsights />
    </>
  );
}
