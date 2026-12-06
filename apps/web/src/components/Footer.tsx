import Image from "next/image";
import Link from "next/link";
import { COMPANY, getCopyrightText } from "@/lib/company";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/safety-standards", label: "Safety Standards" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

function FooterLinkList({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="mb-3 font-sans text-label-md uppercase text-primary md:mb-6">
        {title}
      </h4>
      <ul className="space-y-1 md:space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="-mx-2 inline-block rounded px-2 py-2 text-on-surface-variant underline decoration-transparent transition-colors hover:text-secondary hover:decoration-secondary md:mx-0 md:px-0 md:py-0"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="w-full bg-surface-container-highest pt-12 pb-32 md:pt-16 lg:pb-16">
      <div className="container-max flex flex-col">
        {/* Link groups sit side by side on mobile — stacked they made the footer
            taller than the viewport for five links. */}
        <div className="mb-10 grid grid-cols-2 gap-x-6 gap-y-10 md:mb-16 md:grid-cols-4 md:gap-12">
          <div className="col-span-2">
            <div className="mb-4 flex items-center gap-3 md:mb-6">
              <Image
                src={COMPANY.logoIconPath}
                alt={`${COMPANY.brandName} logo`}
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-xl object-cover"
              />
              <div>
                <h2 className="font-display text-headline-md text-primary">
                  {COMPANY.brandName}
                </h2>
                <p className="font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {COMPANY.legalName}
                </p>
              </div>
            </div>
            <p className="mb-4 max-w-sm font-sans text-body-md text-on-surface-variant">
              Precision plumbing, waterproofing, and non-destructive leak
              diagnostics across India. Founded in {COMPANY.foundedYear} with a
              root-cause engineering approach.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-body-sm text-on-surface-variant">
              <a
                href={COMPANY.phoneHref}
                className="font-semibold text-primary hover:text-secondary transition-colors"
              >
                {COMPANY.phoneDisplay}
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary hover:underline"
              >
                WhatsApp Support
              </a>
            </div>
          </div>
          <FooterLinkList title="Company" links={COMPANY_LINKS} />
          <FooterLinkList title="Legal" links={LEGAL_LINKS} />
        </div>
        <div className="flex flex-col gap-2 border-t border-outline-variant pt-6 text-center md:flex-row md:items-center md:justify-between md:pt-8 md:text-left">
          <p className="font-sans text-body-md text-on-surface-variant">
            {getCopyrightText()}
          </p>
          <p className="font-sans text-body-sm text-on-surface-variant">
            {COMPANY.address || "Pan-India Dispatch · Registered Office Updates Coming Soon"}
          </p>
        </div>
      </div>
    </footer>
  );
}
