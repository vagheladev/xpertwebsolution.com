import { jsPDF } from "jspdf";
import fs from "fs";
import path from "path";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { COMPANY_INFO } from "@/data/company";
import { buildBrandedEmailTemplate, sendMailWithFailover } from "@/lib/mailer";
import { fetchGscSearchAnalytics } from "@/lib/seo-google";
import {
  ensureKeywordMarketTables,
  getClientReportConfig,
  REPORT_MODULE_KEYS,
  REPORT_MODULE_LABELS,
} from "@/lib/keyword-market-db";
import {
  fetchDataForSeoKeywordMetrics,
  fetchDataForSeoSerpLive,
  isDataForSeoConfigured,
} from "@/lib/seo-intel/dataforseo";

export async function collectKeywordMarketData(projectId: number) {
  await ensureKeywordMarketTables();

  const projects: any[] = await queryDb(`SELECT * FROM seo_projects WHERE id = ? LIMIT 1`, [projectId]);
  if (projects.length === 0) throw new Error("SEO Project not found");
  const project = projects[0];

  const keywords: any[] = await queryDb(
    `SELECT * FROM seo_keywords WHERE (project_id = ? OR project_id IS NULL) AND is_active = 1 ORDER BY id DESC LIMIT 50`,
    [projectId]
  );
  const competitors: any[] = await queryDb(
    `SELECT * FROM seo_competitors WHERE project_id = ? AND is_active = 1`,
    [projectId]
  );

  const compDomains = competitors.map((c) => c.competitor_domain);
  const periodKey = new Date().toISOString().slice(0, 10);
  let recordsSaved = 0;

  if (!isDataForSeoConfigured()) {
    await executeDb(
      `INSERT INTO seo_collection_logs (project_id, job_type, status, records_saved, message)
       VALUES (?, 'dataforseo_serp_collect', 'skipped', 0, ?)`,
      [projectId, "API_CONNECTION_REQUIRED: Configure DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in .env"]
    );
  } else if (keywords.length > 0) {
    // 1. Collect Search Volume, CPC & Difficulty
    const kwTexts = keywords.map((k) => k.keyword);
    const metricsRes = await fetchDataForSeoKeywordMetrics({
      keywords: kwTexts,
      country: project.default_country || "IN",
      projectId,
    });

    if (metricsRes.success) {
      for (const m of metricsRes.items) {
        const matched = keywords.find((k) => k.keyword.toLowerCase() === String(m.keyword).toLowerCase());
        if (!matched) continue;
        await executeDb(
          `INSERT INTO seo_keyword_metrics (project_id, keyword_id, keyword, search_volume, keyword_difficulty, cpc, competition_level, search_intent, country, data_source, data_classification, confidence_indicator, collected_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'dataforseo', 'estimated', 'high', NOW())`,
          [
            projectId,
            matched.id,
            matched.keyword,
            m.searchVolume,
            m.keywordDifficulty,
            m.cpc,
            m.competitionLevel,
            matched.intent || "commercial",
            project.default_country || "IN",
          ]
        );
        await executeDb(
          `UPDATE seo_keywords SET search_volume = COALESCE(?, search_volume), difficulty = COALESCE(?, difficulty), cpc = COALESCE(?, cpc) WHERE id = ?`,
          [m.searchVolume, m.keywordDifficulty, m.cpc, matched.id]
        );
        recordsSaved++;
      }
    }

    // 2. Collect Live Google SERP positions for keywords (desktop & mobile)
    for (const kw of keywords.slice(0, 20)) {
      const device = kw.device === "mobile" ? "mobile" : "desktop";
      const serp = await fetchDataForSeoSerpLive({
        keyword: kw.keyword,
        targetDomain: project.domain,
        competitorDomains: compDomains,
        country: kw.country || project.default_country || "IN",
        device,
        projectId,
      });

      if (serp.success) {
        const prevPos = kw.current_rank ? Number(kw.current_rank) : null;
        const newPos = serp.ourPosition ?? null;
        const delta = prevPos !== null && newPos !== null ? prevPos - newPos : 0; // positive = improved

        await executeDb(
          `INSERT INTO seo_keyword_rankings (project_id, keyword_id, keyword, position, previous_position, position_delta, ranked_url, device, country, location, search_engine, serp_features_json, data_source, data_classification, confidence_indicator, collected_at, period_key)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'google', ?, 'dataforseo', 'estimated', 'high', NOW(), ?)`,
          [
            projectId,
            kw.id,
            kw.keyword,
            newPos,
            prevPos,
            delta,
            serp.ourUrl || null,
            device,
            kw.country || project.default_country || "IN",
            kw.location || project.default_location || "India",
            JSON.stringify(serp.serpFeatures || []),
            periodKey,
          ]
        );

        await executeDb(
          `UPDATE seo_keywords SET previous_rank = current_rank, current_rank = ?, target_url = COALESCE(?, target_url) WHERE id = ?`,
          [newPos, serp.ourUrl, kw.id]
        );
        recordsSaved++;

        for (const hit of serp.competitorHits || []) {
          const compObj = competitors.find((c) =>
            c.competitor_domain.toLowerCase().includes(hit.domain.toLowerCase())
          );
          if (!compObj) continue;
          await executeDb(
            `INSERT INTO seo_competitor_rankings (project_id, competitor_id, keyword, position, ranked_url, device, country, data_source, data_classification, confidence_indicator, collected_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'dataforseo', 'estimated', 'high', NOW())`,
            [
              projectId,
              compObj.id,
              kw.keyword,
              hit.position,
              hit.url,
              device,
              kw.country || project.default_country || "IN",
            ]
          );

          if (newPos === null || hit.position < newPos) {
            await executeDb(
              `INSERT INTO seo_keyword_gaps (project_id, keyword, our_position, competitor_domain, competitor_position, search_volume, keyword_difficulty, opportunity_score, data_source, collected_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'dataforseo', NOW())`,
              [
                projectId,
                kw.keyword,
                newPos,
                compObj.competitor_domain,
                hit.position,
                kw.search_volume || null,
                kw.difficulty || null,
                Math.max(10, 100 - hit.position * 2),
              ]
            );
          }
          recordsSaved++;
        }
      }
    }

    await executeDb(
      `INSERT INTO seo_collection_logs (project_id, job_type, status, records_saved, message)
       VALUES (?, 'dataforseo_serp_collect', 'success', ?, 'Collected live DataForSEO SERP & keyword metrics')`,
      [projectId, recordsSaved]
    );
  }

  // 3. Also sync verified GSC actuals (kept separate from third-party estimates)
  let gscActualsCount = 0;
  try {
    const endDate = new Date().toISOString().slice(0, 10);
    const startDate = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
    const gscRes = await fetchGscSearchAnalytics({
      startDate,
      endDate,
      rowLimit: 50,
    });
    if (gscRes.isConnected && Array.isArray(gscRes.queries)) {
      gscActualsCount = gscRes.queries.length;
      await executeDb(
        `INSERT INTO seo_collection_logs (project_id, job_type, status, records_saved, message)
         VALUES (?, 'gsc_actual_sync', 'success', ?, 'Synced verified Google Search Console actuals')`,
        [projectId, gscActualsCount]
      );
    }
  } catch {}

  return {
    success: true,
    dataForSeoConfigured: isDataForSeoConfigured(),
    recordsSaved,
    gscActualsCount,
  };
}

