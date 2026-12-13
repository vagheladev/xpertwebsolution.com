import { executeDb } from "./db";
import { generateGroundedCoachReview, type AiCoachReviewOutput } from "./planner-utils";
export { generateGroundedCoachReview, type AiCoachReviewOutput };
import type {
  DailyPlannerEntryRecord,
  DailyPlannerTaskRecord,
  DailyPlannerTransactionRecord,
  FinancialCashflowSummary,
} from "../types/planner";

// =========================================================================
// FOUNDER AI GROWTH COACH ENGINE (OpenAI / Gemini + Grounded Fallback)
// Analyzes actual daily numbers (calls, messages, coding, family, cashflow,
// cleared vs pending tasks) to generate actionable growth & focus guidance.
// =========================================================================

export async function generateAndSaveAiCoachReview(params: {
  entry: DailyPlannerEntryRecord;
  cashflow: FinancialCashflowSummary;
  transactions: DailyPlannerTransactionRecord[];
  tasks: DailyPlannerTaskRecord[];
  pendingCarryForward: DailyPlannerTaskRecord[];
  preferredProvider?: string;
}): Promise<AiCoachReviewOutput> {
  const grounded = generateGroundedCoachReview(params);
  let finalResult = grounded;

  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const useOpenAi = (params.preferredProvider === "openai" || params.preferredProvider === "auto") && Boolean(openaiKey);
  const useGemini = !useOpenAi && (params.preferredProvider === "gemini" || params.preferredProvider === "auto") && Boolean(geminiKey);

  const promptPayload = JSON.stringify({
    date: params.entry.entry_date,
    calls_received: params.entry.calls_received,
    calls_notes: params.entry.calls_notes,
    messages_received: params.entry.messages_received,
    messages_notes: params.entry.messages_notes,
    coding_hours: params.entry.coding_hours,
    family_time_hours: params.entry.family_time_hours,
    energy_mood_score: params.entry.energy_mood_score,
    cashflow: params.cashflow,
    tasks_cleared: params.tasks.filter((t) => t.status === "CLEARED").map((t) => t.title),
    tasks_pending: params.pendingCarryForward.map((t) => ({ title: t.title, priority: t.priority, date: t.task_date })),
  });

  if (useOpenAi && openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are an executive business & life coach for Devsinh Vaghela, founder of Xpert Web Solution. Return strict JSON with keys: ai_review_summary, ai_income_advice, ai_work_advice, ai_one_goal. Ground every sentence in the exact numbers provided. Currency is INR (₹).",
            },
            { role: "user", content: promptPayload },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const parsed = JSON.parse(json.choices?.[0]?.message?.content || "{}");
        if (parsed.ai_review_summary && parsed.ai_income_advice && parsed.ai_work_advice && parsed.ai_one_goal) {
          finalResult = {
            provider_used: "openai_gpt4o_mini",
            ai_review_summary: String(parsed.ai_review_summary),
            ai_income_advice: String(parsed.ai_income_advice),
            ai_work_advice: String(parsed.ai_work_advice),
            ai_one_goal: String(parsed.ai_one_goal),
          };
        }
      }
    } catch {
      // Fallback safely to grounded review
    }
  } else if (useGemini && geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Return ONLY valid JSON with keys ai_review_summary, ai_income_advice, ai_work_advice, ai_one_goal for Xpert Web Solution founder Devsinh Vaghela based strictly on this data (INR ₹): ${promptPayload}`,
                  },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(rawText);
        if (parsed.ai_review_summary && parsed.ai_income_advice && parsed.ai_work_advice && parsed.ai_one_goal) {
          finalResult = {
            provider_used: "gemini_2_0_flash",
            ai_review_summary: String(parsed.ai_review_summary),
            ai_income_advice: String(parsed.ai_income_advice),
            ai_work_advice: String(parsed.ai_work_advice),
            ai_one_goal: String(parsed.ai_one_goal),
          };
        }
      }
    } catch {
      // Fallback safely to grounded review
    }
  }

  await executeDb(
    `UPDATE daily_planner_entries
     SET ai_review_summary = ?, ai_income_advice = ?, ai_work_advice = ?, ai_one_goal = ?
     WHERE id = ?`,
    [
      finalResult.ai_review_summary,
      finalResult.ai_income_advice,
      finalResult.ai_work_advice,
      finalResult.ai_one_goal.slice(0, 500),
      params.entry.id,
    ]
  );

  return finalResult;
}
