import { NextRequest, NextResponse } from "next/server";
import { fetchGscSearchAnalytics } from "@/lib/seo-google";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/google/performance
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const rowLimit = searchParams.get("rowLimit") ? Number(searchParams.get("rowLimit")) : 50;

    const report = await fetchGscSearchAnalytics({
      startDate,
      endDate,
      rowLimit,
    });

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error: any) {
    console.error("[API GSC Performance] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch search console performance" },
      { status: 500 }
    );
  }
}
