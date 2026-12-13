import { NextRequest, NextResponse } from "next/server";
import { getGa4Config, saveGa4Config } from "@/lib/seo-analytics";

export const dynamic = "force-dynamic";

// GET /api/seo/integrations/ga4
export async function GET() {
  try {
    const config = await getGa4Config();
    return NextResponse.json({
      success: true,
      config,
    });
  } catch (error: any) {
    console.error("[API GA4 Config] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load GA4 config" },
      { status: 500 }
    );
  }
}

// POST /api/seo/integrations/ga4 (Save Measurement ID)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    if (!body.measurementId || typeof body.measurementId !== "string" || !body.measurementId.trim()) {
      return NextResponse.json(
        { success: false, error: "GA4 Measurement ID is required." },
        { status: 400 }
      );
    }

    await saveGa4Config({
      measurementId: body.measurementId,
      apiSecret: body.apiSecret,
      propertyName: body.propertyName,
      adminUserId: body.adminUserId ? Number(body.adminUserId) : undefined,
      adminUserName: body.adminUserName || "Admin",
    });

    const updated = await getGa4Config();

    return NextResponse.json({
      success: true,
      message: "GA4 configuration saved successfully.",
      config: updated,
    });
  } catch (error: any) {
    console.error("[API GA4 Config] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save GA4 config" },
      { status: 500 }
    );
  }
}
