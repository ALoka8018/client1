import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, Sonsie_One, Archivo } from "next/font/google";
import { buildLocalBusinessJsonLd, buildMetadata } from "@repo/seo";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import { JsonLd } from "@/components/seo/JsonLd";
import { COMPANY } from "@/lib/company";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sonsieOne = Sonsie_One({
  variable: "--font-sonsie-one",
  subsets: ["latin"],
  weight: ["400"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const baseMetadata = buildMetadata(COMPANY.siteUrl, {
  title: `${COMPANY.brandName} | Waterproofing & Leak Detection India`,
  description: COMPANY.tagline,
  path: "/",
});

export const metadata: Metadata = {
  ...baseMetadata,
  title: {
    default: `${COMPANY.brandName} | Waterproofing & Leak Detection India`,
    template: `%s`,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = buildLocalBusinessJsonLd({
    siteUrl: COMPANY.siteUrl,
    name: COMPANY.brandName,
    legalName: COMPANY.legalName,
    description: COMPANY.tagline,
    telephone: COMPANY.phoneDisplay,
    email: COMPANY.email,
    logoUrl: new URL(COMPANY.logoIconPath, COMPANY.siteUrl).toString(),
    foundingDate: String(COMPANY.foundedYear),
    address: COMPANY.address || undefined,
  });

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable} ${sonsieOne.variable} ${archivo.variable} h-full antialiased`}
    >
      <head>
        {/* Used for its @font-face only. We style icons with our own
            `.material-icon` class because this sheet's own rule is unlayered and
            would outrank every Tailwind utility. See globals.css. */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-surface text-on-surface"
        suppressHydrationWarning
      >
        <JsonLd data={organizationJsonLd} />
        <TrackingScripts />
        {children}
      </body>
    </html>
  );
}
