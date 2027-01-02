import { NextRequest, NextResponse } from "next/server";
import { queryDb } from "@/lib/db";

async function resolveGeminiKey(): Promise<string> {
  try {
    const rows: any[] = await queryDb(
      `SELECT gemini_api_key FROM ai_assistant_settings ORDER BY id ASC LIMIT 1`
    );
    if (rows.length > 0 && rows[0].gemini_api_key) {
      return String(rows[0].gemini_api_key).trim();
    }
  } catch {}
  return (process.env.GEMINI_API_KEY || "").trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      mode = "full_page", // full_page | rewrite | improve_grammar | regenerate_section
      mainCategory = "AI Solutions",
      subcategory = "",
      topic = "",
      targetKeywords = "",
      targetAudience = "Enterprise & SME Business Leaders",
      tone = "Professional & Authoritative",
      length = "Detailed (800-1200 words)",
      additionalInstructions = "",
      existingContent = "",
      sectionHeading = "",
    } = body;

    const apiKey = await resolveGeminiKey();
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Gemini API Key is not configured. Please add your Gemini API Key in Admin → AI Voice Assistant → Settings or GEMINI_API_KEY env.",
        },
        { status: 400 }
      );
    }

    let prompt = "";
    if (mode === "rewrite") {
      prompt = `Rewrite the following website page content for Xpert Web Solution (${mainCategory} -> ${subcategory}).
Tone: ${tone}. Target Audience: ${targetAudience}. Target Keywords: ${targetKeywords}.
Additional Instructions: ${additionalInstructions || "None"}.
Return ONLY valid JSON: { "rich_content": "<p>...</p>", "short_description": "..." }

Content to rewrite:
${existingContent}`;
    } else if (mode === "improve_grammar") {
      prompt = `Improve the grammar, clarity, flow, and B2B readability of the following website content without changing its core facts.
Return ONLY valid JSON: { "rich_content": "<p>...</p>", "short_description": "..." }

Content:
${existingContent}`;
    } else if (mode === "regenerate_section") {
      prompt = `Regenerate a single structured website content section for Xpert Web Solution (${mainCategory} -> ${subcategory}).
Section Heading: ${sectionHeading || topic}
Tone: ${tone}. Target Keywords: ${targetKeywords}. Target Audience: ${targetAudience}.
Additional Instructions: ${additionalInstructions || "None"}.
Return ONLY valid JSON:
{
  "heading": "...",
  "headingLevel": "h2",
  "body": "...",
  "items": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"]
}`;
    } else {
      prompt = `You are a senior B2B SaaS & Enterprise Software copywriter and technical SEO strategist for Xpert Web Solution (Vadodara, Gujarat, India).
Generate a complete, high-converting, SEO-optimized website page for:
- Main Category: ${mainCategory}
- Subcategory: ${subcategory}
- Page Topic: ${topic || subcategory}
- Target Keywords: ${targetKeywords || subcategory}
- Target Audience: ${targetAudience}
- Tone: ${tone}
- Length: ${length}
- Additional Instructions: ${additionalInstructions || "None"}

Return ONLY valid JSON (no markdown fences) matching this exact structure:
{
  "title": "Compelling Page Title (50-65 chars)",
  "subtitle": "Clear B2B value proposition subtitle (1-2 sentences)",
  "hero_badge": "Short 2-4 word badge",
  "short_description": "SEO-friendly summary (140-160 chars)",
  "rich_content": "<h2>...</h2><p>...</p><h3>...</h3><p>...</p>",
  "sections": [
    {
      "id": "sec-1",
      "type": "heading_paragraph",
      "heading": "H2 Section Heading",
      "headingLevel": "h2",
      "body": "Detailed paragraph explaining architecture & business value.",
      "items": []
    },
    {
      "id": "sec-2",
      "type": "features",
      "heading": "Core Capabilities & Features",
      "headingLevel": "h2",
      "body": "Key engineering capabilities included:",
      "items": ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"]
    },
    {
      "id": "sec-3",
      "type": "benefits",
      "heading": "Measurable Business Benefits",
      "headingLevel": "h2",
      "body": "How this solution drives ROI:",
      "items": ["Benefit 1", "Benefit 2", "Benefit 3", "Benefit 4"]
    }
  ],
  "faqs": [
    { "question": "FAQ 1?", "answer": "Clear answer 1." },
    { "question": "FAQ 2?", "answer": "Clear answer 2." },
    { "question": "FAQ 3?", "answer": "Clear answer 3." }
  ],
  "cta_title": "Ready to Deploy ${subcategory || topic}?",
  "cta_description": "Schedule a technical scoping session with Xpert Web Solution.",
  "cta_button_label": "Get an AI Estimate",
  "cta_button_url": "/get-a-quote",
  "meta_title": "SEO Meta Title (50-60 chars)",
  "meta_description": "SEO Meta Description (140-160 chars)",
  "focus_keyword": "Primary keyword",
  "seo_keywords": "keyword1, keyword2, keyword3, keyword4, keyword5"
}`;
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const aiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.5,
          responseMimeType: "application/json",
        },
      }),
    });

    const aiJson = await aiRes.json();
    if (!aiRes.ok) {
      throw new Error(aiJson?.error?.message || "Gemini API request failed.");
    }

    const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json({ success: true, mode, generated: parsed });
  } catch (err: any) {
    console.error("[CMS AI Generate] Error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "AI content generation failed." },
      { status: 500 }
    );
  }
}
