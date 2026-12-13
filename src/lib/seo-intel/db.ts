import { executeDb, queryDb, logAudit } from "@/lib/db";
import { encryptSeoToken, decryptSeoToken } from "@/lib/seo-crypto";
import {
  validateMetric,
  resolveSnapshotRevision,
  normalizeWebsiteTarget,
  DataIntegrityError,
} from "@/lib/seo-intel/data-integrity";
import type {
  VerifiedMetric,
  VerifiedMetricInput,
  MonitoredWebsite,
  TargetCountry,
  CompetitorRecord,
  IntelKeyword,
  AiRecommendationRecord,
  SeoExperimentRecord,
  ContentBriefRecord,
  ScheduleConfig,
  AlertRecord,
} from "@/types/seo-intel";

// =========================================================================
// PHASE 4: CENTRALIZED DB REPOSITORY (MYSQL)
// Every metric write passes through the Central Data Integrity Engine.
// Historical snapshots are never overwritten.
// =========================================================================

function safeJsonParse<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val as T;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

/**
 * Persist a validated metric into seo_intel_verified_metrics + audit log.
 * Rejects invalid/fabricated records and preserves prior period revisions.
 */
export async function recordVerifiedMetric(
  input: VerifiedMetricInput
): Promise<{ saved: boolean; action: string; metric: VerifiedMetric }> {
  const validated = validateMetric(input);

  // Record audit trail for every validation pass or rejection
  await executeDb(
    `INSERT INTO seo_intel_data_audit_logs
       (metric_name, target_website, source_provider, action, validation_status, details, is_demo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      validated.metric_name,
      validated.target_website,
      validated.source_provider,
      validated.validation_status === "REJECTED" ? "REJECT_METRIC" : "INGEST_METRIC",
      validated.validation_status,
      validated.validation_errors.length > 0
        ? validated.validation_errors.join("; ")
        : `${validated.data_classification} (${validated.confidence_level})`,
      validated.is_demo ? 1 : 0,
    ]
  ).catch(() => {});

  if (validated.validation_status === "REJECTED") {
    throw new DataIntegrityError(
      "METRIC_REJECTED",
      `Metric '${validated.metric_name}' rejected: ${validated.validation_errors.join("; ")}`,
      { validated }
    );
  }

  const periodKey = validated.period_key || validated.collected_at.slice(0, 10);

  const existing = await queryDb<{ checksum: string; revision_number: number }>(
    `SELECT checksum, revision_number
     FROM seo_intel_verified_metrics
     WHERE target_website = ? AND target_country = ? AND metric_name = ?
       AND source_provider = ? AND period_key = ? AND is_demo = ?`,
    [
      validated.target_website,
      validated.target_country,
      validated.metric_name,
      validated.source_provider,
      periodKey,
      validated.is_demo ? 1 : 0,
    ]
  );

  const resolution = resolveSnapshotRevision(validated, existing);
  if (resolution.action === "skip_duplicate") {
    return { saved: false, action: "skip_duplicate", metric: validated };
  }

  validated.revision_number = resolution.revisionNumber;

  const collectedMysql = new Date(validated.collected_at).toISOString().slice(0, 19).replace("T", " ");
  const updatedMysql = new Date(validated.last_updated_at).toISOString().slice(0, 19).replace("T", " ");

  const res: any = await executeDb(
    `INSERT INTO seo_intel_verified_metrics (
      metric_name, metric_value, unit, missing_status, source_provider, source_url_or_ref,
      collected_at, last_updated_at, target_website, target_country, collection_method,
      data_classification, confidence_level, confidence_reason, validation_status,
      calculation_formula, stale_warning, stale_reason, period_key, revision_number, checksum, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      validated.metric_name,
      JSON.stringify(validated.metric_value),
      validated.unit || null,
      validated.missing_status || null,
      validated.source_provider,
      validated.source_url_or_ref || null,
      collectedMysql,
      updatedMysql,
      validated.target_website,
      validated.target_country,
      validated.collection_method,
      validated.data_classification,
      validated.confidence_level,
      validated.confidence_reason,
      validated.validation_status,
      validated.calculation_formula || null,
      validated.stale_warning ? 1 : 0,
      validated.stale_reason || null,
      periodKey,
      validated.revision_number,
      validated.checksum,
      validated.is_demo ? 1 : 0,
    ]
  );

  validated.id = res?.insertId;
  return { saved: true, action: resolution.action, metric: validated };
}

