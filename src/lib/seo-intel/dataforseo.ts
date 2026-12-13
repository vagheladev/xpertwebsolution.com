import { executeDb } from "@/lib/db";

// =========================================================================
// SECURE SERVER-SIDE DATAFORSEO API v3 CONNECTOR
// Credentials read ONLY from environment variables (DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD).
// Includes caching, retries, rate-limit safety, cost tracking, and strict
// Data Integrity (NEVER fabricates metrics when credentials are absent).
// =========================================================================

const cache = new Map<string, { expiresAt: number; data: any }>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const COUNTRY_LOCATION_CODE: Record<string, number> = {
  IN: 2356,
  US: 2840,
  UK: 2826,
  GB: 2826,
  CA: 2124,
  AU: 2036,
  AE: 2784,
  DE: 2276,
  SG: 2702,
};

export function isDataForSeoConfigured(): boolean {
  return Boolean(process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD);
}

async function logApiUsage(params: {
  projectId?: number;
  provider: string;
  endpoint: string;
  httpStatus: number | null;
  costUsd: number;
  latencyMs: number;
  success: boolean;
  errorMessage?: string;
}) {
  try {
    await executeDb(
      `INSERT INTO seo_api_usage (project_id, provider, endpoint, http_status, cost_usd, latency_ms, success, error_message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        params.projectId || null,
        params.provider,
        params.endpoint,
        params.httpStatus,
        params.costUsd,
        params.latencyMs,
        params.success ? 1 : 0,
        params.errorMessage ? params.errorMessage.slice(0, 290) : null,
      ]
    );
  } catch {}
}

async function callDataForSeo(
  endpointPath: string,
  payload: any[],
  projectId?: number
): Promise<{ ok: boolean; status: number; data?: any; error?: string; apiConnectionRequired?: boolean }> {
  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  if (!login || !password) {
    return {
      ok: false,
      status: 0,
      apiConnectionRequired: true,
      error: "API_CONNECTION_REQUIRED: Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in server .env.",
    };
  }

  const cacheKey = `${endpointPath}:${JSON.stringify(payload)}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ok: true, status: 200, data: cached.data };
  }

  const authHeader = "Basic " + Buffer.from(`${login}:${password}`).toString("base64");
  const url = `https://api.dataforseo.com/v3/${endpointPath}`;

  let lastErr = "Request failed";
  let lastStatus = 0;

  for (let attempt = 0; attempt < 2; attempt++) {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const latency = Date.now() - start;
      lastStatus = res.status;

      const json = await res.json().catch(() => null);
      const costUsd = Number(json?.cost || 0);

      if (res.ok && json?.status_code === 20000) {
        await logApiUsage({
          projectId,
          provider: "dataforseo",
          endpoint: endpointPath,
          httpStatus: res.status,
          costUsd,
          latencyMs: latency,
          success: true,
        });
        cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: json });
        return { ok: true, status: res.status, data: json };
      }

      lastErr = json?.status_message || `HTTP ${res.status}`;
      await logApiUsage({
        projectId,
        provider: "dataforseo",
        endpoint: endpointPath,
        httpStatus: res.status,
        costUsd,
        latencyMs: latency,
        success: false,
        errorMessage: lastErr,
      });
    } catch (err: any) {
      lastErr = err?.message || "Network error";
      await logApiUsage({
        projectId,
        provider: "dataforseo",
        endpoint: endpointPath,
        httpStatus: null,
        costUsd: 0,
        latencyMs: Date.now() - start,
        success: false,
        errorMessage: lastErr,
      });
    }
  }

  return { ok: false, status: lastStatus, error: lastErr };
}

export async function fetchDataForSeoSerpLive(params: {
  keyword: string;
  targetDomain: string;
  competitorDomains?: string[];
  country?: string;
  device?: "desktop" | "mobile";
  projectId?: number;
}) {
  const countryCode = (params.country || "IN").toUpperCase();
  const locationCode = COUNTRY_LOCATION_CODE[countryCode] || 2356;

  const res = await callDataForSeo(
    "serp/google/organic/live/advanced",
    [
      {
        keyword: params.keyword,
        location_code: locationCode,
        language_code: "en",
        device: params.device || "desktop",
        depth: 50,
      },
    ],
    params.projectId
  );

  if (!res.ok) {
    return {
      success: false,
      apiConnectionRequired: res.apiConnectionRequired,
      error: res.error,
      dataSource: "dataforseo",
      classification: "estimated" as const,
    };
  }

  const taskResult = res.data?.tasks?.[0]?.result?.[0];
  const items: any[] = Array.isArray(taskResult?.items) ? taskResult.items : [];
  const normTarget = params.targetDomain.replace(/^www\./, "").toLowerCase();

  let ourPosition: number | null = null;
  let ourUrl: string | null = null;
  const serpFeatures = new Set<string>();
  const competitorHits: Array<{ domain: string; position: number; url: string }> = [];

  for (const item of items) {
    if (item.type && item.type !== "organic") {
      serpFeatures.add(item.type);
      continue;
    }
    const itemDomain = String(item.domain || "").replace(/^www\./, "").toLowerCase();
    if (!ourPosition && itemDomain.includes(normTarget)) {
      ourPosition = Number(item.rank_group || item.rank_absolute) || null;
      ourUrl = item.url || null;
    }
    if (params.competitorDomains) {
      for (const comp of params.competitorDomains) {
        const normComp = comp.replace(/^www\./, "").toLowerCase();
        if (itemDomain.includes(normComp)) {
          competitorHits.push({
            domain: normComp,
            position: Number(item.rank_group || item.rank_absolute),
            url: item.url || "",
          });
        }
      }
    }
  }

  return {
    success: true,
    keyword: params.keyword,
    ourPosition,
    ourUrl,
    serpFeatures: Array.from(serpFeatures),
    competitorHits,
    dataSource: "dataforseo",
    classification: "estimated" as const,
    confidence: "high" as const,
    collectedAt: new Date().toISOString(),
  };
}

export async function fetchDataForSeoKeywordMetrics(params: {
  keywords: string[];
  country?: string;
  projectId?: number;
}) {
  const countryCode = (params.country || "IN").toUpperCase();
  const locationCode = COUNTRY_LOCATION_CODE[countryCode] || 2356;

  const res = await callDataForSeo(
    "keywords_data/google_ads/search_volume/live",
    [
      {
        keywords: params.keywords.slice(0, 50),
        location_code: locationCode,
        language_code: "en",
      },
    ],
    params.projectId
  );

  if (!res.ok) {
    return {
      success: false,
      apiConnectionRequired: res.apiConnectionRequired,
      error: res.error,
      items: [],
    };
  }

  const items: any[] = res.data?.tasks?.[0]?.result || [];
  return {
    success: true,
    items: items.map((r) => ({
      keyword: r.keyword,
      searchVolume: r.search_volume ?? null,
      cpc: r.cpc ?? null,
      competitionLevel: r.competition || null,
      keywordDifficulty: r.competition_index ?? null,
      dataSource: "dataforseo",
      classification: "estimated" as const,
      confidence: "high" as const,
      collectedAt: new Date().toISOString(),
    })),
  };
}
