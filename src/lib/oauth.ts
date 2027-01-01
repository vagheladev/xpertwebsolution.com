import { queryDb, executeDb } from "@/lib/db";

export type OAuthProvider = "google" | "facebook" | "instagram";

export interface OAuthProviderConfig {
  provider: OAuthProvider;
  clientId: string;
  clientSecret: string;
  configured: boolean;
  usingFallbackGsc?: boolean;
}

export async function ensureOAuthSchema() {
  await executeDb(`
    CREATE TABLE IF NOT EXISTS user_oauth_accounts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      provider VARCHAR(32) NOT NULL,
      provider_user_id VARCHAR(255) NOT NULL,
      email VARCHAR(255) NULL,
      display_name VARCHAR(255) NULL,
      avatar_url VARCHAR(500) NULL,
      access_token TEXT NULL,
      refresh_token TEXT NULL,
      token_expires_at DATETIME NULL,
      scopes TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_provider_uid (provider, provider_user_id),
      KEY idx_user_provider (user_id, provider)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS user_contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      owner_user_id INT NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NULL,
      source VARCHAR(50) NOT NULL DEFAULT 'manual',
      notes VARCHAR(500) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_owner_email (owner_user_id, email),
      KEY idx_owner (owner_user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS user_follow_up_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      note_content TEXT NOT NULL,
      due_date DATE NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_user_notes (user_id, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export function resolvePublicOrigin(req: Request): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "www.xpertwebsolution.com";
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function getOAuthConfig(provider: OAuthProvider): Promise<OAuthProviderConfig> {
  const keysMap: Record<OAuthProvider, { idKey: string; secretKey: string; envId: string; envSecret: string }> = {
    google: {
      idKey: "oauth_google_client_id",
      secretKey: "oauth_google_client_secret",
      envId: process.env.GOOGLE_CLIENT_ID || "",
      envSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
    facebook: {
      idKey: "oauth_facebook_app_id",
      secretKey: "oauth_facebook_app_secret",
      envId: process.env.FACEBOOK_CLIENT_ID || process.env.FACEBOOK_APP_ID || "",
      envSecret: process.env.FACEBOOK_CLIENT_SECRET || process.env.FACEBOOK_APP_SECRET || "",
    },
    instagram: {
      idKey: "oauth_instagram_app_id",
      secretKey: "oauth_instagram_app_secret",
      envId: process.env.INSTAGRAM_CLIENT_ID || process.env.INSTAGRAM_APP_ID || "",
      envSecret: process.env.INSTAGRAM_CLIENT_SECRET || process.env.INSTAGRAM_APP_SECRET || "",
    },
  };

  const cfg = keysMap[provider];
  let clientId = cfg.envId;
  let clientSecret = cfg.envSecret;
  let usingFallbackGsc = false;

  try {
    const rows: any[] = await queryDb(
      `SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN (?, ?)`,
      [cfg.idKey, cfg.secretKey]
    );
    for (const r of rows) {
      if (r.setting_key === cfg.idKey && r.setting_value) clientId = String(r.setting_value).trim();
      if (r.setting_key === cfg.secretKey && r.setting_value) clientSecret = String(r.setting_value).trim();
    }

    // Fallback for Google: reuse GSC OAuth Client ID/Secret if configured in seo_integrations
    if (provider === "google" && (!clientId || !clientSecret)) {
      const seoRows: any[] = await queryDb(
        `SELECT client_id, client_secret_encrypted FROM seo_integrations WHERE provider = 'google_search_console' LIMIT 1`
      );
      if (seoRows.length > 0 && seoRows[0].client_id) {
        clientId = clientId || String(seoRows[0].client_id).trim();
        if (!clientSecret && seoRows[0].client_secret_encrypted) {
          try {
            const { decryptSeoToken } = await import("@/lib/seo-crypto");
            clientSecret = decryptSeoToken(seoRows[0].client_secret_encrypted) || "";
          } catch {}
        }
        if (clientId && clientSecret) usingFallbackGsc = true;
      }
    }
  } catch {}

  return {
    provider,
    clientId,
    clientSecret,
    configured: Boolean(clientId && clientSecret),
    usingFallbackGsc,
  };
}

export async function refreshGoogleAccessToken(userId: number): Promise<string | null> {
  try {
    await ensureOAuthSchema();
    const rows: any[] = await queryDb(
      `SELECT id, access_token, refresh_token, token_expires_at FROM user_oauth_accounts WHERE user_id = ? AND provider = 'google' LIMIT 1`,
      [userId]
    );
    if (!rows.length) return null;
    const acc = rows[0];
    const expiresAt = acc.token_expires_at ? new Date(acc.token_expires_at).getTime() : 0;
    if (acc.access_token && (!expiresAt || expiresAt > Date.now() + 60_000)) {
      return acc.access_token;
    }
    if (!acc.refresh_token) return acc.access_token || null;

    const cfg = await getOAuthConfig("google");
    if (!cfg.configured) return acc.access_token || null;

    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        refresh_token: acc.refresh_token,
        grant_type: "refresh_token",
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) return acc.access_token || null;

    const newExpires = new Date(Date.now() + Number(data.expires_in || 3600) * 1000);
    await executeDb(
      `UPDATE user_oauth_accounts SET access_token = ?, token_expires_at = ? WHERE id = ?`,
      [data.access_token, newExpires, acc.id]
    );
    return data.access_token;
  } catch {
    return null;
  }
}

export async function fetchGoogleContacts(accessToken: string): Promise<Array<{ name: string; email: string; phone: string; source: string }>> {
  const results: Array<{ name: string; email: string; phone: string; source: string }> = [];
  const seen = new Set<string>();

  const pushContact = (name: string, email: string, phone: string, source: string) => {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@") || seen.has(cleanEmail)) return;
    seen.add(cleanEmail);
    results.push({
      name: (name || cleanEmail.split("@")[0]).trim(),
      email: cleanEmail,
      phone: (phone || "").trim(),
      source,
    });
  };

  try {
    const connRes = await fetch(
      "https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers&pageSize=500",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (connRes.ok) {
      const connData = await connRes.json();
      for (const person of connData.connections || []) {
        const name = person.names?.[0]?.displayName || "";
        const phone = person.phoneNumbers?.[0]?.value || "";
        for (const em of person.emailAddresses || []) {
          pushContact(name, em.value, phone, "google_contacts");
        }
      }
    }
  } catch {}

  try {
    const otherRes = await fetch(
      "https://people.googleapis.com/v1/otherContacts?readMask=names,emailAddresses,phoneNumbers&pageSize=500",
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (otherRes.ok) {
      const otherData = await otherRes.json();
      for (const person of otherData.otherContacts || []) {
        const name = person.names?.[0]?.displayName || "";
        const phone = person.phoneNumbers?.[0]?.value || "";
        for (const em of person.emailAddresses || []) {
          pushContact(name, em.value, phone, "gmail_other_contacts");
        }
      }
    }
  } catch {}

  return results;
}
