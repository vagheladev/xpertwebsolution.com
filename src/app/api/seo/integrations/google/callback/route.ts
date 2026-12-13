import { NextRequest, NextResponse } from "next/server";
import { exchangeGscOAuthCode, resolveGscPublicOrigin } from "@/lib/seo-google";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/google/callback
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const origin = resolveGscPublicOrigin(req.headers, req.url);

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
