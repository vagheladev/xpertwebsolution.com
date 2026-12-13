import type { Metadata } from "next";
import { getSeoPageByKey } from "@/lib/seo-db";

const BASE_URL = "https://www.xpertwebsolution.com";

export interface GenerateSeoOptions {
  pageKey: string;
  locale?: string;
  path?: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
  keywords?: string[];
}

/**
 * Dynamically resolves SEO metadata from the database (seo_pages)
 * with language-specific canonicals and multilingual hreflang alternates.
 * Gracefully falls back to hardcoded defaults if DB is unreachable.
 */
export async function generateSeoMetadata(options: GenerateSeoOptions): Promise<Metadata> {
  const {
    pageKey,
    locale = "en",
    path = "/",
    fallbackTitle,
    fallbackDescription,
    fallbackImage = "/og-image.png",
    keywords = [],
  } = options;

  let title = fallbackTitle;
  let description = fallbackDescription;
  let image = fallbackImage;
  let robotsIndex = true;
  let robotsFollow = true;
  let focusKeyword = "";
  let secondaryKeywords: string[] = [];

  try {
    const record = await getSeoPageByKey(pageKey, locale);
    if (record) {
      if (record.meta_title) title = record.meta_title;
      if (record.meta_description) description = record.meta_description;
      if (record.og_image) image = record.og_image;
      robotsIndex = Boolean(record.robots_index);
      robotsFollow = Boolean(record.robots_follow);
      if (record.focus_keyword) focusKeyword = record.focus_keyword;
      if (Array.isArray(record.secondary_keywords)) secondaryKeywords = record.secondary_keywords;
    }
  } catch (error) {
    console.warn(`[SEO Metadata] Warning: Could not read dynamic SEO for ${pageKey}:${locale}, using fallback:`, error);
  }

  // Canonical calculation
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${BASE_URL}${cleanPath}`;

  // Multi-language alternates
  const languageAlternates: Record<string, string> = {
    "x-default": `${BASE_URL}${cleanPath}`,
    en: `${BASE_URL}/en${cleanPath}`,
    hi: `${BASE_URL}/hi${cleanPath}`,
    gu: `${BASE_URL}/gu${cleanPath}`,
  };

  // Locale code mapping for OpenGraph
  const ogLocaleMap: Record<string, string> = {
    en: "en_US",
    hi: "hi_IN",
    gu: "gu_IN",
  };

  const allKeywords = Array.from(
    new Set([
      focusKeyword,
      ...secondaryKeywords,
      ...keywords,
      "XPERT WEB SOLUTION",
      "AI Development",
      "Custom Software Development",
    ].filter(Boolean))
  );

  const resolvedTitle =
    title.toLowerCase().includes("xpert web") || title.length >= 45
      ? { absolute: title.slice(0, 60) }
      : title;

  return {
    title: resolvedTitle,
    description,
    keywords: allKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages: languageAlternates,
    },
    openGraph: {
      type: "website",
      locale: ogLocaleMap[locale] || "en_US",
      url: canonicalUrl,
      siteName: "XPERT WEB SOLUTION",
      title,
      description,
      images: [
        {
          url: image.startsWith("http") ? image : `${BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.startsWith("http") ? image : `${BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`],
    },
    robots: {
      index: robotsIndex,
      follow: robotsFollow,
      googleBot: {
        index: robotsIndex,
        follow: robotsFollow,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}
