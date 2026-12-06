import type { Metadata } from "next";
import { buildMetadata } from "@repo/seo";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = buildMetadata(COMPANY.siteUrl, {
  title: `Privacy Policy | ${COMPANY.brandName}`,
  description: `Privacy Policy for ${COMPANY.legalName} — how we collect, protect, and process personal data, analytics, and payment details.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  const officeLocation = COMPANY.address
    ? `${COMPANY.legalName}, ${COMPANY.address}`
    : `${COMPANY.legalName}, India`;

  return (
    <LegalDocument
      title="Privacy Policy"
      updated="December 7, 2026"
      intro={`${COMPANY.legalName} ("${COMPANY.brandName}", "we", "us", "our") provides waterproofing, plumbing, leak detection, and structural repair services across India. This Privacy Policy explains what personal information we collect when you use our website and booking platform, why we collect it, and the choices you have. By creating an account or booking a service with us, you agree to the practices described here.`}
      sections={[
        {
          heading: "Information We Collect",
          body: "When you create an account, we collect your name, email address, phone number, and an optional profile photo, along with your account role (for example, customer or staff). To deliver services, we collect details about your properties — a label you choose, the address, city, property type, and map coordinates so our technicians can locate the site. When you book a visit, we collect the service type, your contact phone, preferred date and time, a description of the problem, and any photos or files of the affected area you choose to upload. We also keep records of your invoices, maintenance history, support tickets, payment method details (card brand, last four digits, and expiry only), and any testimonials you submit.",
        },
        {
          heading: "How We Use Your Information",
          body: "We use your information to schedule and carry out inspections and repair work, dispatch technicians to the correct address, and keep you updated on the status of your booking. Your contact details are used to send transactional emails such as booking confirmations and status updates, and to reach you by phone or WhatsApp if a visit needs coordination. Uploaded site photos help our engineers assess the problem before arriving. We also use your service history to honour warranties, manage maintenance schedules, and respond to support requests.",
        },
        {
          heading: "Legal Basis and Purpose for Processing",
          body: "We process your information because it is necessary to perform the service contract you enter into when you book with us — we cannot inspect, repair, or invoice without it. Some processing is based on our legitimate interest in running our business safely and efficiently, such as keeping records of completed work and warranty periods. Where the law requires your consent — for example, publishing a testimonial with your name — we will ask for it first. We handle personal data in line with applicable Indian law, including the Digital Personal Data Protection Act, 2023.",
        },
        {
          heading: "Third-Party Service Providers and Data Sharing",
          body: "We use trusted providers to run our platform. Supabase hosts our database and handles secure account sign-in. Online payments are processed by Razorpay: your full card or UPI details never touch our servers — Razorpay gives us a secure reference token, and we keep only non-sensitive payment metadata so you can recognise your saved method. Transactional emails are delivered through our configured email service. We share with these providers only what they need to do their job, and we do not sell your personal data to anyone.",
        },
        {
          heading: "Data Retention",
          body: "We keep your account and property information for as long as your account is active. Booking records, invoices, and maintenance history are retained for the duration of any applicable warranty on the work (up to 15 years) and as long as required by Indian tax and accounting law. Uploaded site photos are kept with the related booking record. If you delete your account, we remove or anonymise your personal data except where we must keep it for legal, tax, or warranty purposes.",
        },
        {
          heading: "Data Security",
          body: "We take reasonable technical and organisational measures to protect your information, including encrypted connections (HTTPS) across the site, authenticated access to your account, and role-based access so staff only see what they need. Card details are tokenized by our payment processor rather than stored by us, which significantly reduces payment risk. No system is completely immune to threats, but if we become aware of a breach affecting your data we will notify you and the relevant authorities as required by law.",
        },
        {
          heading: "Your Rights and Choices",
          body: `You can view and update your name, phone number, profile photo, properties, and saved payment methods at any time from your account. You may request a copy of the personal data we hold about you, ask us to correct inaccurate information, or request deletion of your account and data by contacting us at ${COMPANY.email}. We will respond within a reasonable time and explain if any data must be retained for legal or warranty reasons. You cannot opt out of essential transactional emails (like booking confirmations) while you have active bookings, as these are part of delivering the service.`,
        },
        {
          heading: "Cookies and Tracking",
          body: "We use essential session cookies to keep you signed in securely — without them, the booking platform cannot work. Where enabled, we also use analytics and advertising measurement tags (such as Google Analytics, Google Tag Manager, or Meta Pixel) to measure site performance and campaign attribution. You can manage or block cookies in your browser settings, though blocking essential session cookies will prevent you from signing in.",
        },
        {
          heading: "Children's Privacy",
          body: "Our services are intended for property owners and tenants who are 18 years or older. We do not knowingly collect personal information from children. If you believe a child has created an account or provided us information, please contact us and we will delete it promptly.",
        },
        {
          heading: "International Data Transfers",
          body: "We operate across India, and most of our operations happen domestically. However, some of our infrastructure providers — including Supabase and cloud hosting — may store or process data on servers located outside India. Where data is transferred abroad, it remains protected by our providers' security commitments and applicable data protection law.",
        },
        {
          heading: "Changes to This Policy",
          body: "We may update this Privacy Policy from time to time as our services or the law change. When we make material changes, we will update the effective date at the top of this page and, where appropriate, notify you by email or a notice on the site. Continuing to use our services after an update means you accept the revised policy.",
        },
        {
          heading: "Contact Us",
          body: `If you have any questions about this Privacy Policy or how we handle your data, please reach out. Email us at ${COMPANY.email}, call or WhatsApp ${COMPANY.phoneDisplay}, or write to ${officeLocation}. We aim to respond to all privacy enquiries promptly.`,
        },
      ]}
    />
  );
}
