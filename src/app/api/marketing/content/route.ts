import { NextRequest, NextResponse } from "next/server";
import {
  getMarketingContentList,
  getMarketingContentById,
  updateMarketingContent,
} from "@/lib/marketing-db";
import { executeDb, logAudit } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const status = searchParams.get("status") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    if (id) {
      const item = await getMarketingContentById(parseInt(id, 10));
      if (!item) {
        return NextResponse.json({ success: false, error: "Content not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, content: item });
    }

    const items = await getMarketingContentList(limit, status);
    return NextResponse.json({ success: true, count: items.length, content: items });
  } catch (error: any) {
    console.error("GET /api/marketing/content error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load content list", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!body.id) {
      return NextResponse.json({ success: false, error: "Content ID required" }, { status: 400 });
    }

    await updateMarketingContent(body.id, body, actorName);
    const updated = await getMarketingContentById(body.id);

    return NextResponse.json({
      success: true,
      message: "Content updated successfully",
      content: updated,
    });
  } catch (error: any) {
    console.error("PATCH /api/marketing/content error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update content", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!id) {
      return NextResponse.json({ success: false, error: "Content ID required" }, { status: 400 });
    }

    await executeDb(`DELETE FROM marketing_content WHERE id = ?`, [id]);
    await executeDb(`DELETE FROM marketing_content_translations WHERE content_id = ?`, [id]);

    await logAudit({
      userName: actorName,
      action: "DELETE_MARKETING_CONTENT",
      module: "ai_marketing",
      recordId: id,
      details: `Deleted marketing copy ID ${id}`,
    });

    return NextResponse.json({ success: true, message: "Content deleted successfully" });
  } catch (error: any) {
    console.error("DELETE /api/marketing/content error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete content", details: error.message },
      { status: 500 }
    );
  }
}
