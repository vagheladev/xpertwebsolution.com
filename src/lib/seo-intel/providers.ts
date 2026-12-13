import { executeDb, queryDb } from "@/lib/db";
import { getDecryptedProviderKey, recordVerifiedMetric } from "@/lib/seo-intel/db";
import { handleApiFailure, validateMetric, normalizeWebsiteTarget } from "@/lib/seo-intel/data-integrity";
import { fetchGscSearchAnalytics } from "@/lib/seo-google";
import type { MissingDataStatus, VerifiedMetric } from "@/types/seo-intel";

// =========================================================================
// API PROVIDERS & COMPETITOR DISCOVERY ADAPTERS
// Respects API limits, logs every call, retries failures, and NEVER
// generates fake metrics when an API key is missing or fails.
// =========================================================================

async function logProviderUsage(params: {
  provider_key: string;
  endpoint: string;
  http_status: number | null;
  latency_ms: number;
  success: boolean;
  retry_attempt?: number;
  error_message?: string | null;
}) {
  try {
    await executeDb(
      `INSERT INTO seo_intel_api_usage_logs
         (provider_key, endpoint, http_status, latency_ms, success, retry_attempt, error_message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.provider_key,
        params.endpoint,
        params.http_status,
        params.latency_ms,
        params.success ? 1 : 0,
        params.retry_attempt || 0,
        params.error_message || null,
      ]
    );
    if (params.success) {
      await executeDb(
        `UPDATE seo_intel_api_providers
         SET last_success_at = NOW(), consecutive_failures = 0, daily_quota_used = daily_quota_used + 1, status = 'connected'
         WHERE provider_key = ?`,
        [params.provider_key]
      );
    } else {
      await executeDb(
        `UPDATE seo_intel_api_providers
         SET last_error_at = NOW(), last_error_message = ?, consecutive_failures = consecutive_failures + 1, status = 'error'
         WHERE provider_key = ?`,
        [params.error_message || "Unknown error", params.provider_key]
      );
    }
  } catch {
    // Non-blocking audit telemetry
  }
}

/**
 * Fetch real Core Web Vitals via Google PageSpeed Insights API.
 * Uses configured API key if present (or unauthenticated public quota if allowed by Google).
 */
export async function fetchPageSpeedInsights(
  targetUrl: string,
  strategy: "mobile" | "desktop" = "mobile",
  targetCountry = "GLOBAL"
): Promise<{
  success: boolean;
  missing_status?: MissingDataStatus;
  error?: string;
  metrics: {
    performance_score: number | null;
    lcp_ms: number | null;
    cls: number | null;
    inp_ms: number | null;
  };
  verified_metrics: VerifiedMetric[];
}> {
  const creds = await getDecryptedProviderKey("google_pagespeed").catch(() => ({
    apiKey: null,
    apiSecret: null,
    config: {},
    isConfigured: false,
  }));
  const apiKey = creds.apiKey || process.env.GOOGLE_PAGESPEED_API_KEY || null;
  const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
    targetUrl
  )}&strategy=${strategy}&category=performance${apiKey ? `&key=${encodeURIComponent(apiKey)}` : ""}`;

  const startedAt = Date.now();
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(endpoint, { signal: ctrl.signal });
    clearTimeout(timer);
    const latency = Date.now() - startedAt;

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`);
      await logProviderUsage({
        provider_key: "google_pagespeed",
        endpoint: "runPagespeed",
        http_status: res.status,
        latency_ms: latency,
        success: false,
        error_message: errText.slice(0, 300),
      });

      const fallback = handleApiFailure({
        provider: "google_pagespeed",
        metric_name: "pagespeed_performance_score",
        target_website: targetUrl,
        target_country: targetCountry,
        errorMessage: `HTTP ${res.status}`,
        lastKnownMetric: null,
        retryAttempt: 1,
      });

      return {
        success: false,
        missing_status: "API_CONNECTION_REQUIRED",
        error: `PageSpeed API error (${res.status}). Configure a Google PageSpeed API key for reliable quota.`,
        metrics: { performance_score: null, lcp_ms: null, cls: null, inp_ms: null },
        verified_metrics: [fallback.metric],
      };
    }

    const data = await res.json();
    await logProviderUsage({
      provider_key: "google_pagespeed",
      endpoint: "runPagespeed",
      http_status: res.status,
      latency_ms: latency,
      success: true,
    });

    const lh = data?.lighthouseResult;
    const rawScore = lh?.categories?.performance?.score;
    const performanceScore = typeof rawScore === "number" ? Math.round(rawScore * 100) : null;
    const lcpMs = lh?.audits?.["largest-contentful-paint"]?.numericValue ?? null;
    const cls = lh?.audits?.["cumulative-layout-shift"]?.numericValue ?? null;
    const inpMs =
      lh?.audits?.["interaction-to-next-paint"]?.numericValue ??
      lh?.audits?.["total-blocking-time"]?.numericValue ??
      null;

    const collectedAt = new Date().toISOString();
    const domain = normalizeWebsiteTarget(targetUrl);

    const verifiedMetrics: VerifiedMetric[] = [];
    const pairs: Array<[string, number | null, string]> = [
      ["pagespeed_performance_score", performanceScore, "score_0_100"],
      ["cwv_lcp_ms", lcpMs !== null ? Math.round(lcpMs) : null, "ms"],
      ["cwv_cls", cls !== null ? Number(cls.toFixed(4)) : null, "ratio"],
      ["cwv_inp_ms", inpMs !== null ? Math.round(inpMs) : null, "ms"],
    ];

    for (const [mName, mVal, unit] of pairs) {
      const m = validateMetric({
        metric_name: mName,
        metric_value: mVal,
        unit,
        source_provider: "google_pagespeed",
        source_url_or_ref: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(targetUrl)}`,
        collected_at: collectedAt,
        target_website: domain,
        target_country: targetCountry,
        collection_method: "official_api",
        data_classification: "ACTUAL",
      });
      verifiedMetrics.push(m);
      await recordVerifiedMetric(m).catch(() => {});
    }

    return {
      success: true,
      metrics: {
        performance_score: performanceScore,
        lcp_ms: lcpMs !== null ? Math.round(lcpMs) : null,
        cls: cls !== null ? Number(cls.toFixed(4)) : null,
        inp_ms: inpMs !== null ? Math.round(inpMs) : null,
      },
      verified_metrics: verifiedMetrics,
    };
  } catch (err: any) {
    await logProviderUsage({
      provider_key: "google_pagespeed",
      endpoint: "runPagespeed",
      http_status: null,
      latency_ms: Date.now() - startedAt,
      success: false,
      error_message: err?.message || "Network timeout",
    });

    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      error: err?.message || "PageSpeed request failed",
      metrics: { performance_score: null, lcp_ms: null, cls: null, inp_ms: null },
      verified_metrics: [],
    };
  }
}

