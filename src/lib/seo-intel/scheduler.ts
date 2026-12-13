import { executeDb, queryDb } from "@/lib/db";
import { createSystemNotification } from "@/lib/notifications";
import { crawlPublicUrl } from "@/lib/seo-intel/crawler";
import { syncGscMetricsToPhase4 } from "@/lib/seo-intel/providers";
import { generateRecommendationsFromAudit } from "@/lib/seo-intel/ai-engine";
import {
  getCompetitors,
  getMonitoredWebsites,
  getActualWebsiteLeadAnalytics,
  recordVerifiedMetric,
} from "@/lib/seo-intel/db";
import { normalizeWebsiteTarget } from "@/lib/seo-intel/data-integrity";

// =========================================================================
// AUTOMATED MONITORING, CHANGE DETECTION & ALERT ENGINE (SECTION 9, 14, 19)
// Executes in the background even when nobody is logged into the dashboard.
// =========================================================================

export async function createIntelAlert(params: {
  alert_type: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  message: string;
  affected_website: string;
  target_country?: string;
  source_provider: string;
  evidence_ref?: string | null;
  sendEmail?: boolean;
}) {
  let emailSent = false;
  if (params.sendEmail) {
    try {
      const notif = await createSystemNotification({
        type: "system",
        title: `[SEO Intel Alert] ${params.title}`,
        message: `${params.message}\nWebsite: ${params.affected_website}\nCountry: ${params.target_country || "GLOBAL"}\nSource: ${params.source_provider}`,
        link: "/admin",
        metadata: {
          alert_type: params.alert_type,
          severity: params.severity,
          affected_website: params.affected_website,
          source: params.source_provider,
        },
      });
      emailSent = Boolean(notif.emailSent);
    } catch {
      emailSent = false;
    }
  }

  await executeDb(
    `INSERT INTO seo_intel_alerts (
      alert_type, severity, title, message, affected_website, target_country,
      source_provider, evidence_ref, is_read, email_sent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    [
      params.alert_type,
      params.severity,
      params.title,
      params.message,
      normalizeWebsiteTarget(params.affected_website),
      (params.target_country || "GLOBAL").toUpperCase(),
      params.source_provider,
      params.evidence_ref || null,
      emailSent ? 1 : 0,
    ]
  );
}

/**
 * Persist a crawl snapshot into seo_intel_page_audits + SMO links into seo_intel_smo_snapshots,
 * and record competitor change events when a diff against the previous crawl is detected.
 */
export async function crawlAndRecordSite(params: {
  url: string;
  target_country?: string;
  is_competitor?: boolean;
  competitor_id?: number;
  competitor_name?: string;
}) {
  const domain = normalizeWebsiteTarget(params.url);
  const country = (params.target_country || "GLOBAL").toUpperCase();
  const res = await crawlPublicUrl(params.url, {
    isCompetitor: Boolean(params.is_competitor),
    targetCountry: country,
  });

  if (!res.success || !res.parsed) {
    if (!params.is_competitor) {
      await createIntelAlert({
        alert_type: "website_downtime",
        severity: "critical",
        title: `Website Crawl Issue on ${domain}`,
        message: res.error || `HTTP ${res.http_status} returned while crawling ${params.url}`,
        affected_website: domain,
        target_country: country,
        source_provider: "public_crawler",
        evidence_ref: params.url,
        sendEmail: true,
      });
    }
    return { success: false, error: res.error, http_status: res.http_status };
  }

  const p = res.parsed;
  const collectedAtMysql = new Date().toISOString().slice(0, 19).replace("T", " ");

  // Check previous snapshot for change detection
  const prevRows = await queryDb<any>(
    `SELECT meta_title, meta_description, word_count, lead_gen_signals
     FROM seo_intel_page_audits
     WHERE target_website = ? AND page_url = ? AND is_demo = 0
     ORDER BY collected_at DESC LIMIT 1`,
    [domain, res.url]
  );

  await executeDb(
    `INSERT INTO seo_intel_page_audits (
      target_website, page_url, target_country, is_competitor, http_status, response_time_ms,
      robots_allowed, meta_title, meta_description, canonical_url, h1_tags, h2_tags, h3_tags,
      schema_types, word_count, images_total, images_missing_alt, internal_links_count,
      external_links_count, broken_links_count, has_https, has_viewport_meta, has_sitemap_ref,
      has_robots_txt, duplicate_content_hash, core_web_vitals, missing_elements,
      lead_gen_signals, social_links, data_classification, confidence_level, source_provider,
      collected_at, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OBSERVED', 'HIGH', 'public_crawler', ?, 0)`,
    [
      domain,
      res.url,
      country,
      params.is_competitor ? 1 : 0,
      res.http_status,
      res.response_time_ms,
      res.robots_allowed ? 1 : 0,
      p.meta_title,
      p.meta_description,
      p.canonical_url,
      JSON.stringify(p.h1_tags),
      JSON.stringify(p.h2_tags),
      JSON.stringify(p.h3_tags),
      JSON.stringify(p.schema_types),
      p.word_count,
      p.images_total,
      p.images_missing_alt,
      p.internal_links_count,
      p.external_links_count,
      res.broken_links_count || 0,
      res.has_https ? 1 : 0,
      p.has_viewport_meta ? 1 : 0,
      res.has_sitemap_ref ? 1 : 0,
      res.has_robots_txt ? 1 : 0,
      p.duplicate_content_hash,
      JSON.stringify({ lcp_ms: null, cls: null, inp_ms: null, performance_score: null }),
      JSON.stringify(p.missing_elements),
      JSON.stringify(p.lead_gen_signals),
      JSON.stringify(p.social_links),
      collectedAtMysql,
    ]
  );

  // Record verified metrics into Central Integrity Ledger
  for (const vm of res.verified_metrics) {
    await recordVerifiedMetric(vm).catch(() => {});
  }

  // Record observed SMO profiles (only what is publicly observable from HTML links)
  const platforms = ["facebook", "instagram", "linkedin", "youtube", "x"] as const;
  for (const plat of platforms) {
    const profileUrl = p.social_links[plat] || null;
    await executeDb(
      `INSERT INTO seo_intel_smo_snapshots (
        target_website, is_competitor, platform, profile_url, profile_detected,
        missing_status, source_provider, data_classification, confidence_level, collected_at, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, 'public_crawler', 'OBSERVED', ?, ?, 0)`,
      [
        domain,
        params.is_competitor ? 1 : 0,
        plat,
        profileUrl,
        profileUrl ? 1 : 0,
        profileUrl ? "API_CONNECTION_REQUIRED" : "DATA_NOT_AVAILABLE",
        profileUrl ? "HIGH" : "LOW",
        collectedAtMysql,
      ]
    );
  }

  // Competitor Change Tracker Diff (Section 19B)
  if (params.is_competitor && prevRows.length > 0 && params.competitor_id) {
    const prev = prevRows[0];
    if (prev.meta_title !== p.meta_title || prev.meta_description !== p.meta_description) {
      await executeDb(
        `INSERT INTO seo_intel_competitor_changes (
          competitor_id, competitor_name, website_url, changed_page_url,
          previous_info, new_info, change_category, importance_level,
          seo_relevance_evaluated, possible_seo_impact, recommended_action,
          source_provider, data_classification, confidence_level, detected_at, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, 'title_description_change', 'medium', 1, ?, ?, 'public_crawler', 'OBSERVED', 'HIGH', ?, 0)`,
        [
          params.competitor_id,
          params.competitor_name || domain,
          params.url,
          res.url,
          `Title: ${prev.meta_title || "N/A"} | Desc: ${prev.meta_description || "N/A"}`,
          `Title: ${p.meta_title || "N/A"} | Desc: ${p.meta_description || "N/A"}`,
          "Competitor modified snippet positioning or target keywords in page title/description.",
          "Review competitor's updated value proposition and compare CTR focus keywords.",
          collectedAtMysql,
        ]
      );
    }

    const prevWordCount = Number(prev.word_count || 0);
    if (Math.abs(p.word_count - prevWordCount) >= 200) {
      await executeDb(
        `INSERT INTO seo_intel_competitor_changes (
          competitor_id, competitor_name, website_url, changed_page_url,
          previous_info, new_info, change_category, importance_level,
          seo_relevance_evaluated, possible_seo_impact, recommended_action,
          source_provider, data_classification, confidence_level, detected_at, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, 'new_blog_post', 'medium', 1, ?, ?, 'public_crawler', 'OBSERVED', 'HIGH', ?, 0)`,
        [
          params.competitor_id,
          params.competitor_name || domain,
          params.url,
          res.url,
          `word_count=${prevWordCount}`,
          `word_count=${p.word_count}`,
          "Significant content expansion or restructuring observed on competitor landing page.",
          "Audit topical coverage against our equivalent service page and expand missing FAQs/proof.",
          collectedAtMysql,
        ]
      );
    }
  }

  // Generate evidence-based recommendations for primary website
  if (!params.is_competitor) {
    await generateRecommendationsFromAudit({
      pageUrl: res.url,
      targetCountry: country,
      missingElements: p.missing_elements,
      imagesMissingAlt: p.images_missing_alt,
      wordCount: p.word_count,
      hasSchema: p.schema_types.length > 0,
      leadGenSignals: p.lead_gen_signals,
      collectedAt: new Date().toISOString(),
    });
  }

  return {
    success: true,
    http_status: res.http_status,
    response_time_ms: res.response_time_ms,
    word_count: p.word_count,
    missing_elements: p.missing_elements,
  };
}

/**
 * Execute a scheduled monitoring job (daily_health, biweekly_competitor_seo,
 * monthly_growth_report, bimonthly_strategy, quarterly_eval).
 */
export async function executeScheduledJob(
  jobKey: string,
  triggerSource: "cron" | "manual" | "retry" = "manual"
): Promise<{ success: boolean; job_run_id: number; summary: Record<string, any> }> {
  const startedMysql = new Date().toISOString().slice(0, 19).replace("T", " ");
  const runInsert: any = await executeDb(
    `INSERT INTO seo_intel_job_runs (job_key, trigger_source, status, started_at)
     VALUES (?, ?, 'running', ?)`,
    [jobKey, triggerSource, startedMysql]
  );
  const jobRunId = runInsert?.insertId || 0;

  try {
    const websites = await getMonitoredWebsites();
    const primary = websites.find((w) => w.is_primary) || websites[0];
    const summary: Record<string, any> = {
      jobKey,
      primaryWebsite: primary?.url || "https://xpertwebsolution.com",
      crawledSites: 0,
      competitorsChecked: 0,
      reportId: null,
    };

    if (primary) {
      const ownCrawl = await crawlAndRecordSite({
        url: primary.url,
        target_country: "GLOBAL",
        is_competitor: false,
      });
      summary.crawledSites += 1;
      summary.ownStatus = ownCrawl;
      summary.gscSync = await syncGscMetricsToPhase4(primary.domain).catch((e) => ({
        success: false,
        message: e?.message || "GSC sync skipped",
      }));
    }

    if (jobKey !== "daily_health") {
      const competitors = await getCompetitors();
      for (const comp of competitors.slice(0, 25)) {
        await crawlAndRecordSite({
          url: comp.url,
          target_country: comp.target_country,
          is_competitor: true,
          competitor_id: comp.id,
          competitor_name: comp.name,
        });
        summary.competitorsChecked += 1;
      }
    }

    if (jobKey === "monthly_growth_report" || jobKey === "biweekly_competitor_seo") {
      const leads = await getActualWebsiteLeadAnalytics();
      const now = new Date();
      const periodEnd = now.toISOString().slice(0, 10);
      const daysBack = jobKey === "monthly_growth_report" ? 30 : 15;
      const periodStart = new Date(now.getTime() - daysBack * 86400000).toISOString().slice(0, 10);

      const reportPayload = {
        generated_at: now.toISOString(),
        period_start: periodStart,
        period_end: periodEnd,
        target_website: primary?.domain || "xpertwebsolution.com",
        summary,
        actual_leads: leads,
        data_integrity_notice:
          "All metrics strictly separated by classification (ACTUAL, OBSERVED, ESTIMATED, CALCULATED). Zero fabricated values.",
      };

      const repRes: any = await executeDb(
        `INSERT INTO seo_intel_reports (report_type, period_start, period_end, target_website, report_payload, contains_demo_data, generated_by)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        [
          jobKey === "monthly_growth_report" ? "monthly_30d" : "biweekly_15d",
          periodStart,
          periodEnd,
          primary?.domain || "xpertwebsolution.com",
          JSON.stringify(reportPayload),
          triggerSource === "cron" ? "Automated Scheduler" : "Manual Trigger",
        ]
      );
      summary.reportId = repRes?.insertId || null;

      await createIntelAlert({
        alert_type: "scheduled_report_completed",
        severity: "low",
        title: `Scheduled ${jobKey} Completed`,
        message: `Automated monitoring cycle finished. Crawled ${summary.crawledSites} primary site and ${summary.competitorsChecked} competitors.`,
        affected_website: primary?.domain || "xpertwebsolution.com",
        source_provider: "seo_intel_scheduler",
        sendEmail: false,
      });
    }

    await executeDb(
      `UPDATE seo_intel_job_runs SET status = 'completed', summary = ?, completed_at = NOW() WHERE id = ?`,
      [JSON.stringify(summary), jobRunId]
    );
    await executeDb(
      `UPDATE seo_intel_schedules
       SET last_run_at = NOW(), next_run_at = DATE_ADD(NOW(), INTERVAL interval_days DAY)
       WHERE job_key = ?`,
      [jobKey]
    );

    return { success: true, job_run_id: jobRunId, summary };
  } catch (err: any) {
    await executeDb(
      `UPDATE seo_intel_job_runs SET status = 'failed', error_message = ?, completed_at = NOW() WHERE id = ?`,
      [err?.message || "Job execution failed", jobRunId]
    );
    throw err;
  }
}

/**
 * Evaluate due schedules (called by external cron script every hour/day).
 */
export async function runDueSchedules(): Promise<{ executed: string[] }> {
  const dueRows = await queryDb<any>(
    `SELECT job_key FROM seo_intel_schedules
     WHERE is_enabled = 1 AND (next_run_at IS NULL OR next_run_at <= NOW())`
  );
  const executed: string[] = [];
  for (const row of dueRows) {
    await executeScheduledJob(row.job_key, "cron").catch(() => {});
    executed.push(row.job_key);
  }
  return { executed };
}
