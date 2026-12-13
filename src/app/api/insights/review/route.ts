import { NextRequest, NextResponse } from "next/server";
import {
  getArticleById,
  updateArticle,
  createArticle,
  initInsightsTables,
} from "@/lib/insights-db";
import { executeDb } from "@/lib/db";
import { ArticleStatus } from "@/types/insights";

export async function POST(request: NextRequest) {
  try {
    await initInsightsTables();

    const body = await request.json();
    const {
      articleId,
      action,
      rejectionReason,
      scheduledAt,
      reviewerName,
      reviewerRole,
    } = body;

    if (!articleId) {
      return NextResponse.json({ success: false, error: "articleId is required" }, { status: 400 });
    }

    const article = await getArticleById(Number(articleId));
    if (!article) {
      return NextResponse.json({ success: false, error: "Article not found" }, { status: 404 });
    }

    const defaultReviewer = reviewerName || "Devsinh Vaghela";
    const defaultReviewerRole = reviewerRole || "Founder & Project Lead";

    switch (action) {
      case "approve": {
        await updateArticle(article.id, {
          status: "approved" as ArticleStatus,
          reviewed_by: defaultReviewer,
          reviewer_role: defaultReviewerRole,
          rejection_reason: null,
        });
        return NextResponse.json({
          success: true,
          message: `Article #${article.id} approved by ${defaultReviewer}.`,
          status: "approved",
        });
      }

      case "publish": {
        const now = new Date().toISOString();
        await updateArticle(article.id, {
          status: "published" as ArticleStatus,
          published_at: now,
          reviewed_by: defaultReviewer,
          reviewer_role: defaultReviewerRole,
          rejection_reason: null,
        });
        return NextResponse.json({
          success: true,
          message: `Article #${article.id} published to live insights.`,
          status: "published",
          published_at: now,
        });
      }

      case "reject": {
        if (!rejectionReason || rejectionReason.trim() === "") {
          return NextResponse.json(
            { success: false, error: "A rejection reason is required for editorial audit." },
            { status: 400 }
          );
        }
        await updateArticle(article.id, {
          status: "rejected" as ArticleStatus,
          rejection_reason: rejectionReason.trim(),
        });
        return NextResponse.json({
          success: true,
          message: `Article #${article.id} marked as rejected.`,
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
        });
      }

      case "schedule": {
        if (!scheduledAt) {
          return NextResponse.json(
            { success: false, error: "A valid scheduled date/time is required." },
            { status: 400 }
          );
        }
        await updateArticle(article.id, {
          status: "scheduled" as ArticleStatus,
          scheduled_at: scheduledAt,
          reviewed_by: defaultReviewer,
          reviewer_role: defaultReviewerRole,
        });
        return NextResponse.json({
          success: true,
          message: `Article #${article.id} scheduled for publication at ${scheduledAt}.`,
          status: "scheduled",
          scheduledAt,
        });
      }

      case "duplicate": {
        const newSlug = `${article.slug}-copy-${Date.now().toString().slice(-4)}`;
        const newTitle = `${article.title} (Draft Copy)`;
        const newId = await createArticle({
          title: newTitle,
          slug: newSlug,
          summary: article.summary,
          content: article.content,
          category: article.category,
          read_time: article.read_time,
          cover_image: article.cover_image,
          cover_image_alt: article.cover_image_alt,
          author_name: article.author_name,
          author_role: article.author_role,
          reviewed_by: defaultReviewer,
          reviewer_role: defaultReviewerRole,
          status: "draft",
          primary_service_slug: article.primary_service_slug,
          target_audience: article.target_audience,
          faqs: article.faqs?.map((f) => ({ question: f.question, answer: f.answer })),
          internal_links: article.internal_links?.map((l) => ({
            anchor_text: l.anchor_text,
            target_url: l.target_url,
            service_slug: l.service_slug,
          })),
        });

        // Copy English translation
        await executeDb(`
          INSERT INTO article_translations (article_id, locale, title, summary, content)
          VALUES (?, 'en', ?, ?, ?)
        `, [newId, newTitle, article.summary, article.content]);

        return NextResponse.json({
          success: true,
          message: `Article duplicated as Draft #${newId}.`,
          newArticleId: newId,
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unsupported editorial action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("POST /api/insights/review error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process review action" },
      { status: 500 }
    );
  }
}
