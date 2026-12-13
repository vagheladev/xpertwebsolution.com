import { queryDb, executeDb, logAudit } from "@/lib/db";
import { encryptSeoToken, decryptSeoToken } from "@/lib/seo-crypto";

// =========================================================================
// GOOGLE ANALYTICS 4 & CONVERSION ENGINE (PHASE 3 MODULE 1)
// Enterprise GA4 configuration and conversion event pipeline.
// Tracks leads, demo requests, quote inquiries, and WhatsApp contact intents
// into MySQL seo_conversion_events and optionally dispatches via Measurement Protocol.
// =========================================================================

export interface Ga4Config {
  id: number;
  provider: "google_analytics_4";
  measurementId: string | null;
  propertyName: string | null;
  hasApiSecret: boolean;
  isConnected: boolean;
  trackForms: boolean;
  trackDemos: boolean;
  trackWhatsApp: boolean;
  lastSyncedAt: string | null;
}

export interface ConversionEventRecord {
  id: number;
  event_name: string;
  page_path: string;
  traffic_source: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  session_id: string | null;
  ip_address: string | null;
  payload: Record<string, any> | null;
  created_at: string;
}

export interface ConversionMetrics {
  totalConversions: number;
  leadsCount: number;
  demosCount: number;
  quotesCount: number;
  whatsAppCount: number;
  byEvent: Record<string, number>;
  bySource: Record<string, number>;
  topPages: Array<{ page_path: string; count: number }>;
  recentEvents: ConversionEventRecord[];
}

/**
 * Fetch current GA4 Integration & Conversion settings.
 */
export async function getGa4Config(): Promise<Ga4Config | null> {
  const rows = await queryDb<any>(
    `SELECT id, provider, property_id, property_name, client_secret_encrypted,
            is_connected, last_synced_at, sync_status
     FROM seo_integrations
     WHERE provider = 'google_analytics_4'
     LIMIT 1`
  );

  if (!rows || rows.length === 0) return null;

  const r = rows[0];
  const mId = r.property_id || "";
  const isConnected = Boolean(r.is_connected && mId.startsWith("G-") && !mId.includes("XXXX"));

  return {
    id: r.id,
    provider: "google_analytics_4",
    measurementId: mId,
    propertyName: r.property_name || "Xpert Web Solution GA4",
    hasApiSecret: Boolean(r.client_secret_encrypted),
    isConnected,
    trackForms: true,
    trackDemos: true,
    trackWhatsApp: true,
    lastSyncedAt: r.last_synced_at ? new Date(r.last_synced_at).toISOString() : null,
  };
}

/**
 * Save GA4 Measurement ID and optional Measurement Protocol API secret.
 */
export async function saveGa4Config(params: {
  measurementId: string;
  apiSecret?: string;
  propertyName?: string;
  adminUserId?: number;
  adminUserName?: string;
}): Promise<boolean> {
  const cleanId = params.measurementId.trim().toUpperCase();
  const cleanName = params.propertyName?.trim() || "Xpert Web Solution GA4";
  const isConnected = cleanId.startsWith("G-") && !cleanId.includes("XXXX");

  const existing = await queryDb<any>(
    `SELECT id, client_secret_encrypted FROM seo_integrations WHERE provider = 'google_analytics_4' LIMIT 1`
  );

  let secretEncrypted: string | null = null;
  if (params.apiSecret && params.apiSecret.trim()) {
    secretEncrypted = encryptSeoToken(params.apiSecret.trim());
  } else if (existing.length > 0 && existing[0].client_secret_encrypted) {
    secretEncrypted = existing[0].client_secret_encrypted;
  }

  if (existing.length > 0) {
    await executeDb(
      `UPDATE seo_integrations
       SET property_id = ?,
           property_name = ?,
           client_secret_encrypted = ?,
           is_connected = ?,
           sync_status = ?,
           updated_at = NOW()
       WHERE provider = 'google_analytics_4'`,
      [cleanId, cleanName, secretEncrypted, isConnected ? 1 : 0, isConnected ? "connected" : "idle"]
    );
  } else {
    await executeDb(
      `INSERT INTO seo_integrations (provider, property_id, property_name, client_secret_encrypted, is_connected, sync_status)
       VALUES ('google_analytics_4', ?, ?, ?, ?, ?)`,
      [cleanId, cleanName, secretEncrypted, isConnected ? 1 : 0, isConnected ? "connected" : "idle"]
    );
  }

  await logAudit({
    userId: params.adminUserId,
    userName: params.adminUserName || "Admin",
    action: "UPDATE",
    module: "SEO_INTEGRATIONS",
    details: `Updated GA4 Measurement ID: ${cleanId} (Connected: ${isConnected})`,
  });

  return true;
}

/**
 * Anonymize client IP address for privacy compliance (GDPR/privacy-friendly).
 */
