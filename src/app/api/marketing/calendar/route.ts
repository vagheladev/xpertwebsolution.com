import { NextRequest, NextResponse } from "next/server";
import { getMarketingCalendarEvents } from "@/lib/marketing-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const now = new Date();
    const year = parseInt(searchParams.get("year") || String(now.getFullYear()), 10);
    const month = parseInt(searchParams.get("month") || String(now.getMonth() + 1), 10);

    const events = await getMarketingCalendarEvents(year, month);
    return NextResponse.json({ success: true, year, month, events });
  } catch (err: any) {
    console.error("GET /api/marketing/calendar error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
