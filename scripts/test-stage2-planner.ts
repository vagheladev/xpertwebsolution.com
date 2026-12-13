import test from "node:test";
import assert from "node:assert/strict";
import { createAdminSessionToken, verifyAdminSessionToken } from "../src/lib/planner-auth";
import { PlannerSettingsSchema, PlannerTaskCreateSchema, PlannerTransactionSchema } from "../src/types/planner";
import { computeNetCashflowSummary, buildEmailDedupKey, getTomorrowIstDateString } from "../src/lib/planner-utils";

test("1. Admin session token signs, verifies, and rejects tampered tokens", () => {
  const token = createAdminSessionToken({
    userId: 1,
    email: "dev@xpertwebsolution.com",
    name: "Devsinh Vaghela",
  });

  const verified = verifyAdminSessionToken(token);
  assert.ok(verified);
  assert.equal(verified?.role, "admin");
  assert.equal(verified?.email, "dev@xpertwebsolution.com");

  const tampered = token.slice(0, -4) + "AAAA";
  assert.equal(verifyAdminSessionToken(tampered), null);
});

test("2. PlannerSettingsSchema validates 08:00 / 21:00 IST config and rejects invalid times", () => {
  const ok = PlannerSettingsSchema.safeParse({
    recipient_email: "dev@xpertwebsolution.com",
    morning_email_time: "08:00",
    evening_email_time: "21:00",
    timezone: "Asia/Kolkata",
    enable_task_clear_emails: true,
    ai_provider: "auto",
  });
  assert.equal(ok.success, true);

  const bad = PlannerSettingsSchema.safeParse({
    recipient_email: "not-an-email",
    morning_email_time: "25:99",
    evening_email_time: "21:00",
  });
  assert.equal(bad.success, false);
});

test("3. Financial cashflow summary accurately computes daily & monthly net savings", () => {
  const summary = computeNetCashflowSummary({
    dailyTransactions: [
      { type: "INCOME", amount: 45000 },
      { type: "INCOME", amount: 15000 },
      { type: "EXPENSE", amount: 8500 },
    ],
    monthlyIncome: 280000,
    monthlyExpense: 62000,
  });

  assert.equal(summary.daily_income, 60000);
  assert.equal(summary.daily_expense, 8500);
  assert.equal(summary.daily_net_savings, 51500);
  assert.equal(summary.monthly_net_savings, 218000);
});

test("4. Daily dedup keys & date rollover behave deterministically", () => {
  assert.equal(buildEmailDedupKey("MORNING_PLAN", "2026-11-28"), "MORNING_PLAN:2026-11-28");
  assert.equal(buildEmailDedupKey("EVENING_REVIEW", "2026-11-28"), "EVENING_REVIEW:2026-11-28");
  assert.equal(getTomorrowIstDateString("2026-11-30"), "2026-12-01");

  const txOk = PlannerTransactionSchema.safeParse({
    entry_date: "2026-11-28",
    type: "INCOME",
    title: "Client Milestone",
    category: "Software Development",
    amount: 50000,
  });
  assert.equal(txOk.success, true);

  const taskOk = PlannerTaskCreateSchema.safeParse({
    task_date: "2026-11-28",
    title: "Close enterprise proposal",
    priority: "High",
    target_time: "14:00",
  });
  assert.equal(taskOk.success, true);
});