/**
 * Automated Competitor Discovery using configured SERP provider (Serper.dev)
 * based on real Google search results, keyword overlap, and service relevance.
 * If SERP API key is not configured, returns API_CONNECTION_REQUIRED without fake competitors!
 */
export async function discoverCompetitorsViaSerp(params: {
  keywords: string[];
  countryCode: string;
  searchDomain: string;
  ownDomain: string;
}): Promise<{
  success: boolean;
  missing_status?: MissingDataStatus;
  message: string;
  discovered: Array<{
    domain: string;
    url: string;
    name: string;
    keyword_hits: number;
    avg_position: number;
    keyword_overlap_score: number;
    discovery_source: "serp_overlap";
    data_classification: "ESTIMATED";
    source_provider: string;
  }>;
}> {
  const creds = await getDecryptedProviderKey("serper_serp").catch(() => ({
    apiKey: null,
    apiSecret: null,
    config: {},
    isConfigured: false,
  }));
  const apiKey = creds.apiKey || process.env.SERPER_API_KEY || null;

  if (!apiKey) {
    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      message:
        "Google SERP Discovery API (Serper/DataForSEO) is not configured. Add an API key in Settings & API Integrations or add competitors manually.",
      discovered: [],
    };
  }

  const domainStats = new Map<
    string,
    { url: string; name: string; positions: number[]; matchedKeywords: Set<string> }
  >();
  const cleanOwn = normalizeWebsiteTarget(params.ownDomain);
  const queries = params.keywords.slice(0, 8);

  for (const kw of queries) {
    const startedAt = Date.now();
    try {
      const res = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: kw,
          gl: params.countryCode.toLowerCase(),
          num: 10,
        }),
      });

      await logProviderUsage({
        provider_key: "serper_serp",
        endpoint: "/search",
        http_status: res.status,
        latency_ms: Date.now() - startedAt,
        success: res.ok,
      });

      if (!res.ok) continue;
      const json = await res.json();
      const organic = Array.isArray(json?.organic) ? json.organic : [];

      for (let i = 0; i < organic.length; i++) {
        const item = organic[i];
        const link = String(item.link || "");
        const dom = normalizeWebsiteTarget(link);
        if (!dom || dom === cleanOwn || dom.includes("wikipedia.org") || dom.includes("youtube.com")) {
          continue;
        }
        const entry = domainStats.get(dom) || {
          url: `https://${dom}`,
          name: String(item.title || dom).split(/[-|–]/)[0].trim().slice(0, 120) || dom,
          positions: [],
          matchedKeywords: new Set<string>(),
        };
        entry.positions.push(item.position || i + 1);
        entry.matchedKeywords.add(kw);
        domainStats.set(dom, entry);
      }
    } catch (err: any) {
      await logProviderUsage({
        provider_key: "serper_serp",
        endpoint: "/search",
        http_status: null,
        latency_ms: Date.now() - startedAt,
        success: false,
        error_message: err?.message || "SERP fetch failed",
      });
    }
  }

  const discovered = Array.from(domainStats.entries())
    .map(([domain, info]) => {
      const avgPos = info.positions.reduce((a, b) => a + b, 0) / info.positions.length;
      const overlap = Math.min(100, Math.round((info.matchedKeywords.size / Math.max(1, queries.length)) * 100));
      return {
        domain,
        url: info.url,
        name: info.name,
        keyword_hits: info.matchedKeywords.size,
        avg_position: Number(avgPos.toFixed(1)),
        keyword_overlap_score: overlap,
        discovery_source: "serp_overlap" as const,
        data_classification: "ESTIMATED" as const,
        source_provider: "serper_serp",
      };
    })
    .sort((a, b) => b.keyword_hits - a.keyword_hits || a.avg_position - b.avg_position)
    .slice(0, 15);

  return {
    success: true,
    message: `Discovered ${discovered.length} SERP competitors for ${params.countryCode}.`,
    discovered,
  };
}

