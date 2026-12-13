import { NextRequest, NextResponse } from "next/server";
import type { CountryComparisonEntry } from "@/types/navigation";

export const dynamic = "force-dynamic";

const COUNTRY_PROFILES = [
  {
    countryCode: "US",
    countryName: "United States",
    flag: "🇺🇸",
    compliance: "SOC 2 Type II, HIPAA & CCPA data governance",
    smo: "LinkedIn Executive Briefs & X/Twitter Tech Threads",
    cta: "Book US Architecture Call",
  },
  {
    countryCode: "UK",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    compliance: "UK GDPR privacy-by-design & FCA audit trails",
    smo: "LinkedIn B2B Case Studies & Thought Leadership",
    cta: "Request UK Scoping Review",
  },
  {
    countryCode: "CA",
    countryName: "Canada",
    flag: "🇨🇦",
    compliance: "PIPEDA protection & bilingual EN/FR UX readiness",
    smo: "LinkedIn & Product Demo Walk-throughs",
    cta: "Schedule Canada Discovery",
  },
  {
    countryCode: "AU",
    countryName: "Australia",
    flag: "🇦🇺",
    compliance: "Australian Privacy Principles (APPs) & APAC overlap",
    smo: "LinkedIn & YouTube Short Technical Demos",
    cta: "Explore AU Engineering Pod",
  },
  {
    countryCode: "IN",
    countryName: "India",
    flag: "🇮🇳",
    compliance: "DPDP Act, GST-ready ERP & IST direct HQ support",
    smo: "WhatsApp Direct, LinkedIn & Instagram Reels",
    cta: "Chat on WhatsApp Now",
  },
];

function deterministicScore(seed: string, offset: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000;
  }
  return 74 + ((hash + offset) % 25); // 74 - 98
}

