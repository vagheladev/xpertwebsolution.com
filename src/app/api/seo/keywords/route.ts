import { NextRequest, NextResponse } from "next/server";
import { getAllKeywords, addKeyword } from "@/lib/seo-db";
import { SeoKeywordSchema } from "@/types/seo";
import { executeDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/seo/keywords
export async function GET(req: NextRequest) {
  try {
    const keywords = await getAllKeywords();
    return NextResponse.json({
      success: true,
      count: keywords.length,
      keywords,
    });
  } catch (error: any) {
    console.error("[API SEO Keywords] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load keywords" },
      { status: 500 }
    );
  }
}

// POST /api/seo/keywords (Create new keyword)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = SeoKeywordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const newId = await addKeyword(
      validation.data,
      body.adminUserId ? Number(body.adminUserId) : undefined,
      body.adminUserName || "SEO Administrator"
    );

    return NextResponse.json({
      success: true,
      id: newId,
      message: "Target keyword successfully created.",
    });
  } catch (error: any) {
    console.error("[API SEO Keywords] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create keyword" },
      { status: 400 }
    );
  }
}

// DELETE /api/seo/keywords?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Valid keyword ID is required" },
        { status: 400 }
      );
    }

    await executeDb(`DELETE FROM seo_keywords WHERE id = ?`, [id]);

    return NextResponse.json({
      success: true,
      message: "Keyword successfully removed from tracking.",
    });
  } catch (error: any) {
    console.error("[API SEO Keywords] DELETE Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete keyword" },
      { status: 500 }
    );
  }
}
