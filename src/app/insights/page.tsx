import React from "react";
import type { Metadata } from "next";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { InsightsClient } from "./InsightsClient";
import { generateBreadcrumbSchema, JsonLd } from "@/lib/seo-schema";
import { getArticles } from "@/lib/insights-db";

export const revalidate = 300; // ISR cache revalidation every 5 minutes

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "insights",
    locale: "en",
    path: "/insights",
    fallbackTitle: "Technology Insights & AI Engineering Research | XPERT WEB SOLUTION",
    fallbackDescription:
      "In-depth technical research, engineering architecture blueprints, and insights on Agentic AI, Enterprise RAG, and Next.js platforms by XPERT WEB SOLUTION.",
    keywords: ["AI Engineering Research", "Agentic AI Swarms", "Enterprise RAG Architecture"],
  });
}

export default async function InsightsPage() {
  let dbArticles: any[] = [];
  try {
    const res = await getArticles({ status: "published", limit: 50 });
    dbArticles = res.articles || [];
  } catch (err) {
    console.error("Failed to load db articles for /insights:", err);
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Technology Insights", url: "/insights" },
  ]);

  return (
    <>
      <JsonLd data={[breadcrumbSchema]} />
      <InsightsClient initialArticles={dbArticles} />
    </>
  );
}
