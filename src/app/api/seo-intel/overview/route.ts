import { NextRequest, NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import {
  getMonitoredWebsites,
  getTargetCountries,
  getCompetitors,
  getIntelKeywords,
  getRecommendations,
  getExperiments,
  getContentOpportunities,
  getSchedules,
  getAlerts,
  getApiProviders,
  getActualWebsiteLeadAnalytics,
  getLatestVerifiedMetrics,
} from "@/lib/seo-intel/db";
import { calculateSeoAndSmoScore } from "@/lib/seo-intel/scoring";
import { getIsolatedDemoDataset } from "@/lib/seo-intel/demo-fixtures";

export const dynamic = "force-dynamic";

function parseJsonSafe<T>(v: any, fallback: T): T {
  if (v === null || v === undefined) return fallback;
  if (typeof v === "object") return v as T;
  try {
    return JSON.parse(String(v)) as T;
  } catch {
    return fallback;
  }
}

// GET /api/seo-intel/overview?demo=0&country=GLOBAL
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const demoMode = searchParams.get("demo") === "1";
    const country = (searchParams.get("country") || "GLOBAL").toUpperCase();

    if (demoMode) {
      const demo = getIsolatedDemoDataset();
      return NextResponse.json({
        success: true,
        demo_mode: true,
        demo_banner: demo.banner,
        verified_metrics: demo.metrics,
        competitors: demo.competitors,
        score_breakdown: calculateSeoAndSmoScore({
          technical: {
            has_https: true,
            has_robots_txt: true,
            has_sitemap_ref: true,
            has_viewport_meta: true,
            response_time_ms: 420,
          },
          on_page: {
            has_meta_title: true,
            title_length_optimal: true,
            has_meta_description: true,
            desc_length_optimal: true,
            has_single_h1: true,
            has_canonical: true,
            has_schema: true,
            images_missing_alt_ratio: 0.05,
          },
          content: {
            word_count: 1350,
            has_h2_h3_hierarchy: true,
            internal_links_count: 14,
            has_faqs_or_case_studies: true,
          },
          off_page: null,
          keywords: null,
          conversion: {
            has_contact_form: true,
            has_quote_form: true,
            has_whatsapp_or_phone_cta: true,
            has_trust_signals: true,
            cta_count: 4,
          },
          smo: null,
        }),
      });
    }

    const [
      websites,
      countries,
      competitors,
      keywords,
      recommendations,
      experiments,
      contentOpportunities,
      schedules,
      alerts,
      providers,
      actualLeads,
      verifiedMetrics,
      pageAudits,
      backlinks,
      smoSnapshots,
      rankSnapshots,
      competitorChanges,
      aiAnalyses,
      reports,
      dataAuditLogs,
      alertRules,
    ] = await Promise.all([
      getMonitoredWebsites(),
      getTargetCountries(),
      getCompetitors(),
      getIntelKeywords(country !== "GLOBAL" ? country : undefined),
      getRecommendations(false),
      getExperiments(),
      getContentOpportunities(false),
      getSchedules(),
      getAlerts(50),
      getApiProviders(),
      getActualWebsiteLeadAnalytics().catch(() => ({
        data_classification: "ACTUAL" as const,
        source_provider: "internal_mysql_crm",
        collected_at: new Date().toISOString(),
        total_leads: 0,
        organic_leads: 0,
        qualified_leads: 0,
        converted_deals: 0,
        inquiry_conversion_rate: null,
        organic_share_percent: null,
        by_country: [],
        by_source: [],
        by_landing_page: [],
        by_service: [],
        conversion_events: [],
        phone_whatsapp_clicks: [],
        recent_leads: [],
      })),
      getLatestVerifiedMetrics({ demoMode: false, limit: 150 }),
      queryDb<any>(`SELECT * FROM seo_intel_page_audits WHERE is_demo = 0 ORDER BY collected_at DESC LIMIT 40`).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_backlink_snapshots WHERE is_demo = 0 ORDER BY collected_at DESC LIMIT 20`).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_smo_snapshots WHERE is_demo = 0 ORDER BY collected_at DESC LIMIT 40`).catch(() => []),
      queryDb<any>(
        `SELECT rs.*, k.keyword FROM seo_intel_rank_snapshots rs
         JOIN seo_intel_keywords k ON rs.keyword_id = k.id
         WHERE rs.is_demo = 0 ORDER BY rs.collected_at DESC LIMIT 100`
      ).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_competitor_changes WHERE is_demo = 0 ORDER BY detected_at DESC LIMIT 50`).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_ai_analyses WHERE is_demo = 0 ORDER BY created_at DESC LIMIT 10`).catch(() => []),
      queryDb<any>(`SELECT id, report_type, period_start, period_end, target_website, contains_demo_data, generated_by, created_at FROM seo_intel_reports ORDER BY created_at DESC LIMIT 20`).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_data_audit_logs ORDER BY created_at DESC LIMIT 30`).catch(() => []),
      queryDb<any>(`SELECT * FROM seo_intel_alert_rules ORDER BY id ASC`).catch(() => []),
    ]);

    const primary = websites.find((w) => w.is_primary) || websites[0];
    const primaryDomain = primary?.domain || "xpertwebsolution.com";

    const ownAuditRaw = pageAudits.find((a) => !a.is_competitor && a.target_website === primaryDomain) || null;
    const ownAudit = ownAuditRaw
      ? {
          ...ownAuditRaw,
          h1_tags: parseJsonSafe(ownAuditRaw.h1_tags, []),
          h2_tags: parseJsonSafe(ownAuditRaw.h2_tags, []),
          h3_tags: parseJsonSafe(ownAuditRaw.h3_tags, []),
          schema_types: parseJsonSafe(ownAuditRaw.schema_types, []),
          missing_elements: parseJsonSafe(ownAuditRaw.missing_elements, []),
          lead_gen_signals: parseJsonSafe(ownAuditRaw.lead_gen_signals, {}),
          social_links: parseJsonSafe(ownAuditRaw.social_links, {}),
          core_web_vitals: parseJsonSafe(ownAuditRaw.core_web_vitals, {}),
        }
      : null;

    const ownBacklink = backlinks.find((b) => !b.is_competitor) || null;
    const ownRanks = rankSnapshots.filter((r) => !r.is_competitor && r.position !== null);
    const ownSmo = smoSnapshots.filter((s) => !s.is_competitor && s.profile_detected);

    const scoreBreakdown = calculateSeoAndSmoScore({
      technical: ownAudit
        ? {
            has_https: Boolean(ownAudit.has_https),
            has_robots_txt: Boolean(ownAudit.has_robots_txt),
            has_sitemap_ref: Boolean(ownAudit.has_sitemap_ref),
            has_viewport_meta: Boolean(ownAudit.has_viewport_meta),
            response_time_ms: ownAudit.response_time_ms,
            broken_links_count: ownAudit.broken_links_count || 0,
          }
        : null,
      on_page: ownAudit
        ? {
            has_meta_title: Boolean(ownAudit.meta_title),
            title_length_optimal:
              Boolean(ownAudit.meta_title) && ownAudit.meta_title.length >= 30 && ownAudit.meta_title.length <= 70,
            has_meta_description: Boolean(ownAudit.meta_description),
            desc_length_optimal:
              Boolean(ownAudit.meta_description) &&
              ownAudit.meta_description.length >= 80 &&
              ownAudit.meta_description.length <= 170,
            has_single_h1: (ownAudit.h1_tags || []).length === 1,
            has_canonical: Boolean(ownAudit.canonical_url),
            has_schema: (ownAudit.schema_types || []).length > 0,
            images_missing_alt_ratio:
              ownAudit.images_total > 0 ? ownAudit.images_missing_alt / ownAudit.images_total : 0,
          }
        : null,
      content: ownAudit
        ? {
            word_count: ownAudit.word_count || 0,
            has_h2_h3_hierarchy: (ownAudit.h2_tags || []).length > 0,
            internal_links_count: ownAudit.internal_links_count || 0,
            has_faqs_or_case_studies: Boolean(ownAudit.lead_gen_signals?.has_case_studies),
          }
        : null,
      off_page: ownBacklink
        ? {
            referring_domains: ownBacklink.referring_domains,
            total_backlinks: ownBacklink.total_backlinks,
            lost_backlinks: ownBacklink.lost_backlinks,
          }
        : null,
      keywords:
        ownRanks.length > 0
          ? {
              total_ranking: ownRanks.length,
              top_3_count: ownRanks.filter((r) => r.position <= 3).length,
              top_10_count: ownRanks.filter((r) => r.position <= 10).length,
            }
          : null,
      conversion: ownAudit
        ? {
            has_contact_form: Boolean(ownAudit.lead_gen_signals?.has_contact_form),
            has_quote_form: Boolean(ownAudit.lead_gen_signals?.has_quote_form),
            has_whatsapp_or_phone_cta: Boolean(
              ownAudit.lead_gen_signals?.has_whatsapp_cta || ownAudit.lead_gen_signals?.has_phone_cta
            ),
            has_trust_signals: Boolean(ownAudit.lead_gen_signals?.has_testimonials),
            cta_count: ownAudit.lead_gen_signals?.cta_count || 0,
          }
        : null,
      smo:
        ownSmo.length > 0
          ? {
              platforms_detected: new Set(ownSmo.map((s) => s.platform)).size,
              avg_posts_per_month: null,
              video_content_present: ownSmo.some((s) => s.platform === "youtube"),
              avg_engagement_rate: null,
            }
          : null,
    });

    const parsedAudits = pageAudits.map((a) => ({
      ...a,
      h1_tags: parseJsonSafe(a.h1_tags, []),
      h2_tags: parseJsonSafe(a.h2_tags, []),
      h3_tags: parseJsonSafe(a.h3_tags, []),
      schema_types: parseJsonSafe(a.schema_types, []),
      missing_elements: parseJsonSafe(a.missing_elements, []),
      lead_gen_signals: parseJsonSafe(a.lead_gen_signals, {}),
      social_links: parseJsonSafe(a.social_links, {}),
      core_web_vitals: parseJsonSafe(a.core_web_vitals, {}),
    }));

    return NextResponse.json({
      success: true,
      demo_mode: false,
      websites,
      countries,
      competitors,
      keywords,
      rank_snapshots: rankSnapshots,
      backlinks,
      smo_snapshots: smoSnapshots,
      page_audits: parsedAudits,
      competitor_changes: competitorChanges,
      recommendations,
      experiments,
      content_opportunities: contentOpportunities,
      schedules,
      alerts,
      providers,
      actual_leads: actualLeads,
      verified_metrics: verifiedMetrics,
      ai_analyses: aiAnalyses.map((a) => ({
        ...a,
        answers_json: parseJsonSafe(a.answers_json, {}),
        evidence_refs: parseJsonSafe(a.evidence_refs, []),
      })),
      reports,
      data_audit_logs: dataAuditLogs,
      alert_rules: alertRules,
      score_breakdown: scoreBreakdown,
      kpis: {
        overall_seo_score: scoreBreakdown.total_score,
        smo_score: scoreBreakdown.smo_score,
        total_ranking_keywords: ownRanks.length,
        top_3_keywords: ownRanks.filter((r) => r.position <= 3).length,
        top_5_keywords: ownRanks.filter((r) => r.position <= 5).length,
        top_10_keywords: ownRanks.filter((r) => r.position <= 10).length,
        actual_website_inquiries: actualLeads.total_leads,
        organic_inquiry_count: actualLeads.organic_leads,
        technical_errors_count: ownAudit ? (ownAudit.missing_elements || []).length : null,
        pending_recommendations: recommendations.filter(
          (r) => r.status === "New" || r.status === "Pending Approval"
        ).length,
        unread_alerts: alerts.filter((a) => !a.is_read).length,
      },
    });
  } catch (err: any) {
    console.error("[API seo-intel/overview] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load SEO Intelligence overview" },
      { status: 500 }
    );
  }
}