export async function getLatestVerifiedMetrics(params: {
  target_website?: string;
  target_country?: string;
  demoMode?: boolean;
  limit?: number;
}): Promise<VerifiedMetric[]> {
  const isDemo = params.demoMode ? 1 : 0;
  const conditions: string[] = ["is_demo = ?"];
  const args: any[] = [isDemo];

  if (params.target_website) {
    conditions.push("target_website = ?");
    args.push(normalizeWebsiteTarget(params.target_website));
  }
  if (params.target_country) {
    conditions.push("target_country = ?");
    args.push(params.target_country.toUpperCase());
  }

  const limit = Math.min(Number(params.limit) || 100, 500);
  const rows = await queryDb<any>(
    `SELECT * FROM seo_intel_verified_metrics
     WHERE ${conditions.join(" AND ")}
     ORDER BY collected_at DESC, id DESC
     LIMIT ${limit}`,
    args
  );

  return rows.map((r) => ({
    id: r.id,
    metric_name: r.metric_name,
    metric_value: safeJsonParse(r.metric_value, null),
    unit: r.unit,
    missing_status: r.missing_status,
    source_provider: r.source_provider,
    source_url_or_ref: r.source_url_or_ref,
    collected_at: new Date(r.collected_at).toISOString(),
    last_updated_at: new Date(r.last_updated_at).toISOString(),
    target_website: r.target_website,
    target_country: r.target_country,
    collection_method: r.collection_method,
    data_classification: r.data_classification,
    confidence_level: r.confidence_level,
    confidence_reason: r.confidence_reason,
    validation_status: r.validation_status,
    validation_errors: [],
    calculation_formula: r.calculation_formula,
    stale_warning: Boolean(r.stale_warning),
    stale_reason: r.stale_reason,
    period_key: r.period_key,
    revision_number: r.revision_number,
    checksum: r.checksum,
    is_demo: Boolean(r.is_demo),
  }));
}

// --- WEBSITES & COUNTRIES ---

export async function getMonitoredWebsites(): Promise<MonitoredWebsite[]> {
  const rows = await queryDb<any>(
    `SELECT * FROM seo_intel_websites ORDER BY is_primary DESC, id ASC`
  );
  return rows.map((r) => ({
    ...r,
    is_primary: Boolean(r.is_primary),
    is_active: Boolean(r.is_active),
    business_categories: safeJsonParse(r.business_categories, []),
    services: safeJsonParse(r.services, []),
  }));
}

export async function upsertMonitoredWebsite(input: {
  url: string;
  brand_name: string;
  is_primary?: boolean;
  business_categories?: string[];
  services?: string[];
  monitoring_frequency?: string;
  custom_interval_days?: number | null;
  actorName?: string;
}): Promise<number> {
  const domain = normalizeWebsiteTarget(input.url);
  if (input.is_primary) {
    await executeDb(`UPDATE seo_intel_websites SET is_primary = 0`);
  }
  const res: any = await executeDb(
    `INSERT INTO seo_intel_websites (
      domain, url, brand_name, is_primary, business_categories, services, monitoring_frequency, custom_interval_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      url = VALUES(url),
      brand_name = VALUES(brand_name),
      is_primary = VALUES(is_primary),
      business_categories = VALUES(business_categories),
      services = VALUES(services),
      monitoring_frequency = VALUES(monitoring_frequency),
      custom_interval_days = VALUES(custom_interval_days)`,
    [
      domain,
      input.url,
      input.brand_name,
      input.is_primary ? 1 : 0,
      JSON.stringify(input.business_categories || []),
      JSON.stringify(input.services || []),
      input.monitoring_frequency || "15_days",
      input.custom_interval_days || null,
    ]
  );

  await logAudit({
    userName: input.actorName || "Admin",
    action: "UPSERT_WEBSITE",
    module: "SEO_INTEL",
    recordId: domain,
    details: `Configured monitored website ${input.url} (primary=${Boolean(input.is_primary)})`,
  });

  return res?.insertId || 1;
}

