import { NextRequest, NextResponse } from "next/server";
import { recordConversionEvent, getConversionAnalytics } from "@/lib/seo-analytics";

export const dynamic = "force-dynamic";

// GET /api/seo/conversion-events
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const days = searchParams.get("days") ? Number(searchParams.get("days")) : 30;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;

    const metrics = await getConversionAnalytics(days, limit);

    return NextResponse.json({
      success: true,
      metrics,
    });
  } catch (error: any) {
    console.error("[API Conversion Events] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load conversion metrics" },
      { status: 500 }
    );
  }
}

// POST /api/seo/conversion-events
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    if (!body.eventName || typeof body.eventName !== "string") {
      return NextResponse.json(
        { success: false, error: "Event name is required." },
        { status: 400 }
      );
    }

    const forwardedFor = req.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : req.headers.get("x-real-ip");

    const eventId = await recordConversionEvent({
      eventName: body.eventName,
      pagePath: body.pagePath || "/",
      trafficSource: body.trafficSource,
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
      utmCampaign: body.utmCampaign,
      sessionId: body.sessionId,
      ipAddress,
      payload: body.payload || {},
    });

    return NextResponse.json({
      success: true,
      message: "Conversion event registered.",
      eventId,
    });
  } catch (error: any) {
    console.error("[API Conversion Events] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to log conversion event" },
      { status: 500 }
    );
  }
}
