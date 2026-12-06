import { NextResponse } from "next/server";
import { COMPANY } from "@/lib/company";

export const dynamic = "force-static";

export function GET() {
  const base = COMPANY.siteUrl.replace(/\/$/, "");
  const content = `# ${COMPANY.brandName} (${COMPANY.legalName})

> ${COMPANY.brandName} is an Indian engineering-led plumbing, waterproofing, and non-invasive water leak detection platform operated by ${COMPANY.legalName} (founded ${COMPANY.foundedYear}). We diagnose hidden seepage, pipeline leaks, dampness, and structural moisture without breaking tiles or walls, using thermal imaging, acoustic sensors, moisture mapping, and borescope inspection.

## Core Services
- Non-Invasive Water Leak Detection (Acoustic, Thermal & Moisture Mapping)
- Bathroom, Terrace, Roof & Basement Waterproofing (PU, Epoxy & Nano-Injection)
- Pipeline Diagnostics, Drain Endoscopy & Complete Pipe Replacement
- Structural Dampness & Seepage Root-Cause Audits with 5–15 Year Written Warranties

## Service Coverage Across India
- Coverage Model: Dynamic Pan-India Dispatch with configurable hub radius (currently ${COMPANY.serviceRadiusKm}km per active hub; mode: ${COMPANY.coverageMode}).
- Customers anywhere in India can check 6-digit Indian pincode availability or schedule an inspection online.

## Contact & Booking
- Brand Name: ${COMPANY.brandName}
- Legal Entity: ${COMPANY.legalName}
- Phone & WhatsApp: ${COMPANY.phoneDisplay}
- Email: ${COMPANY.email}
- Website: ${base}

## Key Pages
- [Home](${base}/): Overview of non-invasive leak detection, inspection workflow, and pincode coverage checker.
- [Services Catalog](${base}/services): Complete list of waterproofing, leak detection, and plumbing solutions and diagnostic equipment.
- [Explore Services & Cost Estimator](${base}/services/explore): Interactive seepage repair estimate calculator and service marketplace.
- [Book Inspection](${base}/book): Schedule an engineer site visit across India.
- [Projects & FAQs](${base}/projects): Before/after transformations, customer testimonials, and answers to common questions.
- [About Us](${base}/about): Company mission, engineering methodology, and founder story (${COMPANY.foundedYear}).
- [Blog / Engineering Insights](${base}/blog): Technical guides on hidden water leakage, thermal imaging, and waterproofing materials.
- [Safety Standards](${base}/safety-standards): Quality checklists, technician certification, and site safety protocols.
- [Contact](${base}/contact): Direct phone, WhatsApp, email, and live coverage zones.
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
