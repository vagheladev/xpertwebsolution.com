import { NextRequest, NextResponse } from "next/server";
import {
  getArticles,
  createArticle,
  getEditorialStats,
  initInsightsTables,
} from "@/lib/insights-db";
import { ArticleSchema } from "@/types/insights";
import { executeDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    // Ensure tables exist
    await initInsightsTables();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const category = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const { articles, total } = await getArticles({
      status,
      category,
      search,
      limit,
      offset,
    });

    const stats = await getEditorialStats();

    return NextResponse.json({
      success: true,
      articles,
      total,
      stats,
    });
  } catch (error: any) {
    console.error("GET /api/insights/articles error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch articles", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await initInsightsTables();

    const body = await request.json();
    const validated = ArticleSchema.parse(body);

    const articleId = await createArticle(validated);

    // Also populate English translation entry by default
    await executeDb(`
      INSERT INTO article_translations (article_id, locale, title, summary, content)
      VALUES (?, 'en', ?, ?, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content)
    `, [articleId, validated.title, validated.summary, validated.content]);

    return NextResponse.json({
      success: true,
      id: articleId,
      message: "Article created successfully",
    });
  } catch (error: any) {
    console.error("POST /api/insights/articles error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create article" },
      { status: 400 }
    );
  }
}
