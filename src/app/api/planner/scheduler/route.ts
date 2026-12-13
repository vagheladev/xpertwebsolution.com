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
import {
  sendEveningAiReviewEmail,
  sendMorningActionPlanEmail,
} from "@/lib/planner-mailer";

export const dynamic = "force-dynamic";

function getIstHm(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

function getYesterdayDateStr(todayStr: string): string {
  const [y, m, d] = todayStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

function isTimeAtOrAfterWindow(currentHm: string, targetHm: string): boolean {
  const [ch, cm] = currentHm.split(":").map(Number);
  const [th, tm] = targetHm.split(":").map(Number);
  const curMin = ch * 60 + cm;
  const tgtMin = th * 60 + tm;
  // Trigger within [target, target + 90 mins] so cron runs reliably even after brief downtime
  return curMin >= tgtMin && curMin <= tgtMin + 90;
}

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || "auto_check";
    const force = Boolean(body.force);
    const todayIst = getTodayIstDateString();
    const currentHm = getIstHm();
    const settings = await getPlannerSettings();

    const results: Record<string, any> = {
      ist_date: todayIst,
      ist_time: currentHm,
      morning_target: settings.morning_email_time,
      evening_target: settings.evening_email_time,
      morning: null,
      evening: null,
    };

    if (
      action === "run_morning" ||
      (action === "auto_check" && isTimeAtOrAfterWindow(currentHm, settings.morning_email_time))
    ) {
      const yesterdayStr = getYesterdayDateStr(todayIst);
      const [todayEntry, yesterdayEntry, tasks, pendingCarryForward] = await Promise.all([
        getOrCreatePlannerEntry(todayIst),
        getOrCreatePlannerEntry(yesterdayStr),
        getTasksForDate(todayIst),
        getPendingCarryForwardTasks(todayIst),
      ]);

      results.morning = await sendMorningActionPlanEmail({
        recipientEmail: settings.recipient_email,
        date: todayIst,
        todayEntry,
        yesterdayGoal: yesterdayEntry.ai_one_goal,
        tasks,
        pendingCarryForward,
        force,
      });
    }

    if (
      action === "run_evening" ||
      (action === "auto_check" && isTimeAtOrAfterWindow(currentHm, settings.evening_email_time))
    ) {
      const entry = await getOrCreatePlannerEntry(todayIst);
      const [transactions, cashflow, tasks, pendingCarryForward] = await Promise.all([
        getTransactionsForEntry(entry.id),
        getFinancialCashflowSummary(todayIst, entry.id),
        getTasksForDate(todayIst),
        getPendingCarryForwardTasks(todayIst),
      ]);

      const coachReview = await generateAndSaveAiCoachReview({
        entry,
        cashflow,
        transactions,
        tasks,
        pendingCarryForward,
        preferredProvider: settings.ai_provider,
      });

      results.evening = await sendEveningAiReviewEmail({
        recipientEmail: settings.recipient_email,
        date: todayIst,
        entry,
        cashflow,
        tasks,
        pendingCarryForward,
        coachReview,
        force,
      });
    }

    return NextResponse.json({ success: true, ...results });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Planner scheduler failed" },
      { status: 500 }
    );
  }
}
