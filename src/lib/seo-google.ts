import { queryDb, executeDb, logAudit } from "@/lib/db";
import { encryptSeoToken, decryptSeoToken } from "@/lib/seo-crypto";

// =========================================================================
// GOOGLE SEARCH CONSOLE INTEGRATION (PHASE 3 MODULE 1)
// Enterprise OAuth 2.0 integration for real search analytics.
// Strictly ZERO fabricated or simulated metrics: returns authentic data only.
// Tokens are encrypted at rest using AES-256-GCM and never leaked to the client.
// =========================================================================

export interface GscIntegrationInfo {
  id: number;
  provider: "google_search_console";
  property_id: string | null;
  property_name: string | null;
  client_id: string | null;
  hasClientSecret: boolean;
  hasRefreshToken: boolean;
  is_connected: boolean;
  token_expiry: string | null;
  last_synced_at: string | null;
  sync_status: string;
  last_error: string | null;
}

export interface GscPerformanceRow {
  keys: string[];
  query?: string;
  page?: string;
  clicks: number;
  impressions: number;
  ctr: number; // Percentage e.g. 4.25
  position: number; // e.g. 8.4
}

export interface GscAnalyticsReport {
  isConnected: boolean;
  propertyId: string | null;
  startDate: string;
  endDate: string;
  totalClicks: number;
  totalImpressions: number;
  averageCtr: number;
  averagePosition: number;
  queries: GscPerformanceRow[];
  pages: GscPerformanceRow[];
  error?: string | null;
  verifiedSites?: string[];
}

/**
 * Resolve the public external origin from forwarded proxy headers so reverse-proxied
 * deployments (Nginx -> Next.js localhost:3001) never send localhost redirect URIs to Google.
 */
export function resolveGscPublicOrigin(headers: Headers, requestUrl: string): string {
  const url = new URL(requestUrl);
  const rawHost = (headers.get("x-forwarded-host") || headers.get("host") || "")
    .split(",")[0]
    .trim();
  const rawProto = (headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "https")
    .split(",")[0]
    .trim();

  if (rawHost && !rawHost.startsWith("localhost") && !rawHost.startsWith("127.0.0.1")) {
    const normalizedHost =
      rawHost === "xpertwebsolution.com" ? "www.xpertwebsolution.com" : rawHost;
    const scheme = normalizedHost.includes("xpertwebsolution.com") ? "https" : rawProto || "https";
    return `${scheme}://${normalizedHost}`;
  }

  if (process.env.NODE_ENV === "production") {
    return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.xpertwebsolution.com").replace(/\/+$/, "");
  }

  return url.origin;
}

/**
 * Fetch public-safe integration details (no secrets or decrypted tokens).
 */
export async function getGscIntegrationInfo(): Promise<GscIntegrationInfo | null> {
  const rows = await queryDb<any>(
    `SELECT id, provider, property_id, property_name, client_id,
            client_secret_encrypted, refresh_token_encrypted, token_expiry,
            is_connected, last_synced_at, sync_status, last_error
     FROM seo_integrations
     WHERE provider = 'google_search_console'
     LIMIT 1`
  );

  if (!rows || rows.length === 0) return null;

  const r = rows[0];
  return {
    id: r.id,
    provider: "google_search_console",
    property_id: r.property_id,
    property_name: r.property_name,
    client_id: r.client_id,
    hasClientSecret: Boolean(r.client_secret_encrypted),
    hasRefreshToken: Boolean(r.refresh_token_encrypted),
    is_connected: Boolean(r.is_connected),
    token_expiry: r.token_expiry ? new Date(r.token_expiry).toISOString() : null,
    last_synced_at: r.last_synced_at ? new Date(r.last_synced_at).toISOString() : null,
    sync_status: r.sync_status || "idle",
    last_error: r.last_error,
  };
}

/**
 * Save Google Cloud OAuth Credentials.
 */
