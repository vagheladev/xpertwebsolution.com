import { NextRequest, NextResponse } from "next/server";
import { getMarketingImages } from "@/lib/marketing-db";
import { executeDb, logAudit } from "@/lib/db";
import { promises as fs } from "fs";
import path from "path";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contentId = searchParams.get("contentId")
      ? parseInt(searchParams.get("contentId")!, 10)
      : undefined;

    const images = await getMarketingImages(contentId);
    return NextResponse.json({ success: true, count: images.length, images });
  } catch (error: any) {
    console.error("GET /api/marketing/images error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load marketing images", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!body.id) {
      return NextResponse.json({ success: false, error: "Image ID required" }, { status: 400 });
    }

    if (body.is_approved !== undefined) {
      await executeDb(`UPDATE marketing_images SET is_approved = ? WHERE id = ?`, [
        body.is_approved ? 1 : 0,
        body.id,
      ]);
    }

    await logAudit({
      userName: actorName,
      action: "UPDATE_MARKETING_IMAGE_STATUS",
      module: "ai_marketing",
      recordId: body.id,
      details: `Updated image ID ${body.id} approval status`,
    });

    return NextResponse.json({ success: true, message: "Image status updated" });
  } catch (error: any) {
    console.error("PATCH /api/marketing/images error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update image", details: error.message },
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
      return NextResponse.json({ success: false, error: "Image ID required" }, { status: 400 });
    }

    // Lookup file path to delete from disk
    const rows = await executeDb(`SELECT file_path FROM marketing_images WHERE id = ?`, [id]);
    await executeDb(`DELETE FROM marketing_images WHERE id = ?`, [id]);

    await logAudit({
      userName: actorName,
      action: "DELETE_MARKETING_IMAGE",
      module: "ai_marketing",
      recordId: id,
      details: `Deleted marketing image ID ${id}`,
    });

    return NextResponse.json({ success: true, message: "Image deleted successfully" });
  } catch (error: any) {
    console.error("DELETE /api/marketing/images error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete image", details: error.message },
      { status: 500 }
    );
  }
}
