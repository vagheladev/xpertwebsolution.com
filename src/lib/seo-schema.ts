import React from "react";
import { SITE_CONFIG } from "@/config/site";

// =========================================================================
// STRUCTURED DATA / SCHEMA (JSON-LD) GENERATOR (PHASE 3 MODULE 1)
// Conforming to Schema.org standards.
// Strict rule: No fake reviews or ratings are ever generated.
// =========================================================================

export const BASE_URL = SITE_CONFIG.url;
export const COMPANY_NAME = SITE_CONFIG.legalName;
export const COMPANY_EMAIL = SITE_CONFIG.email;
export const COMPANY_PHONE = SITE_CONFIG.phone;

/**
 * Organization Schema (Sitewide corporate identity)
 */
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: COMPANY_NAME,
    url: BASE_URL,
    logo: `${BASE_URL}/logo.png`,
    image: `${BASE_URL}/og-image.png`,
    description:
      "Enterprise AI development, Agentic AI, custom software engineering, and cloud automation solutions provider.",
    email: COMPANY_EMAIL,
    telephone: COMPANY_PHONE,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.streetAddress,
      addressLocality: SITE_CONFIG.addressLocality,
      addressRegion: SITE_CONFIG.addressRegion,
      postalCode: SITE_CONFIG.postalCode,
      addressCountry: SITE_CONFIG.addressCountry,
    },
    sameAs: [
      SITE_CONFIG.socials.linkedin,
      SITE_CONFIG.socials.github,
      SITE_CONFIG.socials.youtube,
      SITE_CONFIG.socials.twitter,
      SITE_CONFIG.socials.facebook,
      SITE_CONFIG.socials.instagram,
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: COMPANY_PHONE,
        contactType: "customer service",
        availableLanguage: ["en", "hi", "gu"],
      },
      {
        "@type": "ContactPoint",
        email: COMPANY_EMAIL,
        contactType: "technical support",
        availableLanguage: ["en", "hi", "gu"],
      },
    ],
    knowsAbout: [
      "Artificial Intelligence",
      "Agentic AI",
      "Enterprise ERP Software",
      "Cloud SaaS Engineering",
      "Custom Software Development",
      "Business Automation",
    ],
  };
}

export function generateLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${BASE_URL}/#localbusiness`,
    name: SITE_CONFIG.name,
    url: BASE_URL,
    image: `${BASE_URL}/og-image.png`,
    logo: `${BASE_URL}/logo.png`,
    telephone: COMPANY_PHONE,
    email: COMPANY_EMAIL,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.streetAddress,
      addressLocality: SITE_CONFIG.addressLocality,
      addressRegion: SITE_CONFIG.addressRegion,
      postalCode: SITE_CONFIG.postalCode,
      addressCountry: SITE_CONFIG.addressCountry,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "19:00",
      },
    ],
    sameAs: [
      SITE_CONFIG.socials.linkedin,
      SITE_CONFIG.socials.github,
      SITE_CONFIG.socials.youtube,
    ],
  };
}

/**
 * WebSite Schema (Sitewide search and identity)
 */
export function generateWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    name: COMPANY_NAME,
    url: BASE_URL,
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    inLanguage: ["en", "hi", "gu"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/products?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * BreadcrumbList Schema
 */
export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

/**
 * Service Schema (For services and landing pages)
 */
export function generateServiceSchema(service: {
  name: string;
  description: string;
  url: string;
  serviceType?: string;
}) {
  const fullUrl = service.url.startsWith("http") ? service.url : `${BASE_URL}${service.url}`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: fullUrl,
    serviceType: service.serviceType || service.name,
    provider: {
      "@id": `${BASE_URL}/#organization`,
    },
    areaServed: {
      "@type": "Country",
      name: "Global",
    },
  };
}

/**
 * SoftwareApplication Schema (For Products / ERP SaaS)
 * Never includes fabricated review/rating data.
 */
export function generateSoftwareApplicationSchema(product: {
  name: string;
  description: string;
  url: string;
  category?: string;
  operatingSystem?: string;
}) {
  const fullUrl = product.url.startsWith("http") ? product.url : `${BASE_URL}${product.url}`;
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    description: product.description,
    url: fullUrl,
    applicationCategory: product.category || "BusinessApplication",
    operatingSystem: product.operatingSystem || "Web-based / Cloud SaaS",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      description: "Custom enterprise licensing and modular implementation pricing.",
    },
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
  };
}

/**
 * Article Schema (For Tech Insights / Blog Posts)
 */
export function generateArticleSchema(article: {
  title: string;
  summary: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
  author?: string;
}) {
  const fullUrl = article.url.startsWith("http") ? article.url : `${BASE_URL}${article.url}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    url: fullUrl,
    image: article.image
      ? article.image.startsWith("http")
        ? article.image
        : `${BASE_URL}${article.image}`
      : `${BASE_URL}/og-image.png`,
    datePublished: article.datePublished || "2024-11-01",
    dateModified: article.dateModified || "2026-11-26",
    author: {
      "@type": "Person",
      name: article.author || "XPERT WEB SOLUTION Editorial Team",
    },
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": fullUrl,
    },
  };
}

/**
 * WebPage Schema (Generic WebPage with Breadcrumbs)
 */
export function generateWebPageSchema(page: {
  name: string;
  description: string;
  url: string;
  breadcrumbs?: { name: string; url: string }[];
}) {
  const fullUrl = page.url.startsWith("http") ? page.url : `${BASE_URL}${page.url}`;
  const baseSchema: any = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.name,
    description: page.description,
    url: fullUrl,
    isPartOf: {
      "@id": `${BASE_URL}/#website`,
    },
  };

  if (page.breadcrumbs && page.breadcrumbs.length > 0) {
    baseSchema.breadcrumb = generateBreadcrumbSchema(page.breadcrumbs);
  }

  return baseSchema;
}

/**
 * React Component for injecting JSON-LD into server components or layouts
 */
export function JsonLd({ data }: { data: Record<string, any> | Array<Record<string, any>> }) {
  if (!data) return null;
  return React.createElement("script", {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data) },
  });
}
