import type {
  DailyPlannerEntryRecord,
  DailyPlannerTaskRecord,
  DailyPlannerTransactionRecord,
  FinancialCashflowSummary,
  PlannerEmailType,
} from "../types/planner";

export interface AiCoachReviewOutput {
  provider_used: string;
  ai_review_summary: string;
  ai_income_advice: string;
  ai_work_advice: string;
  ai_one_goal: string;
}

export function generateGroundedCoachReview(params: {
  entry: DailyPlannerEntryRecord;
  cashflow: FinancialCashflowSummary;
  transactions: DailyPlannerTransactionRecord[];
  tasks: DailyPlannerTaskRecord[];
  pendingCarryForward: DailyPlannerTaskRecord[];
}): AiCoachReviewOutput {
  const { entry, cashflow, tasks, pendingCarryForward } = params;
  const clearedCount = tasks.filter((t) => t.status === "CLEARED").length;
  const pendingCount = tasks.filter((t) => t.status === "PENDING").length;
  const topPending = pendingCarryForward[0] || tasks.find((t) => t.status === "PENDING") || null;

  const summary =
    `Date ${entry.entry_date}: Handled ${entry.calls_received} calls, ${entry.messages_received} inquiries, ` +
    `${entry.meetings_count} meetings, ${entry.coding_hours}h deep work, and ${entry.family_time_hours}h family time ` +
    `(Energy ${entry.energy_mood_score}/10). Tasks: ${clearedCount} cleared, ${pendingCount} pending today (${pendingCarryForward.length} total open). ` +
    `Cashflow: Income ₹${cashflow.daily_income.toLocaleString("en-IN")}, Expense ₹${cashflow.daily_expense.toLocaleString("en-IN")}, ` +
    `Net Daily Savings ₹${cashflow.daily_net_savings.toLocaleString("en-IN")} (Monthly Net ₹${cashflow.monthly_net_savings.toLocaleString("en-IN")}).`;

  let incomeAdvice = "";
  if (cashflow.daily_income === 0 && (entry.calls_received > 0 || entry.messages_received > 0)) {
    incomeAdvice = `You handled ${entry.calls_received} calls and ${entry.messages_received} inquiries today with ₹0 collected yet. Convert open inquiries into milestone proforma invoices within 24 hours and follow up on the highest-budget prospect first thing at 9:30 AM.`;
  } else if (cashflow.daily_net_savings < 0) {
    incomeAdvice = `Today's expenses (₹${cashflow.daily_expense.toLocaleString("en-IN")}) exceeded income. Audit non-essential spend and pitch recurring AMC / hosting retainers to at least 2 existing clients to stabilize monthly cashflow.`;
  } else {
    incomeAdvice = `Strong positive daily savings (₹${cashflow.daily_net_savings.toLocaleString("en-IN")}). Reinvest momentum into high-ticket Agentic AI & Custom ERP retainers and ask 1 satisfied client for a referral or case-study testimonial tomorrow.`;
  }

  let workAdvice = "";
  if (pendingCarryForward.length >= 3) {
    workAdvice = `You have ${pendingCarryForward.length} pending tasks carrying over. Block a strict 90-minute no-call morning sprint (08:30–10:00 IST) before checking WhatsApp, and clear your top 2 tasks before lunch.`;
  } else if (entry.family_time_hours < 1) {
    workAdvice = `Coding/work volume was ${entry.coding_hours}h while family time was ${entry.family_time_hours}h. Set a hard evening shutdown boundary after 8:30 PM to protect energy (currently ${entry.energy_mood_score}/10) and family balance.`;
  } else {
    workAdvice = `Balanced execution (${entry.coding_hours}h deep work, ${entry.family_time_hours}h family time). Keep high-priority coding and client calls batched into separate blocks to avoid context switching.`;
  }

  const oneGoal = topPending
    ? `Clear "${topPending.title}" (${topPending.priority} priority) before 12:00 PM IST and convert at least 1 active inquiry into a concrete proposal/payment step.`
    : `Send 2 high-value project proposals or follow-ups before noon to grow monthly net savings beyond ₹${Math.max(50000, Math.round(cashflow.monthly_net_savings + 25000)).toLocaleString("en-IN")}.`;

  return {
    provider_used: "grounded_coach_engine",
    ai_review_summary: summary,
    ai_income_advice: incomeAdvice,
    ai_work_advice: workAdvice,
    ai_one_goal: oneGoal,
  };
}

export function getTodayIstDateString(baseDate: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(baseDate);
}

export function getTomorrowIstDateString(fromDateStr: string): string {
  const [y, m, d] = fromDateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}

export function computeNetCashflowSummary(params: {
  dailyTransactions: Array<{ type: "INCOME" | "EXPENSE"; amount: number }>;
  monthlyIncome: number;
  monthlyExpense: number;
}): FinancialCashflowSummary {
  let dailyIncome = 0;
  let dailyExpense = 0;
  for (const tx of params.dailyTransactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "INCOME") dailyIncome += amt;
    else dailyExpense += amt;
  }
  return {
    daily_income: Number(dailyIncome.toFixed(2)),
    daily_expense: Number(dailyExpense.toFixed(2)),
    daily_net_savings: Number((dailyIncome - dailyExpense).toFixed(2)),
    monthly_income: Number(params.monthlyIncome.toFixed(2)),
    monthly_expense: Number(params.monthlyExpense.toFixed(2)),
    monthly_net_savings: Number((params.monthlyIncome - params.monthlyExpense).toFixed(2)),
  };
}

export function buildEmailDedupKey(
  emailType: PlannerEmailType,
  referenceDate: string,
  taskId?: number | null
): string {
  if (emailType === "TASK_CLEARED") {
    return `TASK_CLEARED:${taskId || 0}:${Date.now()}`;
  }
  return `${emailType}:${referenceDate}`;
}