export async function saveGscCredentials(params: {
  clientId: string;
  clientSecret?: string;
  propertyId?: string;
  propertyName?: string;
  adminUserId?: number;
  adminUserName?: string;
}): Promise<boolean> {
  const existing = await queryDb<any>(
    `SELECT id, client_secret_encrypted FROM seo_integrations WHERE provider = 'google_search_console' LIMIT 1`
  );

  const cleanClientId = params.clientId.trim();
  const cleanPropertyId = params.propertyId ? params.propertyId.trim() : "https://www.xpertwebsolution.com/";
  const cleanPropertyName = params.propertyName ? params.propertyName.trim() : "Xpert Web Solution";

  let secretEncrypted: string | null = null;
  if (params.clientSecret && params.clientSecret.trim()) {
    secretEncrypted = encryptSeoToken(params.clientSecret.trim());
  } else if (existing.length > 0 && existing[0].client_secret_encrypted) {
    secretEncrypted = existing[0].client_secret_encrypted;
  }

  if (existing.length > 0) {
    await executeDb(
      `UPDATE seo_integrations
       SET client_id = ?,
           client_secret_encrypted = ?,
           property_id = ?,
           property_name = ?,
           last_error = NULL,
           updated_at = NOW()
       WHERE provider = 'google_search_console'`,
      [cleanClientId, secretEncrypted, cleanPropertyId, cleanPropertyName]
    );
  } else {
    await executeDb(
      `INSERT INTO seo_integrations (provider, client_id, client_secret_encrypted, property_id, property_name)
       VALUES ('google_search_console', ?, ?, ?, ?)`,
      [cleanClientId, secretEncrypted, cleanPropertyId, cleanPropertyName]
    );
  }

  await logAudit({
    userId: params.adminUserId,
    userName: params.adminUserName || "Admin",
    action: "UPDATE",
    module: "SEO_INTEGRATIONS",
    details: `Updated Google Search Console credentials for property: ${cleanPropertyId}`,
  });

  return true;
}

/**
 * Generate standard Google OAuth 2.0 Authorization URL for Search Console readonly scope.
 */
export async function getGscAuthorizationUrl(redirectUri: string, state = "gsc_auth"): Promise<string> {
  const info = await getGscIntegrationInfo();
  const clientId = info?.client_id || process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new Error("Google Client ID is not configured. Please enter your Client ID in Settings first.");
  }

  const scope = "https://www.googleapis.com/auth/webmasters.readonly";
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    scope,
    access_type: "offline",
    prompt: "consent", // Force consent to ensure refresh_token is returned
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

/**
 * Exchange OAuth authorization code for Access & Refresh tokens.
 */
export async function exchangeGscOAuthCode(params: {
  code: string;
  redirectUri: string;
  adminUserId?: number;
  adminUserName?: string;
}): Promise<boolean> {
  const rows = await queryDb<any>(
    `SELECT client_id, client_secret_encrypted, refresh_token_encrypted FROM seo_integrations WHERE provider = 'google_search_console' LIMIT 1`
  );

  if (!rows || rows.length === 0) {
    throw new Error("Google Search Console integration not configured.");
  }

  const clientId = rows[0].client_id || process.env.GOOGLE_CLIENT_ID;
  const clientSecret = decryptSeoToken(rows[0].client_secret_encrypted) || process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing Google Client ID or Client Secret for token exchange.");
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: params.redirectUri,
      grant_type: "authorization_code",
    }),
  });

  const tokenData = await tokenRes.json();

  if (!tokenRes.ok || tokenData.error) {
    const errorMsg = tokenData.error_description || tokenData.error || "Token exchange failed";
    await executeDb(
      `UPDATE seo_integrations SET last_error = ?, sync_status = 'error' WHERE provider = 'google_search_console'`,
      [errorMsg]
    );
    throw new Error(errorMsg);
  }

  const accessTokenEncrypted = encryptSeoToken(tokenData.access_token);
  const refreshTokenEncrypted = tokenData.refresh_token
    ? encryptSeoToken(tokenData.refresh_token)
    : rows[0].refresh_token_encrypted;

  // Calculate token expiry (safety margin: 60s)
  const expiresIn = Number(tokenData.expires_in) || 3600;
  const tokenExpiry = new Date(Date.now() + (expiresIn - 60) * 1000);

  await executeDb(
    `UPDATE seo_integrations
     SET access_token_encrypted = ?,
         refresh_token_encrypted = ?,
         token_expiry = ?,
         is_connected = 1,
         sync_status = 'connected',
         last_error = NULL,
         last_synced_at = NOW(),
         updated_at = NOW()
     WHERE provider = 'google_search_console'`,
    [accessTokenEncrypted, refreshTokenEncrypted, tokenExpiry]
  );

  await logAudit({
    userId: params.adminUserId,
    userName: params.adminUserName || "OAuth Callback",
    action: "UPDATE",
    module: "SEO_INTEGRATIONS",
    details: "Successfully authorized Google Search Console OAuth token.",
  });

  return true;
}