export async function getTargetCountries(activeOnly = false): Promise<TargetCountry[]> {
  const sql = activeOnly
    ? `SELECT * FROM seo_intel_countries WHERE is_active = 1 ORDER BY is_initial_core DESC, country_name ASC`
    : `SELECT * FROM seo_intel_countries ORDER BY is_initial_core DESC, country_name ASC`;
  const rows = await queryDb<any>(sql);
  return rows.map((r) => ({
    ...r,
    is_initial_core: Boolean(r.is_initial_core),
    is_active: Boolean(r.is_active),
  }));
}

export async function addTargetCountry(input: {
  country_code: string;
  country_name: string;
  search_engine_domain: string;
  language_code: string;
  url_prefix: string;
}): Promise<number> {
  const res: any = await executeDb(
    `INSERT INTO seo_intel_countries (country_code, country_name, search_engine_domain, language_code, url_prefix, is_initial_core, is_active)
     VALUES (?, ?, ?, ?, ?, 0, 1)
     ON DUPLICATE KEY UPDATE
       country_name = VALUES(country_name),
       search_engine_domain = VALUES(search_engine_domain),
       language_code = VALUES(language_code),
       url_prefix = VALUES(url_prefix),
       is_active = 1`,
    [
      input.country_code.toUpperCase(),
      input.country_name,
      input.search_engine_domain,
      input.language_code,
      input.url_prefix.toLowerCase(),
    ]
  );
  return res?.insertId || 0;
}

// --- COMPETITORS ---

export async function getCompetitors(filters?: {
  website_id?: number;
  competitor_group?: string;
  target_country?: string;
}): Promise<CompetitorRecord[]> {
  const conds: string[] = ["is_active = 1"];
  const args: any[] = [];
  if (filters?.website_id) {
    conds.push("website_id = ?");
    args.push(filters.website_id);
  }
  if (filters?.competitor_group) {
    conds.push("competitor_group = ?");
    args.push(filters.competitor_group);
  }
  if (filters?.target_country) {
    conds.push("target_country = ?");
    args.push(filters.target_country.toUpperCase());
  }

  const rows = await queryDb<any>(
    `SELECT * FROM seo_intel_competitors WHERE ${conds.join(" AND ")} ORDER BY organic_visibility_index DESC, id ASC`,
    args
  );
  return rows.map((r) => ({
    ...r,
    is_manual: Boolean(r.is_manual),
    is_active: Boolean(r.is_active),
    keyword_overlap_score: r.keyword_overlap_score !== null ? Number(r.keyword_overlap_score) : null,
    service_relevance_score: r.service_relevance_score !== null ? Number(r.service_relevance_score) : null,
    organic_visibility_index: r.organic_visibility_index !== null ? Number(r.organic_visibility_index) : null,
  }));
}

export async function addOrUpdateCompetitor(input: {
  website_id?: number;
  name: string;
  url: string;
  competitor_group: string;
  target_country?: string;
  discovery_source?: string;
  keyword_overlap_score?: number | null;
  service_relevance_score?: number | null;
  organic_visibility_index?: number | null;
  visibility_classification?: string | null;
  visibility_source?: string | null;
  is_manual?: boolean;
  notes?: string | null;
}): Promise<number> {
  const domain = normalizeWebsiteTarget(input.url);
  const res: any = await executeDb(
    `INSERT INTO seo_intel_competitors (
      website_id, name, domain, url, competitor_group, target_country, discovery_source,
      keyword_overlap_score, service_relevance_score, organic_visibility_index,
      visibility_classification, visibility_source, is_manual, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      name = VALUES(name),
      url = VALUES(url),
      keyword_overlap_score = COALESCE(VALUES(keyword_overlap_score), keyword_overlap_score),
      service_relevance_score = COALESCE(VALUES(service_relevance_score), service_relevance_score),
      organic_visibility_index = COALESCE(VALUES(organic_visibility_index), organic_visibility_index),
      visibility_classification = COALESCE(VALUES(visibility_classification), visibility_classification),
      visibility_source = COALESCE(VALUES(visibility_source), visibility_source),
      notes = COALESCE(VALUES(notes), notes),
      is_active = 1`,
    [
      input.website_id || 1,
      input.name,
      domain,
      input.url,
      input.competitor_group,
      (input.target_country || "GLOBAL").toUpperCase(),
      input.discovery_source || "manual",
      input.keyword_overlap_score ?? null,
      input.service_relevance_score ?? null,
      input.organic_visibility_index ?? null,
      input.visibility_classification ?? null,
      input.visibility_source ?? null,
      input.is_manual ? 1 : 0,
      input.notes || null,
    ]
  );
  return res?.insertId || 0;
}

