import { NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  CURATED_YOUTUBE_SUGGESTIONS,
  ensureYoutubeTable,
  extractYouTubeVideoId,
  generateAiYoutubeSuggestion,
} from "@/lib/youtube-db";

export async function GET(req: Request) {
  try {
    await ensureYoutubeTable();
    const { searchParams } = new URL(req.url);
    const featuredOnly = searchParams.get("featured") === "1";

    const videos = await queryDb(
      featuredOnly
        ? `SELECT * FROM youtube_videos WHERE is_featured = 1 ORDER BY id DESC`
        : `SELECT * FROM youtube_videos ORDER BY id DESC`
    );

    return NextResponse.json({
      success: true,
      videos,
      suggestions: CURATED_YOUTUBE_SUGGESTIONS,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureYoutubeTable();
    const body = await req.json();
    const { action } = body;

    if (action === "ai_suggest") {
      const suggestion = await generateAiYoutubeSuggestion({
        youtubeUrl: body.youtubeUrl,
        topic: body.topic,
      });
      return NextResponse.json({ success: true, suggestion });
    }

    if (action === "add") {
      const youtubeUrl = String(body.youtubeUrl || "").trim();
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      const category = String(body.category || "AI & Software").trim();
      const isFeatured = body.isFeatured !== false ? 1 : 0;

      const videoId = extractYouTubeVideoId(youtubeUrl);
      if (!videoId) {
        return NextResponse.json(
          { success: false, message: "Please enter a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...)." },
          { status: 400 }
        );
      }

      if (!title) {
        return NextResponse.json(
          { success: false, message: "Video title is required." },
          { status: 400 }
        );
      }

      const res: any = await executeDb(
        `INSERT INTO youtube_videos (youtube_url, video_id, title, description, category, is_featured, views_count)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [youtubeUrl, videoId, title, description, category, isFeatured]
      );

      await logAudit({
        userId: body.actorId,
        userName: body.actorName || "Admin",
        action: "ADD_YOUTUBE_VIDEO",
        module: "youtube_videos",
        recordId: res.insertId,
        details: `Added YouTube video "${title}" (${videoId})`,
      });

      return NextResponse.json({
        success: true,
        message: "YouTube video added to website successfully!",
        id: res.insertId,
      });
    }

    if (action === "toggle_featured") {
      const id = Number(body.id);
      const isFeatured = body.isFeatured ? 1 : 0;
      await executeDb(`UPDATE youtube_videos SET is_featured = ? WHERE id = ?`, [isFeatured, id]);
      return NextResponse.json({
        success: true,
        message: isFeatured ? "Video selected for Frontend showcase!" : "Video hidden from Frontend.",
      });
    }

    if (action === "increment_view") {
      const id = Number(body.id);
      if (id) {
        await executeDb(`UPDATE youtube_videos SET views_count = views_count + 1 WHERE id = ?`, [id]);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete") {
      const id = Number(body.id);
      await executeDb(`DELETE FROM youtube_videos WHERE id = ?`, [id]);
      return NextResponse.json({ success: true, message: "YouTube video removed." });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