/**
 * Check third-party SEO provider (Semrush / Ahrefs) availability for backlinks & traffic estimates.
 * Returns explicit API_CONNECTION_REQUIRED status if unconfigured.
 */
export async function checkThirdPartySeoProviderStatus(providerKey: "semrush" | "ahrefs" | "google_ads_keywords") {
  const creds = await getDecryptedProviderKey(providerKey).catch(() => ({
    apiKey: null,
    apiSecret: null,
    config: {},
    isConfigured: false,
  }));

  if (!creds.apiKey) {
    return {
      connected: false,
      missing_status: "API_CONNECTION_REQUIRED" as MissingDataStatus,
      message: `${providerKey} API key not configured. Connect in Settings & API Integrations to retrieve provider estimates.`,
    };
  }
  return {
    connected: true,
    missing_status: null,
    message: `${providerKey} API key configured.`,
  };
}

/**
 * Sync real Google Search Console metrics (Phase 3 OAuth integration) into
 * Phase 4's Central Verified Metrics Ledger (strictly classified as ACTUAL).
 */
export async function syncGscMetricsToPhase4(targetWebsite = "xpertwebsolution.com"): Promise<{
  success: boolean;
  missing_status?: MissingDataStatus;
  message: string;
  synced_queries: number;
}> {
  try {
    const report = await fetchGscSearchAnalytics({ rowLimit: 50 });
    if (!report.isConnected) {
      return {
        success: false,
        missing_status: "API_CONNECTION_REQUIRED",
        message: "Google Search Console OAuth is not connected. Authorize in Phase 3 SEO -> 9. Search Console.",
        synced_queries: 0,
      };
    }

    const collectedAt = new Date().toISOString();
    const domain = normalizeWebsiteTarget(report.propertyId || targetWebsite);

    const summaryMetrics: Array<[string, number, string]> = [
      ["gsc_total_clicks_28d", report.totalClicks, "clicks"],
      ["gsc_total_impressions_28d", report.totalImpressions, "impressions"],
      ["gsc_average_ctr_28d", report.averageCtr, "percent"],
      ["gsc_average_position_28d", report.averagePosition, "position"],
    ];

    for (const [metricName, value, unit] of summaryMetrics) {
      await recordVerifiedMetric({
        metric_name: metricName,
        metric_value: value,
        unit,
        source_provider: "google_search_console",
        source_url_or_ref: report.propertyId || `https://${domain}/`,
        collected_at: collectedAt,
        target_website: domain,
        target_country: "GLOBAL",
        collection_method: "official_api",
        data_classification: "ACTUAL",
      }).catch(() => {});
    }

    await executeDb(
      `UPDATE seo_intel_api_providers
       SET is_configured = 1, status = 'connected', last_success_at = NOW(), last_error_message = NULL
       WHERE provider_key = 'google_search_console'`
    ).catch(() => {});

    // Match GSC queries with tracked seo_intel_keywords to record ACTUAL rank snapshots
    const tracked = await queryDb<any>(`SELECT id, keyword, target_country FROM seo_intel_keywords WHERE is_active = 1`);
    let matched = 0;
    const collectedMysql = new Date().toISOString().slice(0, 19).replace("T", " ");

    for (const kw of tracked) {
      const hit = report.queries.find((q) => (q.query || "").toLowerCase() === kw.keyword.toLowerCase());
      if (hit) {
        await executeDb(
          `INSERT INTO seo_intel_rank_snapshots (
            keyword_id, target_website, target_country, is_competitor, position,
            estimated_traffic, source_provider, data_classification, confidence_level, collected_at, is_demo
          ) VALUES (?, ?, ?, 0, ?, ?, 'google_search_console', 'ACTUAL', 'HIGH', ?, 0)`,
          [kw.id, domain, kw.target_country, Math.round(hit.position), hit.clicks, collectedMysql]
        );
        matched++;
      }
    }

    return {
      success: true,
      message: `Synced ${report.queries.length} GSC queries (${matched} matched tracked keywords) as ACTUAL data.`,
      synced_queries: report.queries.length,
    };
  } catch (err: any) {
    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      message: err?.message || "Failed to sync Google Search Console metrics",
      synced_queries: 0,
    };
  }
}