export async function removeCompetitor(id: number): Promise<void> {
  await executeDb(`UPDATE seo_intel_competitors SET is_active = 0 WHERE id = ?`, [id]);
}

// --- API PROVIDERS (ENCRYPTED KEYS) ---

export async function getApiProviders() {
  const rows = await queryDb<any>(`SELECT * FROM seo_intel_api_providers ORDER BY id ASC`);
  return rows.map((r) => ({
    id: r.id,
    provider_key: r.provider_key,
    display_name: r.display_name,
    category: r.category,
    hasApiKey: Boolean(r.api_key_encrypted),
    hasApiSecret: Boolean(r.api_secret_encrypted),
    config: safeJsonParse(r.config_json, {}),
    is_configured: Boolean(r.is_configured),
    status: r.status,
    last_success_at: r.last_success_at,
    last_error_at: r.last_error_at,
    last_error_message: r.last_error_message,
    consecutive_failures: r.consecutive_failures,
    daily_quota_limit: r.daily_quota_limit,
    daily_quota_used: r.daily_quota_used,
  }));
}

export async function getDecryptedProviderKey(providerKey: string): Promise<{
  apiKey: string | null;
  apiSecret: string | null;
  config: Record<string, any>;
  isConfigured: boolean;
}> {
  const rows = await queryDb<any>(
    `SELECT api_key_encrypted, api_secret_encrypted, config_json, is_configured
     FROM seo_intel_api_providers WHERE provider_key = ? LIMIT 1`,
    [providerKey]
  );
  if (!rows.length) {
    return { apiKey: null, apiSecret: null, config: {}, isConfigured: false };
  }
  const r = rows[0];
  return {
    apiKey: decryptSeoToken(r.api_key_encrypted),
    apiSecret: decryptSeoToken(r.api_secret_encrypted),
    config: safeJsonParse(r.config_json, {}),
    isConfigured: Boolean(r.is_configured),
  };
}

export async function saveApiProviderConfig(params: {
  provider_key: string;
  apiKey?: string;
  apiSecret?: string;
  config?: Record<string, any>;
  actorName?: string;
}): Promise<void> {
  const encKey = params.apiKey ? encryptSeoToken(params.apiKey.trim()) : undefined;
  const encSec = params.apiSecret ? encryptSeoToken(params.apiSecret.trim()) : undefined;

  const existing = await queryDb<any>(
    `SELECT api_key_encrypted, api_secret_encrypted, config_json FROM seo_intel_api_providers WHERE provider_key = ? LIMIT 1`,
    [params.provider_key]
  );

  const finalKey = encKey !== undefined ? encKey : existing[0]?.api_key_encrypted || null;
  const finalSec = encSec !== undefined ? encSec : existing[0]?.api_secret_encrypted || null;
  const finalCfg = params.config
    ? JSON.stringify(params.config)
    : existing[0]?.config_json
    ? JSON.stringify(safeJsonParse(existing[0].config_json, {}))
    : null;
  const isConfigured = Boolean(finalKey || params.provider_key === "public_crawler");

  await executeDb(
    `UPDATE seo_intel_api_providers
     SET api_key_encrypted = ?, api_secret_encrypted = ?, config_json = ?,
         is_configured = ?, status = ?, last_error_message = NULL
     WHERE provider_key = ?`,
    [finalKey, finalSec, finalCfg, isConfigured ? 1 : 0, isConfigured ? "connected" : "disconnected", params.provider_key]
  );

  await logAudit({
    userName: params.actorName || "Admin",
    action: "CONFIGURE_PROVIDER",
    module: "SEO_INTEL",
    recordId: params.provider_key,
    details: `Updated API integration config for ${params.provider_key}`,
  });
}