/**
 * Get a valid, decrypted access token (refreshes transparently if expired).
 */
export async function getValidGscAccessToken(): Promise<string | null> {
  const rows = await queryDb<any>(
    `SELECT client_id, client_secret_encrypted, access_token_encrypted,
            refresh_token_encrypted, token_expiry, is_connected
     FROM seo_integrations
     WHERE provider = 'google_search_console'
     LIMIT 1`
  );

  if (!rows || rows.length === 0 || !rows[0].is_connected) {
    return null;
  }

  const r = rows[0];
  const now = Date.now();
  const expiryTime = r.token_expiry ? new Date(r.token_expiry).getTime() : 0;

  // If token is still valid for at least 2 minutes, return it directly
  if (expiryTime > now + 120000 && r.access_token_encrypted) {
    const decrypted = decryptSeoToken(r.access_token_encrypted);
    if (decrypted) return decrypted;
  }

  // Token is expired or expiring soon: Refresh it using refresh_token
  const refreshToken = decryptSeoToken(r.refresh_token_encrypted);
  const clientSecret = decryptSeoToken(r.client_secret_encrypted) || process.env.GOOGLE_CLIENT_SECRET;
  const clientId = r.client_id || process.env.GOOGLE_CLIENT_ID;

  if (!refreshToken || !clientSecret || !clientId) {
    console.warn("[GSC Token] Cannot refresh token: missing credentials or refresh token.");
    return null;
  }

  try {
    const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });

    const refreshData = await refreshRes.json();
    if (!refreshRes.ok || refreshData.error) {
      const errorMsg = refreshData.error_description || refreshData.error || "Failed to refresh token";
      await executeDb(
        `UPDATE seo_integrations SET last_error = ?, sync_status = 'auth_error' WHERE provider = 'google_search_console'`,
        [errorMsg]
      );
      return null;
    }

    const newAccessTokenEncrypted = encryptSeoToken(refreshData.access_token);
    const expiresIn = Number(refreshData.expires_in) || 3600;
    const newExpiry = new Date(Date.now() + (expiresIn - 60) * 1000);

    await executeDb(
      `UPDATE seo_integrations
       SET access_token_encrypted = ?,
           token_expiry = ?,
           last_error = NULL,
           updated_at = NOW()
       WHERE provider = 'google_search_console'`,
      [newAccessTokenEncrypted, newExpiry]
    );

    return refreshData.access_token;
  } catch (error: any) {
    console.error("[GSC Token] Refresh error:", error);
    return null;
  }
}

/**
 * Fetch real Google Search Console Analytics.
 * Strictly ZERO fabricated data: if not authenticated or no real clicks exist, returns empty rows.
 */
