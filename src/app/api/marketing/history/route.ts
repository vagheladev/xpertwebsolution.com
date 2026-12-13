import { NextRequest, NextResponse } from "next/server";
import { getPublishLogsWithDetails } from "@/lib/marketing-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "100", 10);
    const platform = searchParams.get("platform") || "all";

    const logs = await getPublishLogsWithDetails(limit, platform);
    return NextResponse.json({ success: true, logs });
  } catch (err: any) {
    console.error("GET /api/marketing/history error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