export async function generateKeywordAiRecommendations(projectId: number) {
  await ensureKeywordMarketTables();

  const keywords: any[] = await queryDb(
    `SELECT * FROM seo_keywords WHERE (project_id = ? OR project_id IS NULL) AND is_active = 1`,
    [projectId]
  );
  const gaps: any[] = await queryDb(
    `SELECT * FROM seo_keyword_gaps WHERE project_id = ? ORDER BY opportunity_score DESC LIMIT 10`,
    [projectId]
  );
  const declines: any[] = await queryDb(
    `SELECT * FROM seo_keyword_rankings WHERE project_id = ? AND position_delta < 0 ORDER BY collected_at DESC LIMIT 10`,
    [projectId]
  );

  await executeDb(`DELETE FROM seo_recommendations WHERE project_id = ? AND is_resolved = 0`, [projectId]);

  const created: any[] = [];

  for (const d of declines.slice(0, 5)) {
    const rec = {
      priority: Math.abs(d.position_delta) >= 5 ? "Critical" : "High",
      what_happened: `Keyword "${d.keyword}" dropped ${Math.abs(d.position_delta)} positions (from #${d.previous_position} to #${d.position}) on ${d.device}.`,
      why_it_matters: "Ranking drops on tracked commercial keywords directly reduce qualified organic impressions and clicks.",
      affected_target: `${d.keyword} (${d.ranked_url || "Primary Landing Page"})`,
      next_action: `Refresh title tag, H1, and add 2-3 internal links from high-authority pages pointing to ${d.ranked_url || "the target page"}.`,
      expected_outcome: `Estimated +${Math.min(8, Math.abs(d.position_delta) + 2)} position recovery over 2-4 weeks (Estimate).`,
      data_source: d.data_source || "seo_keyword_rankings",
    };
    await executeDb(
      `INSERT INTO seo_recommendations (project_id, priority, what_happened, why_it_matters, affected_target, next_action, expected_outcome, data_source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [projectId, rec.priority, rec.what_happened, rec.why_it_matters, rec.affected_target, rec.next_action, rec.expected_outcome, rec.data_source]
    );
    created.push(rec);
  }

  for (const g of gaps.slice(0, 5)) {
    const rec = {
      priority: "High",
      what_happened: `Competitor ${g.competitor_domain} ranks #${g.competitor_position} for "${g.keyword}" while your site is at ${g.our_position ? "#" + g.our_position : "Unranked"}.`,
      why_it_matters: "Closing competitor keyword gaps captures high-intent searchers currently visiting rival domains.",
      affected_target: g.keyword,
      next_action: `Create or optimize a dedicated landing page targeting "${g.keyword}" with schema markup and comparison FAQs.`,
      expected_outcome: "Estimated entry into Google Top 15 within 30-45 days (Estimate).",
      data_source: g.data_source || "seo_keyword_gaps",
    };
    await executeDb(
      `INSERT INTO seo_recommendations (project_id, priority, what_happened, why_it_matters, affected_target, next_action, expected_outcome, data_source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [projectId, rec.priority, rec.what_happened, rec.why_it_matters, rec.affected_target, rec.next_action, rec.expected_outcome, rec.data_source]
    );
    created.push(rec);
  }

  if (created.length === 0 && keywords.length > 0) {
    const unranked = keywords.filter((k) => !k.current_rank || k.current_rank > 10).slice(0, 5);
    for (const k of unranked) {
      const rec = {
        priority: "Medium",
        what_happened: `Keyword "${k.keyword}" is currently ${k.current_rank ? `ranked #${k.current_rank}` : "awaiting live SERP collection"}.`,
        why_it_matters: "Pages outside the Top 10 receive less than 5% of total Google search clicks.",
        affected_target: `${k.keyword} (${k.target_url || "/"})`,
        next_action: `Optimize page <title>, H1, and meta description for "${k.keyword}" and run live SERP tracking.`,
        expected_outcome: "Estimated +15-30% organic CTR improvement once in Top 10 (Estimate).",
        data_source: "seo_keywords",
      };
      await executeDb(
        `INSERT INTO seo_recommendations (project_id, priority, what_happened, why_it_matters, affected_target, next_action, expected_outcome, data_source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [projectId, rec.priority, rec.what_happened, rec.why_it_matters, rec.affected_target, rec.next_action, rec.expected_outcome, rec.data_source]
      );
      created.push(rec);
    }
  }

  return created;
}

