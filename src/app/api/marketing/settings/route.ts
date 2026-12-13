import { NextRequest, NextResponse } from "next/server";
import { getMarketingSettings, updateMarketingSettings } from "@/lib/marketing-db";

export async function GET() {
  try {
    const settings = await getMarketingSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("GET /api/marketing/settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch marketing settings", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actorName = request.headers.get("x-actor-name") || "Admin";

    await updateMarketingSettings(body, actorName);
    const updated = await getMarketingSettings();

    return NextResponse.json({
      success: true,
      message: "Brand and automation settings updated successfully",
      settings: updated,
    });
  } catch (error: any) {
    console.error("POST /api/marketing/settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save marketing settings", details: error.message },
      { status: 500 }
    );
  }
}
