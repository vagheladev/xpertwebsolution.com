import { NextRequest, NextResponse } from "next/server";
import {
  getScheduledPostsWithDetails,
  schedulePost,
  deleteScheduledPost,
  getScheduledPostById,
} from "@/lib/marketing-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";
    const limit = parseInt(searchParams.get("limit") || "100", 10);

    const posts = await getScheduledPostsWithDetails(status, limit);
    return NextResponse.json({ success: true, posts });
  } catch (err: any) {
    console.error("GET /api/marketing/scheduler/posts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { contentId, imageId, slot, scheduledAt, platforms } = body;

    if (!contentId || !scheduledAt) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: contentId, scheduledAt" },
        { status: 400 }
      );
    }

    const newId = await schedulePost({
      content_id: contentId,
      image_id: imageId || null,
      slot: slot || "morning",
      scheduled_at: scheduledAt,
      platforms: platforms || ["linkedin", "facebook", "instagram", "google_business"],
      status: "scheduled",
      attempts: 0,
      max_retries: 3,
      last_attempt_at: null,
      error_message: null,
    });

    return NextResponse.json({ success: true, id: newId, message: "Post scheduled successfully" });
  } catch (err: any) {
    console.error("POST /api/marketing/scheduler/posts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    let id = idParam ? parseInt(idParam, 10) : null;

    if (!id) {
      try {
        const body = await req.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Post ID is required" }, { status: 400 });
    }

    const post = await getScheduledPostById(id);
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    await deleteScheduledPost(id);
    return NextResponse.json({ success: true, message: "Scheduled post removed successfully" });
  } catch (err: any) {
    console.error("DELETE /api/marketing/scheduler/posts error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