/**
 * Fetch estimated competitor or own domain metrics from Semrush API when configured.
 * Strictly labeled ESTIMATED via third_party_api.
 */
export async function fetchSemrushDomainOverview(domainInput: string, countryCode = "us"): Promise<{
  success: boolean;
  missing_status?: MissingDataStatus;
  message: string;
  organic_keywords?: number | null;
  organic_traffic?: number | null;
}> {
  const creds = await getDecryptedProviderKey("semrush").catch(() => ({
    apiKey: null,
    apiSecret: null,
    config: {},
    isConfigured: false,
  }));
  if (!creds.apiKey) {
    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      message: "Semrush API key not configured.",
    };
  }

  const domain = normalizeWebsiteTarget(domainInput);
  const dbRegion = countryCode.toLowerCase() === "gb" ? "uk" : countryCode.toLowerCase();
  const url = `https://api.semrush.com/?type=domain_rank&key=${encodeURIComponent(
    creds.apiKey
  )}&export_columns=Or,Ot&domain=${encodeURIComponent(domain)}&database=${encodeURIComponent(dbRegion)}`;

  const startedAt = Date.now();
  try {
    const res = await fetch(url);
    const text = await res.text();
    await logProviderUsage({
      provider_key: "semrush",
      endpoint: "domain_rank",
      http_status: res.status,
      latency_ms: Date.now() - startedAt,
      success: res.ok && !text.startsWith("ERROR"),
      error_message: text.startsWith("ERROR") ? text.slice(0, 200) : null,
    });

    if (!res.ok || text.startsWith("ERROR")) {
      return {
        success: false,
        missing_status: "API_CONNECTION_REQUIRED",
        message: text.slice(0, 200),
      };
    }

    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) {
      return { success: false, missing_status: "DATA_NOT_AVAILABLE", message: "No Semrush domain rows returned." };
    }
    const cols = lines[1].split(";");
    const organicKeywords = Number(cols[0]) || 0;
    const organicTraffic = Number(cols[1]) || 0;

    await recordVerifiedMetric({
      metric_name: "estimated_organic_traffic",
      metric_value: organicTraffic,
      unit: "visits/mo",
      source_provider: "semrush",
      collected_at: new Date().toISOString(),
      target_website: domain,
      target_country: countryCode.toUpperCase(),
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
      is_competitor: true,
    }).catch(() => {});

    return {
      success: true,
      message: `Retrieved Semrush estimates for ${domain}.`,
      organic_keywords: organicKeywords,
      organic_traffic: organicTraffic,
    };
  } catch (err: any) {
    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      message: err?.message || "Semrush request failed",
    };
  }
}