function synthesizeMenuAi(input: {
  label: string;
  url: string;
  desc?: string;
  existingKeywords?: string[];
}) {
  const label = input.label.trim() || "Enterprise Solution";
  const desc = (input.desc || "").trim();
  const cleanSlug = input.url.replace(/^\/+/, "").replace(/[/-]+/g, " ").trim();
  const lowerLabel = label.toLowerCase();

  const keywords = Array.from(
    new Set(
      [
        `${label}`,
        `${label} Services`,
        `Enterprise ${label}`,
        `${label} Company`,
        ...(cleanSlug ? [`${cleanSlug} solutions`] : []),
        ...(input.existingKeywords || []),
        "Xpert Web Solution",
      ]
        .map((k) => k.trim())
        .filter(Boolean)
    )
  ).slice(0, 8);

  const seoTitle = `${label} | Enterprise ${
    lowerLabel.includes("ai") ? "AI & Agentic" : "Software & Cloud"
  } Engineering — XPERT WEB SOLUTION`.slice(0, 68);

  const seoDescription = desc
    ? `${label}: ${desc}. Engineered by XPERT WEB SOLUTION for high reliability, Core Web Vitals speed, and measurable enterprise ROI.`
    : `Discover enterprise-grade ${label} engineered by XPERT WEB SOLUTION. Built with scalable cloud architecture, strict security guardrails, and full IP ownership.`;

  const aiContent = [
    `## ${label} — Strategic Overview`,
    desc
      ? `${label} empowers organizations through ${desc.toLowerCase()}. At XPERT WEB SOLUTION, we engineer ${label.toLowerCase()} with deterministic architecture, clean TypeScript/Python pipelines, and transparent sprint delivery.`
      : `XPERT WEB SOLUTION delivers production-grade ${label} designed for fast-growing startups and global enterprises seeking measurable operational velocity and long-term maintainability.`,
    `### Key Performance & SEO Focus`,
    `- Primary Focus Keyword: **${keywords[0]}**`,
    `- Supporting Semantic Clusters: ${keywords.slice(1, 5).join(", ")}`,
    `- Conversion Path: Direct linking to \`/get-a-quote\` AI Scope Estimator & \`/contact\` specialist hotlines.`,
  ].join("\n\n");

  const suggestions = [
    `Optimize H1 & meta title for "${keywords[0]}" while keeping title length under 60 characters.`,
    `Add 3+ contextual internal links from ${label} (${input.url}) to /ai-solutions/autonomous-ai-agents, /services, and /get-a-quote.`,
    `Attach Service + BreadcrumbList + FAQPage JSON-LD schema and OpenGraph SMO cards for LinkedIn & X/Twitter sharing.`,
    `Include country-specific trust signals (SOC 2 for US, UK GDPR for UK, GST/DPDP for India) to raise regional conversion rates.`,
  ];

  const countryComparison: CountryComparisonEntry[] = COUNTRY_PROFILES.map((c, idx) => {
    const score = deterministicScore(`${label}-${c.countryCode}`, idx * 7);
    const comp: "Low" | "Medium" | "High" =
      c.countryCode === "US" ? "High" : c.countryCode === "AU" ? "Low" : "Medium";

    return {
      countryCode: c.countryCode,
      countryName: c.countryName,
      flag: c.flag,
      topKeywords: [
        `${lowerLabel} ${c.countryName.toLowerCase()}`,
        `enterprise ${lowerLabel} ${c.countryCode.toLowerCase()}`,
        `best ${lowerLabel} company ${c.countryCode.toLowerCase()}`,
      ],
      searchIntentScore: score,
      competitionLevel: comp,
      recommendedHeadline: `${label} for ${c.countryName} Enterprises`,
      recommendedCta: c.cta,
      smoChannelFocus: c.smo,
      localizationNotes: `Align messaging with ${c.compliance} and emphasize direct regional engineering support.`,
    };
  });

  return {
    seoTitle,
    seoDescription: seoDescription.slice(0, 160),
    aiContent,
    keywords,
    suggestions,
    countryComparison,
    aiUpdatedAt: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, label, url, desc, existingKeywords, items } = body;

    if (action === "bulk_generate" && Array.isArray(items)) {
      const results = items.map((item: any) => ({
        id: item.id,
        ...synthesizeMenuAi({
          label: item.label || "Menu Item",
          url: item.url || "/",
          desc: item.desc || "",
          existingKeywords: Array.isArray(item.keywords) ? item.keywords : [],
        }),
      }));
      return NextResponse.json({
        success: true,
        provider: "xws-seo-ai-engine",
        results,
      });
    }

    if (!label) {
      return NextResponse.json(
        { success: false, error: "Menu label is required" },
        { status: 400 }
      );
    }

    // Optional external OpenAI enhancement if OPENAI_API_KEY env var is present
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        const prompt = `Generate concise SEO & SMO metadata in strict JSON for a website navigation item:
Label: ${label}
URL: ${url || "/"}
Description: ${desc || ""}
Existing keywords: ${(existingKeywords || []).join(", ")}
Return JSON keys: seoTitle (<=60 chars), seoDescription (<=155 chars), aiContent (markdown 120 words), keywords (array of 6 strings), suggestions (array of 4 SEO/SMO tips), countryComparison (array of 5 objects for US, UK, CA, AU, IN with countryCode, countryName, flag, topKeywords (3 strings), searchIntentScore (0-100), competitionLevel (Low|Medium|High), recommendedHeadline, recommendedCta, smoChannelFocus, localizationNotes).`;

        const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [{ role: "user", content: prompt }],
            temperature: 0.4,
          }),
        });

        if (llmRes.ok) {
          const llmData = await llmRes.json();
          const raw = llmData?.choices?.[0]?.message?.content;
          if (raw) {
            const parsed = JSON.parse(raw);
            return NextResponse.json({
              success: true,
              provider: "openai-gpt-4o-mini",
              generated: {
                ...parsed,
                aiUpdatedAt: new Date().toISOString(),
              },
            });
          }
        }
      } catch (e) {
        console.warn("OpenAI menu synthesis fallback:", e);
      }
    }

    const generated = synthesizeMenuAi({
      label,
      url: url || "/",
      desc,
      existingKeywords,
    });

    return NextResponse.json({
      success: true,
      provider: "xws-seo-ai-engine",
      generated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to generate menu AI insights" },
      { status: 500 }
    );
  }
}
