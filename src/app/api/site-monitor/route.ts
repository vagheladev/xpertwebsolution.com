import { NextResponse } from "next/server";
import { executeDb, queryDb } from "@/lib/db";
import {
  ensureSiteMonitorTables,
  generateAuditPdfBuffer,
  generatePerformancePdfBuffer,
  runDailySiteMonitorJob,
} from "@/lib/site-monitor";

export async function GET(req: Request) {
  try {
    await ensureSiteMonitorTables();
    const { searchParams } = new URL(req.url);
    const pdfReportId = searchParams.get("pdfReportId");
    const pdfType = searchParams.get("type") || "health";

    if (pdfReportId) {
      const rows: any[] = await queryDb(
        `SELECT * FROM site_audit_reports WHERE id = ? LIMIT 1`,
        [Number(pdfReportId)]
      );
      if (rows.length === 0 || !rows[0].summary_json) {
        return NextResponse.json({ success: false, message: "Report not found" }, { status: 404 });
      }
      const report = JSON.parse(rows[0].summary_json);
      const pdfBuf =
        pdfType === "performance"
          ? generatePerformancePdfBuffer(report)
          : generateAuditPdfBuffer(report);

      return new NextResponse(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-${pdfType}-report.pdf"`,
        },
      });
    }

    const sites = await queryDb(
      `SELECT * FROM monitored_websites ORDER BY is_own_site DESC, id DESC`
    );
    const reports = await queryDb(
      `SELECT id, site_id, site_name, base_url, total_pages, passed_pages, failed_pages, overall_score, mobile_score, seo_score, performance_score, all_ok, repair_attempted, repair_succeeded, created_at
       FROM site_audit_reports ORDER BY id DESC LIMIT 30`
    );

    return NextResponse.json({ success: true, sites, reports });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureSiteMonitorTables();
    const body = await req.json();
    const { action } = body;

    if (action === "add_site") {
      const siteName = String(body.siteName || "").trim();
      let baseUrl = String(body.baseUrl || "").trim();
      const clientName = String(body.clientName || "").trim();
      const clientEmail = String(body.clientEmail || "").trim();

      if (!siteName || !baseUrl) {
        return NextResponse.json(
          { success: false, message: "Site Name and Website URL are required." },
          { status: 400 }
        );
      }
      if (!/^https?:\/\//i.test(baseUrl)) {
        baseUrl = `https://${baseUrl}`;
      }

      const res: any = await executeDb(
        `INSERT INTO monitored_websites (site_name, base_url, client_name, client_email, is_own_site, is_active)
         VALUES (?, ?, ?, ?, 0, 1)`,
        [siteName, baseUrl.replace(/\/+$/, ""), clientName || siteName, clientEmail || ""]
      );

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: `Client website "${siteName}" added for daily & on-demand audits!`,
      });
    }

    if (action === "delete_site") {
      const id = Number(body.id);
      await executeDb(`DELETE FROM monitored_websites WHERE id = ? AND is_own_site = 0`, [id]);
      return NextResponse.json({ success: true, message: "Client website removed." });
    }

    if (action === "run_audit") {
      const siteId = body.siteId ? Number(body.siteId) : undefined;
      const recipientEmail = String(body.recipientEmail || "vagheladevr@gmail.com").trim();
      const result = await runDailySiteMonitorJob({ siteId, recipientEmail });
      return NextResponse.json({
        success: true,
        reports: result.reports,
        message: `Audited ${result.reports.length} website(s) and emailed Health + Performance PDFs to ${recipientEmail}!`,
      });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
