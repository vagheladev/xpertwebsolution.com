import { NextRequest, NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getLatestVerifiedMetrics, getRecommendations } from "@/lib/seo-intel/db";
import { buildVerifiedMetricsCsv, buildExcelWorkbookXml } from "@/lib/seo-intel/reports";

export const dynamic = "force-dynamic";

// GET /api/seo-intel/reports?format=json|csv|excel
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format") || "json";

    if (format === "csv") {
      const metrics = await getLatestVerifiedMetrics({ demoMode: false, limit: 500 });
      const exported = buildVerifiedMetricsCsv(metrics, { isProductionReport: true });
      if (!exported.ok) {
        return NextResponse.json({ success: false, errors: exported.errors }, { status: 422 });
      }
      return new NextResponse(exported.csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="xws-seo-intel-verified-${new Date()
            .toISOString()
            .slice(0, 10)}.csv"`,
        },
      });
    }

    if (format === "excel") {
      const [metrics, recs] = await Promise.all([
        getLatestVerifiedMetrics({ demoMode: false, limit: 500 }),
        getRecommendations(false),
      ]);
      const exported = buildExcelWorkbookXml({
        title: "Xpert Web Solution SEO Intelligence Report",
        metrics,
        recommendations: recs,
        isProductionReport: true,
      });
      if (!exported.ok) {
        return NextResponse.json({ success: false, errors: exported.errors }, { status: 422 });
      }
      return new NextResponse(exported.xml, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.ms-excel; charset=utf-8",
          "Content-Disposition": `attachment; filename="xws-seo-intel-report-${new Date()
            .toISOString()
            .slice(0, 10)}.xls"`,
        },
      });
    }

    const reports = await queryDb<any>(
      `SELECT id, report_type, period_start, period_end, target_website, report_payload, contains_demo_data, generated_by, created_at
       FROM seo_intel_reports ORDER BY created_at DESC LIMIT 30`
    );
    return NextResponse.json({ success: true, reports });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}
