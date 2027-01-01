import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import {
  ensureOAuthSchema,
  getOAuthConfig,
  OAuthProvider,
  resolvePublicOrigin,
} from "@/lib/oauth";

const VALID_PROVIDERS: OAuthProvider[] = ["google", "facebook", "instagram"];

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = resolvePublicOrigin(req);

  if (!VALID_PROVIDERS.includes(provider as OAuthProvider)) {
    return NextResponse.redirect(`${origin}/login?oauth_error=${encodeURIComponent("Unsupported OAuth provider.")}`);
  }

  const typedProvider = provider as OAuthProvider;
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error_description") || searchParams.get("error");
  const rawState = searchParams.get("state") || "";

  let connectUserId: number | null = null;
  let stateRedirectUri = "";
  try {
    const decoded = JSON.parse(Buffer.from(rawState, "base64url").toString("utf8"));
    if (decoded?.connectUserId) connectUserId = Number(decoded.connectUserId) || null;
    if (decoded?.redirectUri && String(decoded.redirectUri).startsWith(origin)) {
      stateRedirectUri = String(decoded.redirectUri);
    }
  } catch {}

  if (errorParam || !code) {
    const target = connectUserId ? "/dashboard" : "/login";
    return NextResponse.redirect(
      `${origin}${target}?oauth_error=${encodeURIComponent(errorParam || "Authorization cancelled or missing code.")}`
    );
  }

  try {
    await ensureOAuthSchema();
    const cfg = await getOAuthConfig(typedProvider);
    if (!cfg.configured) {
      return NextResponse.redirect(
        `${origin}/login?oauth_error=${encodeURIComponent(`${typedProvider} OAuth credentials missing.`)}`
      );
    }

    const redirectUri = stateRedirectUri || `${origin}/api/auth/oauth/${typedProvider}/callback`;

    let accessToken = "";
    let refreshToken: string | null = null;
    let expiresIn = 3600;
    let providerUserId = "";
    let email = "";
    let firstName = "";
    let lastName = "";
    let avatarUrl = "";
    let scopes = "";

    if (typedProvider === "google") {
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: cfg.clientId,
          client_secret: cfg.clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || tokenData.error || "Google token exchange failed.");
      }
      accessToken = tokenData.access_token;
      refreshToken = tokenData.refresh_token || null;
      expiresIn = Number(tokenData.expires_in || 3600);
      scopes = tokenData.scope || "openid email profile contacts.readonly";

      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const u = await userRes.json();
      if (!userRes.ok || !u.id) throw new Error("Failed to fetch Google user profile.");
      providerUserId = String(u.id);
      email = String(u.email || "").trim().toLowerCase();
      firstName = String(u.given_name || u.name || "Google").trim();
      lastName = String(u.family_name || "").trim();
      avatarUrl = String(u.picture || "");
    } else if (typedProvider === "facebook") {
      const tokenParams = new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: redirectUri,
        code,
      });
      const tokenRes = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?${tokenParams.toString()}`);
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error?.message || "Facebook token exchange failed.");
      }
      accessToken = tokenData.access_token;
      expiresIn = Number(tokenData.expires_in || 5184000);
      scopes = "email,public_profile";

      const userRes = await fetch(
        `https://graph.facebook.com/v19.0/me?fields=id,name,first_name,last_name,email,picture.type(large)&access_token=${encodeURIComponent(accessToken)}`
      );
      const u = await userRes.json();
      if (!userRes.ok || !u.id) throw new Error("Failed to fetch Facebook user profile.");
      providerUserId = String(u.id);
      email = String(u.email || `fb_${providerUserId}@facebook.oauth.local`).trim().toLowerCase();
      firstName = String(u.first_name || u.name || "Facebook").trim();
      lastName = String(u.last_name || "").trim();
      avatarUrl = String(u.picture?.data?.url || "");
    } else {
      const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: cfg.clientId,
          client_secret: cfg.clientSecret,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_message || "Instagram token exchange failed.");
      }
      accessToken = tokenData.access_token;
      scopes = "instagram_business_basic";

      const userRes = await fetch(
        `https://graph.instagram.com/me?fields=id,username,name,profile_picture_url&access_token=${encodeURIComponent(accessToken)}`
      );
      const u = await userRes.json();
      providerUserId = String(u.id || tokenData.user_id || "");
      const username = String(u.username || `ig_${providerUserId}`).trim();
      email = `${username.toLowerCase()}@instagram.oauth.local`;
      firstName = String(u.name || username).trim();
      lastName = "";
      avatarUrl = String(u.profile_picture_url || "");
    }

    let userId: number | null = connectUserId;

    if (!userId) {
      const linked: any[] = await queryDb(
        `SELECT user_id FROM user_oauth_accounts WHERE provider = ? AND provider_user_id = ? LIMIT 1`,
        [typedProvider, providerUserId]
      );
      if (linked.length > 0) {
        userId = Number(linked[0].user_id);
      }
    }

    if (!userId && email) {
      const byEmail: any[] = await queryDb(
        `SELECT id FROM users WHERE email = ? LIMIT 1`,
        [email]
      );
      if (byEmail.length > 0) {
        userId = Number(byEmail[0].id);
      }
    }

    if (!userId) {
      const placeholderMobile = `oa_${typedProvider.slice(0, 2)}_${Date.now().toString().slice(-8)}`;
      const defaultPerms = JSON.stringify({
        can_view: true,
        can_create: false,
        can_update: false,
        can_delete: false,
        modules: [],
      });
      const randomPass = crypto.randomBytes(16).toString("hex");
      const ins: any = await executeDb(
        `INSERT INTO users (first_name, last_name, email, mobile, password, is_verified, role, photo_url, permissions, status)
         VALUES (?, ?, ?, ?, ?, 1, 'user', ?, ?, 'active')`,
        [firstName || "User", lastName || "", email, placeholderMobile, randomPass, avatarUrl || null, defaultPerms]
      );
      userId = Number(ins.insertId);
    } else if (avatarUrl) {
      await executeDb(
        `UPDATE users SET photo_url = COALESCE(NULLIF(photo_url, ''), ?) WHERE id = ?`,
        [avatarUrl, userId]
      );
    }

    const expiresAt = new Date(Date.now() + expiresIn * 1000);
    await executeDb(
      `INSERT INTO user_oauth_accounts
        (user_id, provider, provider_user_id, email, display_name, avatar_url, access_token, refresh_token, token_expires_at, scopes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        user_id = VALUES(user_id),
        email = VALUES(email),
        display_name = VALUES(display_name),
        avatar_url = VALUES(avatar_url),
        access_token = VALUES(access_token),
        refresh_token = COALESCE(VALUES(refresh_token), refresh_token),
        token_expires_at = VALUES(token_expires_at),
        scopes = VALUES(scopes)`,
      [
        userId,
        typedProvider,
        providerUserId,
        email,
        `${firstName} ${lastName}`.trim(),
        avatarUrl,
        accessToken,
        refreshToken,
        expiresAt,
        scopes,
      ]
    );

    if (connectUserId) {
      return NextResponse.redirect(`${origin}/dashboard?tab=contacts&oauth_connected=${typedProvider}`);
    }

    const oneTimeToken = `oa_${crypto.randomBytes(18).toString("hex")}`;
    await executeDb(
      `UPDATE users SET otp = ?, otp_expiry = DATE_ADD(NOW(), INTERVAL 3 MINUTE) WHERE id = ?`,
      [oneTimeToken, userId]
    );

    await logAudit({
      userId,
      userName: `${firstName} ${lastName}`.trim() || email,
      action: `OAUTH_LOGIN_${typedProvider.toUpperCase()}`,
      module: "auth",
      details: `Authenticated via ${typedProvider} OAuth (${email})`,
    });

    return NextResponse.redirect(
      `${origin}/login?oauth_token=${encodeURIComponent(oneTimeToken)}&provider=${typedProvider}`
    );
  } catch (err: any) {
    console.error(`[OAuth ${typedProvider} Callback] Error:`, err);
    const target = connectUserId ? "/dashboard" : "/login";
    return NextResponse.redirect(
      `${origin}${target}?oauth_error=${encodeURIComponent(err.message || "OAuth sign-in failed.")}`
    );
  }
}