// --- ACTUAL WEBSITE LEADS & CONVERSION TRACKING (FROM REAL DB TABLES) ---

export async function getActualWebsiteLeadAnalytics() {
  const totalLeadsRows = await queryDb<any>(`SELECT COUNT(*) as total FROM leads`);
  const organicLeadsRows = await queryDb<any>(
    `SELECT COUNT(*) as total FROM leads WHERE LOWER(COALESCE(utm_medium, lead_source, '')) REGEXP 'organic|seo|search|google'`
  );
  const stageStatsRows = await queryDb<any>(
    `SELECT
       SUM(CASE WHEN stage IN ('qualified', 'proposal_sent', 'negotiation', 'converted') THEN 1 ELSE 0 END) as qualified_leads,
       SUM(CASE WHEN stage = 'converted' THEN 1 ELSE 0 END) as converted_deals
     FROM leads`
  );
  const byCountry = await queryDb<any>(
    `SELECT
       CASE
         WHEN LOWER(COALESCE(landing_page, '')) LIKE '/us%' OR currency = 'USD' THEN 'US'
         WHEN LOWER(COALESCE(landing_page, '')) LIKE '/uk%' OR currency = 'GBP' THEN 'GB'
         WHEN LOWER(COALESCE(landing_page, '')) LIKE '/ca%' OR currency = 'CAD' THEN 'CA'
         WHEN LOWER(COALESCE(landing_page, '')) LIKE '/au%' OR currency = 'AUD' THEN 'AU'
         ELSE 'IN'
       END as country_code,
       COUNT(*) as leads,
       SUM(CASE WHEN stage = 'converted' THEN 1 ELSE 0 END) as converted
     FROM leads
     GROUP BY country_code
     ORDER BY leads DESC`
  );
  const bySource = await queryDb<any>(
    `SELECT COALESCE(NULLIF(utm_source, ''), lead_source, 'direct') as source, COUNT(*) as count
     FROM leads GROUP BY source ORDER BY count DESC LIMIT 12`
  );
  const byLandingPage = await queryDb<any>(
    `SELECT COALESCE(NULLIF(landing_page, ''), '/') as page, COUNT(*) as leads,
            SUM(CASE WHEN stage = 'converted' THEN 1 ELSE 0 END) as converted
     FROM leads GROUP BY page ORDER BY leads DESC LIMIT 12`
  );
  const byService = await queryDb<any>(
    `SELECT COALESCE(NULLIF(solution_type, ''), 'General Inquiry') as service, COUNT(*) as count
     FROM leads GROUP BY service ORDER BY count DESC LIMIT 10`
  );
  const conversionEvents = await queryDb<any>(
    `SELECT event_name, page_path, traffic_source, COUNT(*) as count
     FROM seo_conversion_events
     GROUP BY event_name, page_path, traffic_source
     ORDER BY count DESC LIMIT 20`
  );
  const phoneWhatsappClicks = await queryDb<any>(
    `SELECT event_name, COUNT(*) as count
     FROM seo_conversion_events
     WHERE LOWER(event_name) REGEXP 'whatsapp|phone|call'
     GROUP BY event_name`
  );
  const recentLeads = await queryDb<any>(
    `SELECT id, lead_number, name, company, solution_type, lead_source, utm_source, utm_medium, landing_page, stage, created_at
     FROM leads ORDER BY created_at DESC LIMIT 15`
  );

  const totalLeads = Number(totalLeadsRows[0]?.total || 0);
  const organicLeads = Number(organicLeadsRows[0]?.total || 0);
  const qualifiedLeads = Number(stageStatsRows[0]?.qualified_leads || 0);
  const convertedDeals = Number(stageStatsRows[0]?.converted_deals || 0);

  return {
    data_classification: "ACTUAL" as const,
    source_provider: "internal_mysql_crm",
    collected_at: new Date().toISOString(),
    total_leads: totalLeads,
    organic_leads: organicLeads,
    qualified_leads: qualifiedLeads,
    converted_deals: convertedDeals,
    inquiry_conversion_rate: totalLeads > 0 ? Number(((convertedDeals / totalLeads) * 100).toFixed(2)) : null,
    organic_share_percent: totalLeads > 0 ? Number(((organicLeads / totalLeads) * 100).toFixed(2)) : null,
    by_country: byCountry,
    by_source: bySource,
    by_landing_page: byLandingPage,
    by_service: byService,
    conversion_events: conversionEvents,
    phone_whatsapp_clicks: phoneWhatsappClicks,
    recent_leads: recentLeads,
  };
}

