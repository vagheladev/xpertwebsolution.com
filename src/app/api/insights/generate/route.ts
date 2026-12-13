import { NextRequest, NextResponse } from "next/server";
import {
  generateArticleFromTopic,
  generateArticleTranslations,
} from "@/lib/insights-generator";
import { createArticle, initInsightsTables, getArticleSettings } from "@/lib/insights-db";
import { executeDb } from "@/lib/db";
import { GenerateArticleOptions } from "@/types/insights";

export async function POST(request: NextRequest) {
  try {
    await initInsightsTables();

    const body = await request.json();
    const options: GenerateArticleOptions & { saveDraft?: boolean } = body;

    // Generate authoritative longform article
    const generated = await generateArticleFromTopic(options);

    let articleId: number | null = null;

    // By default, save as a pending_review article (Enforcing Strict Human Review Guardrails)
    if (options.saveDraft !== false) {
      const settings = await getArticleSettings();
      const initialStatus = settings.require_editorial_approval ? "pending_review" : "draft";

      articleId = await createArticle({
        title: generated.title,
        slug: generated.slug,
        summary: generated.summary,
        content: generated.content,
        topic_id: options.topicId || null,
        category: generated.category,
        read_time: generated.read_time,
        cover_image: generated.cover_image,
        cover_image_alt: generated.cover_image_alt,
        author_name: "Xpert Web Solution Research Team",
        author_role: "Senior Technical Architect",
        reviewed_by: generated.reviewed_by,
        reviewer_role: generated.reviewer_role,
        status: initialStatus,
        primary_service_slug: generated.primary_service_slug,
        target_audience: generated.target_audience,
        faqs: generated.faqs,
        internal_links: generated.internal_links,
      });

      // Save initial English translation
      await executeDb(`
        INSERT INTO article_translations (article_id, locale, title, summary, content)
        VALUES (?, 'en', ?, ?, ?)
        ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content)
      `, [articleId, generated.title, generated.summary, generated.content]);

      // If translations enabled in settings, auto-generate Hindi & Gujarati translations
      if (settings.enable_hi_translation || settings.enable_gu_translation) {
        const translations = generateArticleTranslations(generated);
        for (const t of translations) {
          if (t.locale === "hi" && !settings.enable_hi_translation) continue;
          if (t.locale === "gu" && !settings.enable_gu_translation) continue;

          await executeDb(`
            INSERT INTO article_translations (article_id, locale, title, summary, content)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content)
          `, [articleId, t.locale, t.title, t.summary, t.content]);
        }
      }
    }

    return NextResponse.json({
      success: true,
      articleId,
      generated,
      message: articleId
        ? "Article successfully generated and queued for human editorial review."
        : "Article generated preview successfully.",
    });
  } catch (error: any) {
    console.error("POST /api/insights/generate error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate article" },
      { status: 500 }
    );
  }
}
