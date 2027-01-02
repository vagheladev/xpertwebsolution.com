import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AI_SOLUTIONS_PAGES, getAiSolutionBySlug } from "@/data/ai-solutions";
import { AiSolutionDetailClient } from "@/components/ai-solutions/AiSolutionDetailClient";
import { CmsPageRenderer } from "@/components/cms/CmsPageRenderer";
import { getCmsPageBySlug } from "@/lib/cms-db";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { generateServiceSchema, generateBreadcrumbSchema, JsonLd } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return AI_SOLUTIONS_PAGES.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cmsPage = await getCmsPageBySlug("ai-solutions", slug);
  if (cmsPage) {
    if (cmsPage.status !== "published") {
      return { title: "Page Not Found | XPERT WEB SOLUTION", description: "This page is not published." };
    }
    return {
      title: cmsPage.meta_title || `${cmsPage.title} | XPERT WEB SOLUTION`,
      description: cmsPage.meta_description || cmsPage.short_description || "",
      keywords: cmsPage.seo_keywords || undefined,
      alternates: { canonical: cmsPage.canonical_url || `https://www.xpertwebsolution.com/ai-solutions/${slug}` },
      openGraph: {
        title: cmsPage.og_title || cmsPage.meta_title || cmsPage.title,
        description: cmsPage.og_description || cmsPage.meta_description || cmsPage.short_description || "",
        images: cmsPage.og_image ? [cmsPage.og_image] : undefined,
      },
    };
  }

  const pillar = getAiSolutionBySlug(slug);

  if (!pillar) {
    return {
      title: "AI Solution Not Found | XPERT WEB SOLUTION",
      description: "The requested enterprise AI solution could not be found.",
    };
  }

  return generateSeoMetadata({
    pageKey: `ai_solution_${slug.replace(/-/g, "_")}`,
    locale: "en",
    path: `/ai-solutions/${slug}`,
    fallbackTitle: `${pillar.metaTitle} | XPERT WEB SOLUTION`,
    fallbackDescription: pillar.metaDescription,
    keywords: [
      pillar.focusKeyword,
      ...pillar.secondaryKeywords,
      "XPERT WEB SOLUTION",
    ],
  });
}

export default async function AiSolutionSubPage({ params }: PageProps) {
  const { slug } = await params;
  const cmsPage = await getCmsPageBySlug("ai-solutions", slug);
  if (cmsPage) {
    if (cmsPage.status !== "published") {
      notFound();
    }
    return <CmsPageRenderer page={cmsPage} />;
  }

  const pillar = getAiSolutionBySlug(slug);

  if (!pillar) {
    notFound();
  }

  const pageUrl = `https://www.xpertwebsolution.com/ai-solutions/${slug}`;

  const serviceJsonLd = generateServiceSchema({
    name: pillar.title,
    description: pillar.metaDescription,
    serviceType: pillar.focusKeyword,
    url: pageUrl,
  });

  const breadcrumbsJsonLd = generateBreadcrumbSchema([
    { name: "Home", url: "https://www.xpertwebsolution.com" },
    { name: "AI Solutions", url: "https://www.xpertwebsolution.com/ai-solutions" },
    { name: pillar.title, url: pageUrl },
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pillar.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={breadcrumbsJsonLd} />
      <JsonLd data={faqJsonLd} />
      <AiSolutionDetailClient pillar={pillar} />
    </>
  );
}