// --- KEYWORDS, RECOMMENDATIONS, EXPERIMENTS, CONTENT, SCHEDULES, ALERTS ---

export async function getIntelKeywords(targetCountry?: string): Promise<IntelKeyword[]> {
  if (targetCountry) {
    return queryDb<IntelKeyword>(
      `SELECT * FROM seo_intel_keywords WHERE target_country = ? AND is_active = 1 ORDER BY id DESC`,
      [targetCountry.toUpperCase()]
    );
  }
  return queryDb<IntelKeyword>(`SELECT * FROM seo_intel_keywords WHERE is_active = 1 ORDER BY id DESC`);
}

export async function addIntelKeyword(input: {
  website_id?: number;
  keyword: string;
  target_country: string;
  service_category?: string | null;
  search_intent?: string;
  target_url?: string | null;
}): Promise<number> {
  const res: any = await executeDb(
    `INSERT INTO seo_intel_keywords (website_id, keyword, target_country, service_category, search_intent, target_url)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       service_category = COALESCE(VALUES(service_category), service_category),
       search_intent = VALUES(search_intent),
       target_url = COALESCE(VALUES(target_url), target_url),
       is_active = 1`,
    [
      input.website_id || 1,
      input.keyword.trim(),
      input.target_country.toUpperCase(),
      input.service_category || null,
      input.search_intent || "commercial",
      input.target_url || null,
    ]
  );
  return res?.insertId || 0;
}

export async function getRecommendations(demoMode = false): Promise<AiRecommendationRecord[]> {
  return queryDb<AiRecommendationRecord>(
    `SELECT * FROM seo_intel_recommendations WHERE is_demo = ? ORDER BY FIELD(priority, 'Critical', 'High', 'Medium', 'Low'), created_at DESC`,
    [demoMode ? 1 : 0]
  );
}

export async function getExperiments(): Promise<SeoExperimentRecord[]> {
  const rows = await queryDb<any>(`SELECT * FROM seo_intel_experiments ORDER BY implemented_at DESC`);
  return rows.map((r) => ({
    ...r,
    target_keywords: safeJsonParse(r.target_keywords, []),
    baseline_metrics: safeJsonParse(r.baseline_metrics, {}),
    day_15_metrics: safeJsonParse(r.day_15_metrics, null),
    day_30_metrics: safeJsonParse(r.day_30_metrics, null),
    day_60_metrics: safeJsonParse(r.day_60_metrics, null),
    day_90_metrics: safeJsonParse(r.day_90_metrics, null),
  }));
}

export async function getContentOpportunities(demoMode = false): Promise<ContentBriefRecord[]> {
  const rows = await queryDb<any>(
    `SELECT * FROM seo_intel_content_opportunities WHERE is_demo = ? ORDER BY created_at DESC`,
    [demoMode ? 1 : 0]
  );
  return rows.map((r) => ({
    ...r,
    recommended_headings: safeJsonParse(r.recommended_headings, []),
    supporting_keywords: safeJsonParse(r.supporting_keywords, []),
    questions_to_answer: safeJsonParse(r.questions_to_answer, []),
    suggested_internal_links: safeJsonParse(r.suggested_internal_links, []),
  }));
}

export async function getSchedules(): Promise<ScheduleConfig[]> {
  const rows = await queryDb<any>(`SELECT * FROM seo_intel_schedules ORDER BY interval_days ASC`);
  return rows.map((r) => ({
    ...r,
    is_enabled: Boolean(r.is_enabled),
  }));
}

export async function getAlerts(limit = 50): Promise<AlertRecord[]> {
  const rows = await queryDb<any>(
    `SELECT * FROM seo_intel_alerts ORDER BY is_read ASC, created_at DESC LIMIT ${Math.min(limit, 200)}`
  );
  return rows.map((r) => ({
    ...r,
    is_read: Boolean(r.is_read),
    email_sent: Boolean(r.email_sent),
  }));
}
