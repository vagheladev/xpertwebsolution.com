import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import {
  getOrCreatePlannerEntry,
  getTransactionsForEntry,
  getFinancialCashflowSummary,
  getTasksForDate,
  getPendingCarryForwardTasks,
  getPlannerSettings,
  getRecentEmailLogs,
  getTodayIstDateString,
} from "@/lib/planner-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");
    const targetDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : getTodayIstDateString();

    const entry = await getOrCreatePlannerEntry(targetDate);
    const [transactions, financialSummary, tasks, pendingCarryForward, settings, emailLogs] =
      await Promise.all([
        getTransactionsForEntry(entry.id),
        getFinancialCashflowSummary(targetDate, entry.id),
        getTasksForDate(targetDate),
        getPendingCarryForwardTasks(targetDate),
        getPlannerSettings(),
        getRecentEmailLogs(20),
      ]);

    return NextResponse.json({
      success: true,
      date: targetDate,
      entry,
      transactions,
      financial_summary: financialSummary,
      tasks,
      pending_carry_forward: pendingCarryForward,
      settings,
      email_logs: emailLogs,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load daily planner overview" },
      { status: 500 }
    );
  }
}
