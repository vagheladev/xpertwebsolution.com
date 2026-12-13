import { NextRequest, NextResponse } from "next/server";
import { getGscAuthorizationUrl, resolveGscPublicOrigin } from "@/lib/seo-google";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/google/oauth
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const origin = resolveGscPublicOrigin(req.headers, req.url);
    const redirectUri = `${origin}/api/seo/integrations/google/callback`;
    const authUrl = await getGscAuthorizationUrl(redirectUri);

    // If caller wants JSON, return authUrl; if browser navigation, redirect directly
    if (url.searchParams.get("format") === "json") {
      return NextResponse.json({
        success: true,
        authUrl,
        redirectUri,
      });
    }

    return NextResponse.redirect(authUrl);
  } catch (error: any) {
    console.error("[API GSC OAuth] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate Google OAuth URL" },
      { status: 400 }
    );
  }
}
