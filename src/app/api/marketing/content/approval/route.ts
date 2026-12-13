import { NextRequest, NextResponse } from "next/server";
import {
  approveContent,
  rejectContent,
  duplicateContent,
  scheduleContentForPublish,
} from "@/lib/marketing-approval";
import { updateMarketingContent } from "@/lib/marketing-db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    if (!body.contentId) {
      return NextResponse.json({ success: false, error: "Content ID required" }, { status: 400 });
    }

    const contentId = parseInt(body.contentId, 10);

    // 1. Approve
    if (body.action === "approve") {
      const updated = await approveContent(contentId, actorName);
      return NextResponse.json({
        success: true,
        message: "Content approved successfully",
        content: updated,
      });
    }

    // 2. Reject
    if (body.action === "reject") {
      const updated = await rejectContent(contentId, body.reason || "Declined during review", actorName);
      return NextResponse.json({
        success: true,
        message: "Content marked as rejected",
        content: updated,
      });
    }

    // 3. Duplicate
    if (body.action === "duplicate") {
      const newId = await duplicateContent(contentId, actorName);
      return NextResponse.json({
        success: true,
        message: "Post duplicated into new draft",
        newId,
      });
    }

    // 4. Schedule
    if (body.action === "schedule") {
      const scheduleId = await scheduleContentForPublish(
        contentId,
        {
          slot: body.slot || "morning",
          scheduledAt: body.scheduledAt || new Date().toISOString(),
          platforms: body.platforms || ["linkedin", "facebook", "instagram", "google_business"],
          imageId: body.imageId || null,
        },
        actorName
      );
      return NextResponse.json({
        success: true,
        message: "Post scheduled successfully",
        scheduleId,
      });
    }

    // 5. Publish Now
    if (body.action === "publish_now") {
      await updateMarketingContent(contentId, { status: "publishing" }, actorName);
      return NextResponse.json({
        success: true,
        message: "Publishing initiated for approved post",
      });
    }

    return NextResponse.json({ success: false, error: "Invalid workflow action" }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/marketing/content/approval error:", error);
    return NextResponse.json(
      { success: false, error: "Workflow action failed", details: error.message },
      { status: 500 }
    );
  }
}
