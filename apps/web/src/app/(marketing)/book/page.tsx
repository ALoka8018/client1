import type { Metadata } from "next";
import { buildMetadata } from "@repo/seo";
import { BookingHero } from "@/components/book/BookingHero";
import { BookingForm } from "@/components/book/BookingForm";
import { ContactDetails } from "@/components/book/ContactDetails";
import { ServiceZoneMap } from "@/components/book/ServiceZoneMap";
import { ServiceAreaCheck } from "@/components/ServiceAreaCheck";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Book a Leak Inspection | ${COMPANY.brandName}`,
  description:
    "Check pincode availability and schedule a non-invasive seepage, waterproofing, or plumbing diagnostic inspection across India.",
  path: "/book",
  keywords: [
    "book leak detection",
    "seepage inspection booking",
    "waterproofing engineer visit",
  ],
});

export default function BookPage() {
  return (
    <>
      <BookingHero />
      <div className="container-max mb-12">
        <ServiceAreaCheck className="mx-auto max-w-2xl" />
      </div>
      <div className="container-max mb-section-mobile grid grid-cols-1 gap-12 md:mb-section-desktop lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BookingForm />
        </div>
        <div className="space-y-12 lg:col-span-5">
          <ContactDetails />
          <ServiceZoneMap />
        </div>
      </div>
    </>
  );
}
