import { NextRequest, NextResponse } from "next/server";
import { getOAuthConfig, OAuthProvider, resolvePublicOrigin } from "@/lib/oauth";

const VALID_PROVIDERS: OAuthProvider[] = ["google", "facebook", "instagram"];

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  if (!VALID_PROVIDERS.includes(provider as OAuthProvider)) {
    return NextResponse.json({ success: false, message: "Unsupported OAuth provider." }, { status: 400 });
  }

  const typedProvider = provider as OAuthProvider;
  const origin = resolvePublicOrigin(req);
  const { searchParams } = new URL(req.url);
  const connectUserId = searchParams.get("connectUserId") || "";
  const cfg = await getOAuthConfig(typedProvider);

  if (!cfg.configured) {
    const label =
      typedProvider === "google"
        ? "Google / Gmail"
        : typedProvider === "facebook"
          ? "Facebook"
          : "Instagram";
    const target = connectUserId ? "/dashboard" : "/login";
    return NextResponse.redirect(
      `${origin}${target}?oauth_error=${encodeURIComponent(
        `${label} OAuth is not configured yet. Please add ${label} Client ID & Secret in Admin → System Settings.`
      )}`
    );
  }

  const redirectUri =
    typedProvider === "google" && cfg.usingFallbackGsc
      ? `${origin}/api/seo/integrations/google/callback`
      : `${origin}/api/auth/oauth/${typedProvider}/callback`;
  const statePayload = JSON.stringify({
    provider: typedProvider,
    flow: "user_login",
    redirectUri,
    connectUserId: connectUserId || null,
    nonce: Math.random().toString(36).slice(2, 10),
  });
  const state = Buffer.from(statePayload).toString("base64url");

  let authUrl = "";
  if (typedProvider === "google") {
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile https://www.googleapis.com/auth/contacts.readonly",
      access_type: "offline",
      prompt: "consent",
      state,
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (typedProvider === "facebook") {
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "email,public_profile",
      state,
    });
    authUrl = `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  } else {
    const params = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "instagram_business_basic",
      state,
    });
    authUrl = `https://www.instagram.com/oauth/authorize?${params.toString()}`;
  }

  return NextResponse.redirect(authUrl);
}