function loadLogoDataUrl(): string | null {
  try {
    const p1 = path.join(process.cwd(), "public", "logo-xpertwebsolution.png");
    const p2 = path.join(process.cwd(), "public", "logo.png");
    const target = fs.existsSync(p1) ? p1 : p2;
    if (fs.existsSync(target)) {
      return `data:image/png;base64,${fs.readFileSync(target).toString("base64")}`;
    }
  } catch {}
  return null;
}

export function buildKeywordMarketPdf(params: {
  project: any;
  periodKey: string;
  enabledModules: Record<string, boolean>;
  keywords: any[];
  rankings: any[];
  competitors: any[];
  gaps: any[];
  recommendations: any[];
}): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = loadLogoDataUrl();

  // Clean white letterhead: LEFT = Logo + Name + Slogan, RIGHT = Address + Contact
  if (logo) {
    try {
      doc.addImage(logo, "PNG", 12, 10, 18, 12);
    } catch {}
  }
  const brandX = logo ? 33 : 12;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(COMPANY_INFO.name, brandX, 15.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(3, 105, 161);
  doc.text(COMPANY_INFO.tagline, brandX, 20.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("505 - Valam Hub, The Business Harbour", 198, 12.5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  doc.text("Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India", 198, 17, { align: "right" });
  doc.text(`Email: ${COMPANY_INFO.email}  |  Phone: ${COMPANY_INFO.contactNumberDisplay}`, 198, 21.5, {
    align: "right",
  });
  doc.text("Web: www.xpertwebsolution.com", 198, 26, { align: "right" });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(12, 30.5, 198, 30.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Full Keyword Market Rank Analysis: ${params.project.project_name}`, 12, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Website: ${params.project.base_url}  |  Country: ${params.project.default_country}  |  Period: ${params.periodKey}`,
    12,
    43.5
  );

  let y = 52;
  const checkPage = () => {
    if (y > 270) {
      doc.addPage();
      y = 18;
    }
  };

  if (params.enabledModules.full_keyword_market_rank || params.enabledModules.google_ranking_monitoring || params.enabledModules.keyword_research) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text("Keyword Rankings, Volume & Difficulty", 12, y);
    y += 5.5;
    doc.setFontSize(7.8);
    doc.line(12, y - 3, 198, y - 3);
    doc.text("Keyword", 13, y);
    doc.text("Rank", 92, y);
    doc.text("Vol", 110, y);
    doc.text("KD", 128, y);
    doc.text("Device", 142, y);
    doc.text("Intent", 162, y);
    doc.text("Country", 184, y);
    doc.line(12, y + 2, 198, y + 2);
    y += 6;

    doc.setFont("helvetica", "normal");
    for (const k of params.keywords.slice(0, 30)) {
      checkPage();
      doc.text(String(k.keyword).slice(0, 40), 13, y);
      doc.text(k.current_rank ? `#${k.current_rank}` : "N/A", 92, y);
      doc.text(k.search_volume ? String(k.search_volume) : "N/A", 110, y);
      doc.text(k.difficulty ? String(k.difficulty) : "N/A", 128, y);
      doc.text(String(k.device || "desktop"), 142, y);
      doc.text(String(k.intent || "commercial"), 162, y);
      doc.text(String(k.country || "IN"), 184, y);
      y += 5;
    }
    y += 5;
  }

  if (params.enabledModules.competitor_market_analysis && params.competitors.length > 0) {
    checkPage();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text("Competitor Visibility & Keyword Gaps", 12, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    for (const c of params.competitors) {
      checkPage();
      doc.text(`• ${c.competitor_name} (${c.competitor_domain}) — Visibility: ${c.visibility_score || 0}`, 14, y);
      y += 5;
    }
    for (const g of params.gaps.slice(0, 10)) {
      checkPage();
      doc.text(
        `  Gap: "${g.keyword}" | Competitor ${g.competitor_domain} #${g.competitor_position} vs Ours ${g.our_position ? "#" + g.our_position : "Unranked"}`,
        14,
        y
      );
      y += 4.8;
    }
    y += 4;
  }

  if (params.enabledModules.seo_recommendations && params.recommendations.length > 0) {
    checkPage();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text("AI-Powered SEO Recommendations (Next Actions)", 12, y);
    y += 6;
    doc.setFontSize(8);
    for (const r of params.recommendations.slice(0, 10)) {
      checkPage();
      doc.setFont("helvetica", "bold");
      doc.text(`[${r.priority}] ${r.what_happened}`.slice(0, 95), 14, y);
      y += 4.2;
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(`Next Action: ${r.next_action} (${r.expected_outcome})`, 180);
      doc.text(lines, 16, y);
      y += lines.length * 4.2 + 2.5;
    }
  }

  return Buffer.from(doc.output("arraybuffer"));
}

export async function generateAndDeliverClientReport(params: {
  projectId: number;
  force?: boolean;
}) {
  await ensureKeywordMarketTables();
  const projects: any[] = await queryDb(`SELECT * FROM seo_projects WHERE id = ? LIMIT 1`, [params.projectId]);
  if (projects.length === 0) throw new Error("Project not found");
  const project = projects[0];

  const { settings, modules } = await getClientReportConfig(params.projectId);
  const periodKey = new Date().toISOString().slice(0, 10);
  const frequency = settings.reporting_frequency || "daily";

  if (!params.force) {
    const dup: any[] = await queryDb(
      `SELECT id FROM seo_report_history WHERE project_id = ? AND period_key = ? AND frequency = ? LIMIT 1`,
      [params.projectId, periodKey, frequency]
    );
    if (dup.length > 0) {
      return { success: true, skippedDuplicate: true, message: "Report already generated for this cycle." };
    }
  }

  const enabledModuleKeys = REPORT_MODULE_KEYS.filter((k) => modules[k]);
  if (enabledModuleKeys.length === 0) {
    return { success: true, skippedAllOff: true, message: "All report modules are OFF." };
  }

  const keywords: any[] = await queryDb(
    `SELECT * FROM seo_keywords WHERE (project_id = ? OR project_id IS NULL) AND is_active = 1`,
    [params.projectId]
  );
  const rankings: any[] = await queryDb(
    `SELECT * FROM seo_keyword_rankings WHERE project_id = ? ORDER BY collected_at DESC LIMIT 100`,
    [params.projectId]
  );
  const competitors: any[] = await queryDb(
    `SELECT * FROM seo_competitors WHERE project_id = ? AND is_active = 1`,
    [params.projectId]
  );
  const gaps: any[] = await queryDb(
    `SELECT * FROM seo_keyword_gaps WHERE project_id = ? ORDER BY opportunity_score DESC LIMIT 20`,
    [params.projectId]
  );
  const recommendations: any[] = await queryDb(
    `SELECT * FROM seo_recommendations WHERE project_id = ? AND is_resolved = 0 ORDER BY FIELD(priority,'Critical','High','Medium','Low')`,
    [params.projectId]
  );

  const pdfEnabled = Boolean(settings.pdf_report_enabled);
  const emailEnabled = Boolean(settings.email_report_enabled);

  let pdfBuffer: Buffer | null = null;
  if (pdfEnabled) {
    pdfBuffer = buildKeywordMarketPdf({
      project,
      periodKey,
      enabledModules: modules,
      keywords,
      rankings,
      competitors,
      gaps,
      recommendations,
    });
  }

  const histRes: any = await executeDb(
    `INSERT INTO seo_report_history (project_id, period_key, frequency, included_modules_json, summary_json, pdf_generated, email_sent)
     VALUES (?, ?, ?, ?, ?, ?, 0)
     ON DUPLICATE KEY UPDATE included_modules_json = VALUES(included_modules_json), pdf_generated = VALUES(pdf_generated)`,
    [
      params.projectId,
      periodKey,
      frequency,
      JSON.stringify(enabledModuleKeys),
      JSON.stringify({
        keywordsCount: keywords.length,
        competitorsCount: competitors.length,
        gapsCount: gaps.length,
        recommendationsCount: recommendations.length,
      }),
      pdfEnabled ? 1 : 0,
    ]
  );
  const historyId = histRes.insertId || null;

  await executeDb(
    `INSERT INTO seo_report_delivery_logs (project_id, report_history_id, channel, recipient, status, reason)
     VALUES (?, ?, 'pdf', ?, ?, ?)`,
    [
      params.projectId,
      historyId,
      settings.recipient_email || project.client_email || "vagheladevr@gmail.com",
      pdfEnabled ? "sent" : "skipped",
      pdfEnabled ? "PDF generated" : "PDF Report toggle is OFF",
    ]
  );

  const recipient = settings.recipient_email || project.client_email || "vagheladevr@gmail.com";
  let emailSent = false;

  if (emailEnabled && recipient) {
    const enabledListHtml = enabledModuleKeys
      .map((k) => `<li>${REPORT_MODULE_LABELS[k]}</li>`)
      .join("");

    const html = buildBrandedEmailTemplate({
      title: `SEO & Keyword Market Rank Report: ${project.project_name}`,
      subtitle: `Reporting Cycle: ${frequency.toUpperCase()} (${periodKey})`,
      badgeText: "SEO Intelligence",
      bodyHtml: `
        <p style="margin: 0 0 12px;">Executive SEO &amp; Keyword Market Rank summary for <strong>${project.project_name}</strong> (${project.base_url}).</p>
        <p style="margin: 0 0 10px;"><strong>Tracked Keywords:</strong> ${keywords.length} &bull; <strong>Competitors:</strong> ${competitors.length} &bull; <strong>Keyword Gaps:</strong> ${gaps.length} &bull; <strong>AI Recommendations:</strong> ${recommendations.length}</p>
        <div style="margin: 12px 0; font-size: 13px;"><strong>Included Modules:</strong><ul style="margin: 6px 0 0 18px;">${enabledListHtml}</ul></div>
        <p style="font-size: 12px; color: #475569;">${pdfEnabled ? "The branded PDF report is attached." : "PDF generation is currently disabled in client report settings."}</p>
      `,
      ctaLabel: "Open Keyword Market Center",
      ctaUrl: `${COMPANY_INFO.website}/admin`,
    });

    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} SEO`,
      to: recipient,
      subject: `[SEO Report] ${project.project_name} — ${periodKey}`,
      html,
      attachments: pdfBuffer
        ? [
            {
              filename: `${project.domain}-Keyword-Market-Report-${periodKey}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ]
        : undefined,
    });
    emailSent = true;
    await executeDb(`UPDATE seo_client_report_settings SET last_sent_at = NOW() WHERE project_id = ?`, [
      params.projectId,
    ]);
    if (historyId) {
      await executeDb(`UPDATE seo_report_history SET email_sent = 1 WHERE id = ?`, [historyId]);
    }
  }

  await executeDb(
    `INSERT INTO seo_report_delivery_logs (project_id, report_history_id, channel, recipient, status, reason)
     VALUES (?, ?, 'email', ?, ?, ?)`,
    [
      params.projectId,
      historyId,
      recipient,
      emailSent ? "sent" : "skipped",
      emailEnabled ? "Email dispatched" : "Email Report toggle is OFF",
    ]
  );

  await logAudit({
    action: "SEO_REPORT_DELIVERY",
    module: "seo_keyword_market",
    recordId: params.projectId,
    details: `Report generated for project #${params.projectId} (email=${emailSent}, pdf=${pdfEnabled})`,
  });

  return { success: true, emailSent, pdfGenerated: pdfEnabled, pdfBuffer };
}

export async function runScheduledKeywordMarketReports() {
  await ensureKeywordMarketTables();
  const projects: any[] = await queryDb(`SELECT id FROM seo_projects WHERE is_active = 1`);
  const results: any[] = [];
  for (const p of projects) {
    try {
      const { settings } = await getClientReportConfig(p.id);
      const freq = settings?.reporting_frequency || "daily";
      const lastSent = settings?.last_sent_at ? new Date(settings.last_sent_at).getTime() : 0;
      const hoursSince = (Date.now() - lastSent) / 3600000;
      const due =
        lastSent === 0 ||
        (freq === "daily" && hoursSince >= 23) ||
        (freq === "weekly" && hoursSince >= 24 * 7 - 1) ||
        (freq === "every_15_days" && hoursSince >= 24 * 15 - 1) ||
        (freq === "monthly" && hoursSince >= 24 * 30 - 1);
      if (due) {
        const res = await generateAndDeliverClientReport({ projectId: p.id, force: false });
        results.push({ projectId: p.id, ...res, pdfBuffer: undefined });
      }
    } catch (err: any) {
      results.push({ projectId: p.id, success: false, error: err.message });
    }
  }
  return { success: true, processed: results.length, results };
}
