import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import { upsertPlannerEntry } from "@/lib/planner-db";
import { PlannerEntrySchema } from "@/types/planner";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = PlannerEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
    }

    const entry = await upsertPlannerEntry(parsed.data);
    return NextResponse.json({
      success: true,
      message: `Daily routine saved for ${entry.entry_date}.`,
      entry,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to save entry" }, { status: 500 });
  }
}
