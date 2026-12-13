import { NextResponse } from "next/server";
import {
  getMarketingAnalyticsSummary,
  getPlatformAnalyticsBreakdown,
  getTopPerformingContent,
  getUtmAttributionSummary,
  syncMarketingAnalytics,
} from "@/lib/marketing-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await getMarketingAnalyticsSummary();
    const platforms = await getPlatformAnalyticsBreakdown();
    const topContent = await getTopPerformingContent(5);
    const utmAttribution = await getUtmAttributionSummary();

    return NextResponse.json({
      success: true,
      summary,
      platforms,
      topContent,
      utmAttribution,
    });
  } catch (err: any) {
    console.error("GET /api/marketing/analytics error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST() {
  try {
    await syncMarketingAnalytics();
    const summary = await getMarketingAnalyticsSummary();
    const platforms = await getPlatformAnalyticsBreakdown();

    return NextResponse.json({
      success: true,
      message: "Marketing analytics synced successfully",
      summary,
      platforms,
    });
  } catch (err: any) {
    console.error("POST /api/marketing/analytics error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