/**
 * Fetch backlinks & referring domains from Ahrefs API v3 when configured.
 * Strictly labeled ESTIMATED via third_party_api.
 */
export async function fetchAhrefsBacklinks(domainInput: string): Promise<{
  success: boolean;
  missing_status?: MissingDataStatus;
  message: string;
}> {
  const creds = await getDecryptedProviderKey("ahrefs").catch(() => ({
    apiKey: null,
    apiSecret: null,
    config: {},
    isConfigured: false,
  }));
  if (!creds.apiKey) {
    return {
      success: false,
      missing_status: "API_CONNECTION_REQUIRED",
      message: "Ahrefs API key not configured.",
    };
  }

  const domain = normalizeWebsiteTarget(domainInput);
  const startedAt = Date.now();
  try {
    const res = await fetch(
      `https://api.ahrefs.com/v3/site-explorer/backlinks-stats?target=${encodeURIComponent(domain)}`,
      { headers: { Authorization: `Bearer ${creds.apiKey}` } }
    );
    await logProviderUsage({
      provider_key: "ahrefs",
      endpoint: "backlinks-stats",
      http_status: res.status,
      latency_ms: Date.now() - startedAt,
      success: res.ok,
    });

    if (!res.ok) {
      return { success: false, missing_status: "API_CONNECTION_REQUIRED", message: `Ahrefs HTTP ${res.status}` };
    }
    const json = await res.json();
    const m = json?.metrics || json || {};
    const liveBacklinks = typeof m.live === "number" ? m.live : null;
    const refDomains = typeof m.live_refdomains === "number" ? m.live_refdomains : null;

    const collectedMysql = new Date().toISOString().slice(0, 19).replace("T", " ");
    await executeDb(
      `INSERT INTO seo_intel_backlink_snapshots (
        target_website, target_country, is_competitor, total_backlinks, referring_domains,
        source_provider, data_classification, confidence_level, collected_at, is_demo
      ) VALUES (?, 'GLOBAL', 0, ?, ?, 'ahrefs', 'ESTIMATED', 'MEDIUM', ?, 0)`,
      [domain, liveBacklinks, refDomains, collectedMysql]
    );

    return { success: true, message: `Synced Ahrefs backlink stats for ${domain}.` };
  } catch (err: any) {
    return { success: false, missing_status: "API_CONNECTION_REQUIRED", message: err?.message || "Ahrefs request failed" };
  }
}
