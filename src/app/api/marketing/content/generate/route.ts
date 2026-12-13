import { NextRequest, NextResponse } from "next/server";
import { generateMarketingContent } from "@/lib/marketing-content";
import { createMarketingContent } from "@/lib/marketing-db";
import { executeDb, logAudit } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    const { content, translations } = await generateMarketingContent({
      topic: body.topic,
      customTopicTitle: body.customTopicTitle,
      contentType: body.contentType || "educational",
      targetUrl: body.targetUrl,
      targetAudience: body.targetAudience,
    });

    const newId = await createMarketingContent({
      ...content,
      created_by: actorName,
    });

    // Save translations
    for (const t of translations) {
      await executeDb(
        `INSERT INTO marketing_content_translations (
          content_id, locale, main_heading, short_description, full_caption,
          hashtags, call_to_action, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          main_heading = VALUES(main_heading),
          short_description = VALUES(short_description),
          full_caption = VALUES(full_caption),
          hashtags = VALUES(hashtags),
          call_to_action = VALUES(call_to_action),
          updated_at = NOW()`,
        [
          newId,
          t.locale,
          t.main_heading,
          t.short_description,
          t.full_caption,
          JSON.stringify(t.hashtags),
          t.call_to_action,
        ]
      );
    }

    await logAudit({
      userName: actorName,
      action: "GENERATE_MARKETING_CONTENT",
      module: "ai_marketing",
      recordId: newId,
      details: `Generated multi-platform AI copy: "${content.main_heading}" (${content.content_type})`,
    });

    return NextResponse.json({
      success: true,
      message: "AI Content generated successfully",
      id: newId,
      content: { id: newId, ...content },
    });
  } catch (error: any) {
    console.error("POST /api/marketing/content/generate error:", error);
    return NextResponse.json(
      { success: false, error: "Content generation failed", details: error.message },
      { status: 500 }
    );
  }
}
