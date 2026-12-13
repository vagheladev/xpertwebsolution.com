import { NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  ensureKeywordMarketTables,
  getClientReportConfig,
  REPORT_MODULE_KEYS,
} from "@/lib/keyword-market-db";
import {
  buildKeywordMarketPdf,
  collectKeywordMarketData,
  generateAndDeliverClientReport,
  generateKeywordAiRecommendations,
} from "@/lib/keyword-market-engine";
import { isDataForSeoConfigured } from "@/lib/seo-intel/dataforseo";
import { getGa4Config } from "@/lib/seo-analytics";

export async function GET(req: Request) {
  try {
    await ensureKeywordMarketTables();
    const { searchParams } = new URL(req.url);
    const projectId = Number(searchParams.get("projectId") || 0);
    const userId = searchParams.get("userId") ? Number(searchParams.get("userId")) : null;
    const role = searchParams.get("role") || "admin";
    const downloadPdf = searchParams.get("downloadPdf") === "1";

    const projects: any[] =
      role === "admin" || !userId
        ? await queryDb(`SELECT * FROM seo_projects ORDER BY id ASC`)
        : await queryDb(
            `SELECT * FROM seo_projects WHERE owner_user_id = ? OR owner_user_id IS NULL ORDER BY id ASC`,
            [userId]
          );

    const activeProject =
      (projectId && projects.find((p) => p.id === projectId)) || projects[0];

    if (!activeProject) {
      return NextResponse.json({ success: true, projects: [], dataForSeoConfigured: isDataForSeoConfigured() });
    }

    const pid = activeProject.id;
    const { settings, modules } = await getClientReportConfig(pid);

    const keywords: any[] = await queryDb(
      `SELECT * FROM seo_keywords WHERE (project_id = ? OR project_id IS NULL) AND is_active = 1 ORDER BY id DESC`,
      [pid]
    );
    const rankings: any[] = await queryDb(
      `SELECT * FROM seo_keyword_rankings WHERE project_id = ? ORDER BY collected_at DESC LIMIT 200`,
      [pid]
    );
    const competitors: any[] = await queryDb(
      `SELECT * FROM seo_competitors WHERE project_id = ? AND is_active = 1 ORDER BY id DESC`,
      [pid]
    );
    const competitorRankings: any[] = await queryDb(
      `SELECT * FROM seo_competitor_rankings WHERE project_id = ? ORDER BY collected_at DESC LIMIT 150`,
      [pid]
    );
    const gaps: any[] = await queryDb(
      `SELECT * FROM seo_keyword_gaps WHERE project_id = ? ORDER BY opportunity_score DESC LIMIT 50`,
      [pid]
    );
    const recommendations: any[] = await queryDb(
      `SELECT * FROM seo_recommendations WHERE project_id = ? ORDER BY FIELD(priority,'Critical','High','Medium','Low'), id DESC LIMIT 50`,
      [pid]
    );
    const reportHistory: any[] = await queryDb(
      `SELECT id, project_id, period_key, frequency, included_modules_json, pdf_generated, email_sent, created_at FROM seo_report_history WHERE project_id = ? ORDER BY id DESC LIMIT 20`,
      [pid]
    );
    const apiUsage: any[] = await queryDb(
      `SELECT provider, COUNT(*) as calls, SUM(cost_usd) as total_cost_usd, SUM(CASE WHEN success=1 THEN 1 ELSE 0 END) as ok_calls FROM seo_api_usage WHERE project_id = ? OR project_id IS NULL GROUP BY provider`,
      [pid]
    );
    const ga4Config = await getGa4Config().catch(() => null);
    const gscActuals: any[] = await queryDb(
      `SELECT metric_name, metric_value, dimension_value, recorded_at, source_name
       FROM seo_intel_verified_metrics
       WHERE website_domain LIKE ? AND source_name = 'google_search_console'
       ORDER BY recorded_at DESC LIMIT 50`,
      [`%${activeProject.domain}%`]
    ).catch(() => []);

    if (downloadPdf) {
      if (!settings?.pdf_report_enabled) {
        return NextResponse.json(
          { success: false, message: "PDF Report generation is turned OFF for this client." },
          { status: 403 }
        );
      }
      const pdfBuf = buildKeywordMarketPdf({
        project: activeProject,
        periodKey: new Date().toISOString().slice(0, 10),
        enabledModules: modules,
        keywords,
        rankings,
        competitors,
        gaps,
        recommendations,
      });
      return new NextResponse(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${activeProject.domain}-Keyword-Market-Rank.pdf"`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      dataForSeoConfigured: isDataForSeoConfigured(),
      projects,
      activeProject,
      reportSettings: settings,
      reportModules: modules,
      keywords,
      rankings,
      competitors,
      competitorRankings,
      gaps,
      recommendations,
      reportHistory,
      apiUsage,
      ga4Config,
      gscActuals,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureKeywordMarketTables();
    const body = await req.json();
    const { action } = body;

    if (action === "create_project") {
      const { projectName, domain, baseUrl, defaultCountry, defaultLocation, clientEmail, ownerUserId } = body;
      if (!projectName || !domain) {
        return NextResponse.json({ success: false, message: "Project name and domain are required." }, { status: 400 });
      }
      const cleanUrl = baseUrl || (domain.startsWith("http") ? domain : `https://${domain}`);
      const res: any = await executeDb(
        `INSERT INTO seo_projects (owner_user_id, project_name, domain, base_url, default_country, default_location, client_email)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          ownerUserId || null,
          projectName,
          domain.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0],
          cleanUrl,
          defaultCountry || "IN",
          defaultLocation || "India",
          clientEmail || "vagheladevr@gmail.com",
        ]
      );
      await getClientReportConfig(res.insertId);
      return NextResponse.json({ success: true, id: res.insertId, message: "SEO Project created!" });
    }

    if (action === "add_keyword") {
      const { projectId, keyword, targetUrl, country, location, device, intent } = body;
      if (!projectId || !keyword) {
        return NextResponse.json({ success: false, message: "Project ID and keyword are required." }, { status: 400 });
      }
      await executeDb(
        `INSERT INTO seo_keywords (project_id, keyword, target_url, country, location, device, intent, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [projectId, keyword.trim(), targetUrl || null, country || "IN", location || "India", device || "desktop", intent || "commercial"]
      );
      return NextResponse.json({ success: true, message: `Keyword "${keyword}" added.` });
    }

    if (action === "delete_keyword") {
      await executeDb(`DELETE FROM seo_keywords WHERE id = ?`, [Number(body.id)]);
      return NextResponse.json({ success: true, message: "Keyword deleted." });
    }

    if (action === "add_competitor") {
      const { projectId, competitorName, competitorDomain } = body;
      if (!projectId || !competitorDomain) {
        return NextResponse.json({ success: false, message: "Project ID and competitor domain are required." }, { status: 400 });
      }
      const projRows: any[] = await queryDb(`SELECT competitor_limit FROM seo_projects WHERE id = ?`, [projectId]);
      const limit = Number(projRows[0]?.competitor_limit || 5);
      const existing: any[] = await queryDb(`SELECT COUNT(*) as cnt FROM seo_competitors WHERE project_id = ? AND is_active = 1`, [projectId]);
      if (Number(existing[0]?.cnt || 0) >= limit) {
        return NextResponse.json({ success: false, message: `Competitor limit (${limit}) reached for this project.` }, { status: 400 });
      }
      const cleanDomain = competitorDomain.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
      await executeDb(
        `INSERT INTO seo_competitors (project_id, competitor_name, competitor_domain) VALUES (?, ?, ?)`,
        [projectId, competitorName || cleanDomain, cleanDomain]
      );
      return NextResponse.json({ success: true, message: `Competitor ${cleanDomain} added.` });
    }

    if (action === "delete_competitor") {
      await executeDb(`DELETE FROM seo_competitors WHERE id = ?`, [Number(body.id)]);
      return NextResponse.json({ success: true, message: "Competitor removed." });
    }

    if (action === "save_report_settings") {
      const { projectId, emailEnabled, pdfEnabled, frequency, recipientEmail, timezone, modules, actorId } = body;
      if (!projectId) {
        return NextResponse.json({ success: false, message: "Project ID is required." }, { status: 400 });
      }
      await getClientReportConfig(projectId);
      await executeDb(
        `UPDATE seo_client_report_settings
         SET email_report_enabled = ?, pdf_report_enabled = ?, reporting_frequency = ?, recipient_email = ?, timezone = ?, updated_by = ?
         WHERE project_id = ?`,
        [
          emailEnabled ? 1 : 0,
          pdfEnabled ? 1 : 0,
          frequency || "daily",
          recipientEmail || "vagheladevr@gmail.com",
          timezone || "Asia/Kolkata",
          actorId || null,
          projectId,
        ]
      );

      if (modules && typeof modules === "object") {
        for (const mk of REPORT_MODULE_KEYS) {
          if (mk in modules) {
            await executeDb(
              `INSERT INTO seo_report_modules (project_id, module_key, is_enabled) VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE is_enabled = VALUES(is_enabled)`,
              [projectId, mk, modules[mk] ? 1 : 0]
            );
          }
        }
      }

      await logAudit({
        userId: actorId,
        action: "UPDATE_SEO_REPORT_SETTINGS",
        module: "seo_keyword_market",
        recordId: projectId,
        details: `Saved client report ON/OFF controls (email=${Boolean(emailEnabled)}, pdf=${Boolean(pdfEnabled)}, freq=${frequency})`,
      });

      return NextResponse.json({ success: true, message: "Client SEO report ON/OFF settings saved!" });
    }

    if (action === "collect_now") {
      const res = await collectKeywordMarketData(Number(body.projectId));
      await generateKeywordAiRecommendations(Number(body.projectId));
      return NextResponse.json({
        ...res,
        message: res.dataForSeoConfigured
          ? `Collected ${res.recordsSaved} live SERP/keyword records!`
          : "DataForSEO credentials not set in .env (API_CONNECTION_REQUIRED); synced available GSC & AI recommendations without fabricating metrics.",
      });
    }

    if (action === "generate_ai_recommendations") {
      const recs = await generateKeywordAiRecommendations(Number(body.projectId));
      return NextResponse.json({ success: true, recommendations: recs, message: `Generated ${recs.length} AI SEO recommendations.` });
    }

    if (action === "send_report_now") {
      const res = await generateAndDeliverClientReport({ projectId: Number(body.projectId), force: true });
      return NextResponse.json({
        ...res,
        pdfBuffer: undefined,
        message: `Report processed (Email sent: ${Boolean((res as any).emailSent)}, PDF generated: ${Boolean((res as any).pdfGenerated)}).`,
      });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
