import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import {
  getFinancialCashflowSummary,
  getOrCreatePlannerEntry,
  getPendingCarryForwardTasks,
  getPlannerSettings,
  getTasksForDate,
  getTodayIstDateString,
  getTransactionsForEntry,
} from "@/lib/planner-db";
import { generateAndSaveAiCoachReview } from "@/lib/planner-ai";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const entryDate =
      body.entry_date && /^\d{4}-\d{2}-\d{2}$/.test(body.entry_date)
        ? body.entry_date
        : getTodayIstDateString();

    const entry = await getOrCreatePlannerEntry(entryDate);
    const [transactions, cashflow, tasks, pendingCarryForward, settings] = await Promise.all([
      getTransactionsForEntry(entry.id),
      getFinancialCashflowSummary(entryDate, entry.id),
      getTasksForDate(entryDate),
      getPendingCarryForwardTasks(entryDate),
      getPlannerSettings(),
    ]);

    const review = await generateAndSaveAiCoachReview({
      entry,
      cashflow,
      transactions,
      tasks,
      pendingCarryForward,
      preferredProvider: settings.ai_provider,
    });

    return NextResponse.json({
      success: true,
      message: `AI Growth Review generated (${review.provider_used}).`,
      review,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to generate AI Growth Review" },
      { status: 500 }
    );
  }
}
