import { NextRequest, NextResponse } from "next/server";
import { getGscIntegrationInfo, saveGscCredentials, disconnectGsc } from "@/lib/seo-google";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/google
export async function GET() {
  try {
    const info = await getGscIntegrationInfo();
    return NextResponse.json({
      success: true,
      integration: info,
    });
  } catch (error: any) {
    console.error("[API SEO GSC] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load GSC integration status" },
      { status: 500 }
    );
  }
}

// POST /api/seo/integrations/google (Save credentials)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    if (!body.clientId || typeof body.clientId !== "string" || !body.clientId.trim()) {
      return NextResponse.json(
        { success: false, error: "Google Client ID is required." },
        { status: 400 }
      );
    }

    await saveGscCredentials({
      clientId: body.clientId,
      clientSecret: body.clientSecret,
      propertyId: body.propertyId,
      propertyName: body.propertyName,
      adminUserId: body.adminUserId ? Number(body.adminUserId) : undefined,
      adminUserName: body.adminUserName || "Admin",
    });

    const updated = await getGscIntegrationInfo();

    return NextResponse.json({
      success: true,
      message: "Google Search Console credentials saved successfully.",
      integration: updated,
    });
  } catch (error: any) {
    console.error("[API SEO GSC] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save GSC credentials" },
      { status: 500 }
    );
  }
}

// DELETE /api/seo/integrations/google (Disconnect)
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const adminUserId = searchParams.get("adminUserId");
    const adminUserName = searchParams.get("adminUserName") || "Admin";

    await disconnectGsc(adminUserId ? Number(adminUserId) : undefined, adminUserName);

    return NextResponse.json({
      success: true,
      message: "Google Search Console property disconnected.",
    });
  } catch (error: any) {
    console.error("[API SEO GSC] DELETE Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to disconnect GSC" },
      { status: 500 }
    );
  }
}
