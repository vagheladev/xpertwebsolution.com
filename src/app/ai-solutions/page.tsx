import React from "react";
import type { Metadata } from "next";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { AiSolutionsClient } from "./AiSolutionsClient";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "ai_solutions",
    locale: "en",
    path: "/ai-solutions",
    fallbackTitle: "AI & Agentic AI Solutions — Autonomous Swarms, Enterprise RAG & Automation",
    fallbackDescription:
      "Explore enterprise Agentic AI development, multi-agent systems, zero-hallucination RAG pipelines, intelligent document processing, and custom LLM engineering by XPERT WEB SOLUTION.",
    keywords: ["Agentic AI", "Multi-Agent Swarms", "Enterprise RAG", "Intelligent Document Processing"],
  });
}

export default function AiSolutionsPage() {
  return <AiSolutionsClient />;
}
