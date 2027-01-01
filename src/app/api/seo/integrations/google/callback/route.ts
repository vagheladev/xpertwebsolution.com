import { NextRequest, NextResponse } from "next/server";
import { exchangeGscOAuthCode, resolveGscPublicOrigin } from "@/lib/seo-google";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/google/callback
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const rawState = url.searchParams.get("state") || "";
  const origin = resolveGscPublicOrigin(req.headers, req.url);

  // If this Google OAuth flow was initiated by User Login / Dashboard Contacts, forward to /api/auth/oauth/google/callback
  try {
    if (rawState) {
      const decoded = JSON.parse(Buffer.from(rawState, "base64url").toString("utf8"));
      if (decoded?.flow === "user_login") {
        const fwd = new URL(`${origin}/api/auth/oauth/google/callback`);
        if (code) fwd.searchParams.set("code", code);
        if (error) fwd.searchParams.set("error", error);
        fwd.searchParams.set("state", rawState);
        return NextResponse.redirect(fwd.toString());
      }
    }
  } catch {}

  if (error) {
    console.error("[GSC Callback] Google returned OAuth error:", error);
    return NextResponse.redirect(
      `${origin}/admin?tab=seo_growth&sub=gsc&error=${encodeURIComponent(error)}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${origin}/admin?tab=seo_growth&sub=gsc&error=missing_code`
    );
  }

  try {
    const redirectUri = `${origin}/api/seo/integrations/google/callback`;
    await exchangeGscOAuthCode({
      code,
      redirectUri,
      adminUserName: "Google OAuth Flow",
    });

    return NextResponse.redirect(
      `${origin}/admin?tab=seo_growth&sub=gsc&status=connected`
    );
  } catch (err: any) {
    console.error("[GSC Callback] Token exchange error:", err);
    return NextResponse.redirect(
      `${origin}/admin?tab=seo_growth&sub=gsc&error=${encodeURIComponent(err.message || "token_exchange_failed")}`
    );
  }
}
