import { NextResponse } from "next/server";
import { getBillingSettings, updateBillingSettings } from "@/lib/revenue-db";

export async function GET() {
  try {
    const settings = await getBillingSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("GET /api/revenue/settings error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const success = await updateBillingSettings(body);
    if (!success) {
      return NextResponse.json(
        { success: false, error: "No settings provided or update failed" },
        { status: 400 }
      );
    }
    const updated = await getBillingSettings();
    return NextResponse.json({
      success: true,
      message: "Billing & bank settings updated successfully",
      settings: updated,
    });
  } catch (error: any) {
    console.error("PUT /api/revenue/settings error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