export async function fetchGscSearchAnalytics(options?: {
  startDate?: string;
  endDate?: string;
  rowLimit?: number;
}): Promise<GscAnalyticsReport> {
  const info = await getGscIntegrationInfo();

  // Compute default date range: Last 28 days
  const today = new Date();
  const defaultEndDate = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]; // GSC has ~2-day delay
  const defaultStartDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const startDate = options?.startDate || defaultStartDate;
  const endDate = options?.endDate || defaultEndDate;
  const rowLimit = options?.rowLimit || 50;

  const emptyReport: GscAnalyticsReport = {
    isConnected: Boolean(info?.is_connected),
    propertyId: info?.property_id || "https://www.xpertwebsolution.com/",
    startDate,
    endDate,
    totalClicks: 0,
    totalImpressions: 0,
    averageCtr: 0,
    averagePosition: 0,
    queries: [],
    pages: [],
    error: info?.last_error || null,
  };

  if (!info || !info.is_connected) {
    return emptyReport;
  }

  const accessToken = await getValidGscAccessToken();
  if (!accessToken) {
    return {
      ...emptyReport,
      error: info.last_error || "OAuth access token missing or expired. Please re-authorize Google Search Console.",
    };
  }

  const siteUrl = info.property_id || "https://www.xpertwebsolution.com/";
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;

  try {
    // 1. Fetch Top Search Queries
    const queryRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ["query"],
        rowLimit,
      }),
    });

    const queryData = await queryRes.json();

    if (!queryRes.ok || queryData.error) {
      let errorMsg = queryData.error?.message || "Search Console query failed";
      let verifiedSites: string[] = [];
      try {
        const sitesRes = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (sitesRes.ok) {
          const sitesJson = await sitesRes.json();
          verifiedSites = (sitesJson.siteEntry || []).map((s: any) => s.siteUrl).filter(Boolean);
          if (verifiedSites.length > 0) {
            errorMsg = `${errorMsg} Available Search Console properties on your account: ${verifiedSites.join(", ")}`;
          }
        }
      } catch {
        // Ignore secondary site lookup failure
      }
      await executeDb(
        `UPDATE seo_integrations SET last_error = ?, sync_status = 'error' WHERE provider = 'google_search_console'`,
        [errorMsg]
      );
      return {
        ...emptyReport,
        isConnected: true,
        error: errorMsg,
        verifiedSites,
      };
    }

    const queryRows: GscPerformanceRow[] = (queryData.rows || []).map((r: any) => ({
      keys: r.keys || [],
      query: r.keys ? r.keys[0] : "",
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
      ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
      position: Number((r.position || 0).toFixed(1)),
    }));

    // 2. Fetch Top Indexed Pages
    const pageRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ["page"],
        rowLimit,
      }),
    });

    const pageData = await pageRes.json();
    const pageRows: GscPerformanceRow[] = (pageData.rows || []).map((r: any) => ({
      keys: r.keys || [],
      page: r.keys ? r.keys[0] : "",
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
      ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
      position: Number((r.position || 0).toFixed(1)),
    }));

    // Aggregate totals across queries
    let totalClicks = 0;
    let totalImpressions = 0;
    let positionSum = 0;

    for (const r of queryRows) {
      totalClicks += r.clicks;
      totalImpressions += r.impressions;
      positionSum += r.position * r.impressions;
    }

    const averageCtr = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;
    const averagePosition = totalImpressions > 0 ? Number((positionSum / totalImpressions).toFixed(1)) : 0;

    // Update last_synced_at timestamp
    await executeDb(
      `UPDATE seo_integrations
       SET last_synced_at = NOW(), sync_status = 'synced', last_error = NULL
       WHERE provider = 'google_search_console'`
    );

    return {
      isConnected: true,
      propertyId: siteUrl,
      startDate,
      endDate,
      totalClicks,
      totalImpressions,
      averageCtr,
      averagePosition,
      queries: queryRows,
      pages: pageRows,
    };
  } catch (error: any) {
    console.error("[GSC Analytics] Fetch error:", error);
    await executeDb(
      `UPDATE seo_integrations SET last_error = ?, sync_status = 'error' WHERE provider = 'google_search_console'`,
      [error.message]
    );
    return {
      ...emptyReport,
      isConnected: true,
      error: error.message || "Failed to fetch Search Console analytics",
    };
  }
}

/**
 * Disconnect Search Console integration.
 */
export async function disconnectGsc(adminUserId?: number, adminUserName?: string): Promise<boolean> {
  await executeDb(
    `UPDATE seo_integrations
     SET is_connected = 0,
         access_token_encrypted = NULL,
         refresh_token_encrypted = NULL,
         token_expiry = NULL,
         sync_status = 'disconnected',
         updated_at = NOW()
     WHERE provider = 'google_search_console'`
  );

  await logAudit({
    userId: adminUserId,
    userName: adminUserName || "Admin",
    action: "UPDATE",
    module: "SEO_INTEGRATIONS",
    details: "Disconnected Google Search Console integration.",
  });

  return true;
}
