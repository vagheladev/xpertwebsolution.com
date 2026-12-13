import test from "node:test";
import assert from "node:assert/strict";
import { generateGroundedCoachReview, computeNetCashflowSummary } from "../src/lib/planner-utils";

test("1. Grounded AI Coach generates data-backed summary, income advice, work advice & #1 goal", () => {
  const entry = {
    id: 1,
    entry_date: "2026-11-28",
    calls_received: 6,
    calls_notes: "2 ERP leads",
    messages_received: 12,
    messages_notes: "WhatsApp inquiries",
    meetings_count: 2,
    coding_hours: 5.5,
    family_time_hours: 2,
    family_notes: "Dinner together",
    health_rest_notes: "7h sleep",
    energy_mood_score: 8,
    daily_summary_notes: "Solid progress",
    ai_review_summary: null,
    ai_income_advice: null,
    ai_work_advice: null,
    ai_one_goal: null,
  };

  const cashflow = computeNetCashflowSummary({
    dailyTransactions: [
      { type: "INCOME", amount: 35000 },
      { type: "EXPENSE", amount: 4500 },
    ],
    monthlyIncome: 190000,
    monthlyExpense: 42000,
  });

  const tasks = [
    {
      id: 10,
      task_date: "2026-11-28",
      title: "Send Custom ERP Proposal",
      description: null,
      priority: "High" as const,
      target_time: "11:00",
      status: "PENDING" as const,
      cleared_at: null,
      finish_strategy_note: null,
      ai_execution_tips: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 11,
      task_date: "2026-11-28",
      title: "Deploy SEO Update",
      description: null,
      priority: "Medium" as const,
      target_time: "15:00",
      status: "CLEARED" as const,
      cleared_at: new Date().toISOString(),
      finish_strategy_note: null,
      ai_execution_tips: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  const review = generateGroundedCoachReview({
    entry,
    cashflow,
    transactions: [],
    tasks,
    pendingCarryForward: [tasks[0]],
  });

  assert.ok(review.ai_review_summary.includes("6 calls"));
  assert.ok(review.ai_review_summary.includes("35,000"));
  assert.ok(review.ai_one_goal.includes("Send Custom ERP Proposal"));
  assert.ok(review.ai_income_advice.length > 20);
  assert.ok(review.ai_work_advice.length > 20);
});