function anonymizeIp(ip?: string | null): string | null {
  if (!ip) return null;
  const parts = ip.split(".");
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
  }
  return ip.substring(0, Math.min(ip.length, 12)) + "...";
}

/**
 * Record a live conversion event in seo_conversion_events.
 */
export async function recordConversionEvent(params: {
  eventName: "generate_lead" | "request_quote" | "request_demo" | "contact_intent" | "whatsapp_click" | string;
  pagePath: string;
  trafficSource?: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  sessionId?: string | null;
  ipAddress?: string | null;
  payload?: Record<string, any> | null;
}): Promise<number> {
  const cleanEvent = params.eventName.toLowerCase().trim();
  const cleanPath = params.pagePath.trim() || "/";
  const cleanSource = params.trafficSource?.trim() || (params.utmSource ? "campaign" : "organic");
  const anonIp = anonymizeIp(params.ipAddress);
  const jsonPayload = params.payload ? JSON.stringify(params.payload) : null;

  const result: any = await executeDb(
    `INSERT INTO seo_conversion_events
       (event_name, page_path, traffic_source, utm_source, utm_medium, utm_campaign, session_id, ip_address, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      cleanEvent,
      cleanPath,
      cleanSource,
      params.utmSource || null,
      params.utmMedium || null,
      params.utmCampaign || null,
      params.sessionId || null,
      anonIp,
      jsonPayload,
    ]
  );

  const eventId = result.insertId;

  // Optional: GA4 Measurement Protocol Server-Side Dispatch
  try {
    const ga4Rows = await queryDb<any>(
      `SELECT property_id, client_secret_encrypted, is_connected
       FROM seo_integrations
       WHERE provider = 'google_analytics_4' AND is_connected = 1
       LIMIT 1`
    );

    if (ga4Rows.length > 0 && ga4Rows[0].client_secret_encrypted) {
      const measurementId = ga4Rows[0].property_id;
      const apiSecret = decryptSeoToken(ga4Rows[0].client_secret_encrypted);

      if (measurementId && apiSecret) {
        fetch(
          `https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`,
          {
            method: "POST",
            body: JSON.stringify({
              client_id: params.sessionId || "anonymous_user",
              events: [
                {
                  name: cleanEvent,
                  params: {
                    page_location: `https://xpertwebsolution.com${cleanPath}`,
                    page_path: cleanPath,
                    ...(params.payload || {}),
                  },
                },
              ],
            }),
          }
        ).catch(() => {});
      }
    }
  } catch (mpErr) {
    // Non-blocking measurement protocol dispatch
  }

  return eventId;
}

/**
 * Get conversion analytics, event counts, breakdown by type/source, and recent event stream.
 */
export async function getConversionAnalytics(days = 30, limit = 50): Promise<ConversionMetrics> {
  const recentEvents = await queryDb<ConversionEventRecord>(
    `SELECT id, event_name, page_path, traffic_source, utm_source, utm_medium, utm_campaign, session_id, ip_address, payload, created_at
     FROM seo_conversion_events
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     ORDER BY id DESC
     LIMIT ?`,
    [days, limit]
  );

  const countRows = await queryDb<{ event_name: string; count: number }>(
    `SELECT event_name, COUNT(*) as count
     FROM seo_conversion_events
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY event_name`,
    [days]
  );

  const byEvent: Record<string, number> = {};
  let totalConversions = 0;
  let leadsCount = 0;
  let demosCount = 0;
  let quotesCount = 0;
  let whatsAppCount = 0;

  for (const row of countRows) {
    const num = Number(row.count);
    byEvent[row.event_name] = num;
    totalConversions += num;

    if (row.event_name === "generate_lead") leadsCount += num;
    else if (row.event_name === "request_demo") demosCount += num;
    else if (row.event_name === "request_quote") quotesCount += num;
    else if (row.event_name === "whatsapp_click" || row.event_name === "contact_intent") whatsAppCount += num;
  }

  const sourceRows = await queryDb<{ traffic_source: string; count: number }>(
    `SELECT traffic_source, COUNT(*) as count
     FROM seo_conversion_events
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY traffic_source`,
    [days]
  );

  const bySource: Record<string, number> = {};
  for (const s of sourceRows) {
    bySource[s.traffic_source || "organic"] = Number(s.count);
  }

  const pageRows = await queryDb<{ page_path: string; count: number }>(
    `SELECT page_path, COUNT(*) as count
     FROM seo_conversion_events
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY page_path
     ORDER BY count DESC
     LIMIT 10`,
    [days]
  );

  return {
    totalConversions,
    leadsCount,
    demosCount,
    quotesCount,
    whatsAppCount,
    byEvent,
    bySource,
    topPages: pageRows.map((p) => ({ page_path: p.page_path, count: Number(p.count) })),
    recentEvents: recentEvents.map((r) => ({
      ...r,
      payload: typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload,
    })),
  };
}
