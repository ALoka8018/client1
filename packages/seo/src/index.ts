export interface PageSeo {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  siteName?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function buildMetadata(siteUrl: string, seo: PageSeo) {
  const base = new URL(siteUrl);
  const url = new URL(seo.path, base).toString();
  const ogImage = seo.image
    ? new URL(seo.image, base).toString()
    : new URL("/opengraph-image", base).toString();
  const siteName = seo.siteName ?? "Seepage Leakage All Solutions";

  return {
    metadataBase: base,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: url },
    robots: seo.noIndex
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large" as const,
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type: seo.type ?? ("website" as const),
      locale: "en_IN",
      siteName,
      title: seo.title,
      description: seo.description,
      url,
      images: [{ url: ogImage, width: 1200, height: 630, alt: seo.title }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: seo.title,
      description: seo.description,
      images: [ogImage],
    },
  };
}

export interface OrganizationSchemaInput {
  siteUrl: string;
  name: string;
  legalName: string;
  description: string;
  telephone: string;
  email: string;
  logoUrl: string;
  foundingDate?: string;
  address?: string;
  sameAs?: string[];
}

export function buildLocalBusinessJsonLd(input: OrganizationSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${input.siteUrl.replace(/\/$/, "")}/#organization`,
    name: input.name,
    legalName: input.legalName,
    url: input.siteUrl,
    logo: input.logoUrl,
    image: input.logoUrl,
    description: input.description,
    telephone: input.telephone,
    email: input.email,
    foundingDate: input.foundingDate,
    priceRange: "₹₹",
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    address: input.address
      ? {
          "@type": "PostalAddress",
          streetAddress: input.address,
          addressCountry: "IN",
        }
      : {
          "@type": "PostalAddress",
          addressCountry: "IN",
        },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: input.telephone,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
    sameAs: input.sameAs && input.sameAs.length > 0 ? input.sameAs : undefined,
  };
}

export function buildWebSiteJsonLd(siteUrl: string, name: string, description: string) {
  const clean = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${clean}/#website`,
    url: clean,
    name,
    description,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${clean}/#organization`,
    },
  };
}

export interface ServiceJsonLdItem {
  name: string;
  description: string;
  url?: string;
}

export function buildServiceCatalogJsonLd(
  siteUrl: string,
  providerName: string,
  services: ServiceJsonLdItem[],
) {
  const clean = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `${providerName} Services`,
    url: `${clean}/services`,
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        url: service.url ?? `${clean}/services`,
        provider: {
          "@id": `${clean}/#organization`,
        },
        areaServed: {
          "@type": "Country",
          name: "India",
        },
      },
    })),
  };
}

export interface FaqJsonLdItem {
  question: string;
  answer: string;
}

export function buildFaqJsonLd(faqs: FaqJsonLdItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(siteUrl: string, items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, siteUrl).toString(),
    })),
  };
}
