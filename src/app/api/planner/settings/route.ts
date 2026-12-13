import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import { getPlannerSettings, updatePlannerSettings } from "@/lib/planner-db";
import { PlannerSettingsSchema } from "@/types/planner";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const settings = await getPlannerSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to load settings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = PlannerSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await updatePlannerSettings(parsed.data, auth.session.name);
    return NextResponse.json({
      success: true,
      message: "Planner settings saved successfully.",
      settings: updated,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to save settings" }, { status: 500 });
  }
}
