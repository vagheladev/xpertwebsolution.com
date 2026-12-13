import { NextRequest, NextResponse } from "next/server";
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateServiceSchema,
  generateSoftwareApplicationSchema,
  generateArticleSchema,
} from "@/lib/seo-schema";
import { PRODUCT_ITEMS } from "@/data/products";
import { INSIGHTS } from "@/data/insights";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const org = generateOrganizationSchema();
    const website = generateWebSiteSchema();
    const sampleService = generateServiceSchema({
      name: "Autonomous Agentic AI Development",
      description: "Custom multi-agent workflows with tool calling, vector memory, and human escalation.",
      url: "/services/agentic-ai",
    });
    const sampleProduct = generateSoftwareApplicationSchema({
      name: PRODUCT_ITEMS[0].title,
      description: PRODUCT_ITEMS[0].shortDesc,
      url: `/products/${PRODUCT_ITEMS[0].id}`,
      category: "EducationalEnterpriseSoftware",
    });
    const sampleArticle = generateArticleSchema({
      title: INSIGHTS[0].title,
      summary: INSIGHTS[0].summary,
      url: `/insights#${INSIGHTS[0].slug}`,
      author: INSIGHTS[0].author,
    });

    return NextResponse.json({
      success: true,
      schemas: {
        organization: org,
        website,
        sampleService,
        sampleProduct,
        sampleArticle,
      },
      availableTypes: [
        "Organization",
        "WebSite",
        "WebPage",
        "BreadcrumbList",
        "Service",
        "SoftwareApplication",
        "Article",
      ],
    });
  } catch (error: any) {
    console.error("[API SEO Schema] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load schema templates" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const schema = body.schema;

    if (!schema || typeof schema !== "object") {
      return NextResponse.json(
        { success: false, valid: false, error: "Schema must be a valid JSON object" },
        { status: 400 }
      );
    }

    const issues: string[] = [];
    const warnings: string[] = [];

    // Validation rules according to Schema.org and Google Search guidelines
    if (!schema["@context"] || !schema["@context"].includes("schema.org")) {
      issues.push("Missing or invalid '@context'. Must be 'https://schema.org'.");
    }

    if (!schema["@type"]) {
      issues.push("Missing mandatory property '@type'.");
    }

    // Google guideline compliance: Check for artificial review or aggregateRating abuse
    if (schema.aggregateRating || schema.review) {
      warnings.push(
        "Google guidelines advise extreme caution with self-serving aggregate reviews. Ensure reviews are authentic and verifiable."
      );
    }

    if (schema["@type"] === "SoftwareApplication" && !schema.operatingSystem) {
      warnings.push("SoftwareApplication schema recommends defining 'operatingSystem' (e.g. 'Web-based / Cloud SaaS').");
    }

    if (schema["@type"] === "Service" && !schema.provider) {
      warnings.push("Service schema recommends referencing a valid 'provider' Organization.");
    }

    const isValid = issues.length === 0;

    return NextResponse.json({
      success: true,
      valid: isValid,
      issues,
      warnings,
      parsedType: schema["@type"] || "Unknown",
    });
  } catch (error: any) {
    console.error("[API SEO Schema] POST Validation Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Validation failed" },
      { status: 500 }
    );
  }
}
