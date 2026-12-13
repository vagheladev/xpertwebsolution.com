import { NextRequest, NextResponse } from "next/server";
import {
  getArticleSettings,
  updateArticleSettings,
  initInsightsTables,
} from "@/lib/insights-db";

export async function GET() {
  try {
    await initInsightsTables();
    const settings = await getArticleSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("GET /api/insights/settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch article settings", details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await initInsightsTables();
    const body = await request.json();
    await updateArticleSettings(body);
    const updated = await getArticleSettings();

    return NextResponse.json({
      success: true,
      settings: updated,
      message: "Blog & Editorial settings updated successfully",
    });
  } catch (error: any) {
    console.error("PUT /api/insights/settings error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update settings" },
      { status: 400 }
    );
  }
}
