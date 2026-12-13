import { sendMailWithFailover } from "@/lib/mailer";
import {
  buildEmailDedupKey,
  recordPlannerEmailLog,
  getTodayIstDateString,
  hasDailyEmailBeenSent,
} from "@/lib/planner-db";
import type {
  DailyPlannerEntryRecord,
  DailyPlannerTaskRecord,
  FinancialCashflowSummary,
} from "@/types/planner";
import type { AiCoachReviewOutput } from "@/lib/planner-ai";

// =========================================================================
// DAILY PLANNER SMTP EMAIL ENGINE
// Dispatches motivational task-clear emails via existing Server<->Gmail failover
// and logs every send into planner_email_logs.
// =========================================================================

export function buildExecutionTipsForTask(task: {
  title: string;
  priority: string;
  description?: string | null;
}): string {
  const lower = `${task.title} ${task.description || ""}`.toLowerCase();
  if (/call|client|follow|lead|proposal|quote|invoice|payment/.test(lower)) {
    return "1. Open the client thread/CRM record now (2 min). 2. Send a crisp 3-line message or place a 5-min call before coding. 3. Lock a concrete date/amount decision.";
  }
  if (/bug|fix|deploy|server|api|code|feature|db|build/.test(lower)) {
    return "1. Write down the exact expected input/output in 60 seconds. 2. Silence notifications for a 25-min deep-work sprint. 3. Test the single critical path and ship.";
  }
  return "1. Break the task into the smallest 15-minute deliverable. 2. Finish the hardest 20% first without context switching. 3. Click Clear immediately on completion.";
}

export async function sendTaskClearedMotivationalEmail(params: {
  recipientEmail: string;
  clearedTask: DailyPlannerTaskRecord;
  nextPendingTask: DailyPlannerTaskRecord | null;
  remainingPendingCount: number;
}): Promise<{ sent: boolean; provider?: string; error?: string }> {
  const { recipientEmail, clearedTask, nextPendingTask, remainingPendingCount } = params;
  const todayIst = getTodayIstDateString();
  const dedupKey = buildEmailDedupKey("TASK_CLEARED", todayIst, clearedTask.id);
  const subject = nextPendingTask
    ? `Task Cleared: "${clearedTask.title}" — Next Up: ${nextPendingTask.title}`
    : `All Clear! You crushed "${clearedTask.title}"!`;

  const speech = nextPendingTask
    ? `Momentum is earned one decisive execution at a time. You just closed "${clearedTask.title}"—don't break the streak! Channel that exact focus right now into your next high-leverage target: "${nextPendingTask.title}".`
    : `Outstanding discipline, Devsinh! You just cleared "${clearedTask.title}" and wiped out every pending task on your list. Take a proud breath, protect your family time, and plan tomorrow's #1 growth move.`;

  const nextTaskBlock = nextPendingTask
    ? `
      <div style="margin: 20px 0; padding: 18px; border-radius: 12px; background: #0f172a; border: 1px solid #334155; color: #f8fafc;">
        <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #38bdf8; margin-bottom: 6px;">
          NEXT TARGET TO CLEAR RIGHT NOW (${nextPendingTask.priority.toUpperCase()} PRIORITY)
        </div>
        <div style="font-size: 17px; font-weight: 800; color: #ffffff; margin-bottom: 6px;">
          ${nextPendingTask.title}
        </div>
        ${
          nextPendingTask.target_time
            ? `<div style="font-size: 12px; color: #94a3b8;">Target Time: <strong>${nextPendingTask.target_time}</strong> &bull; Remaining Pending: <strong>${remainingPendingCount}</strong></div>`
            : `<div style="font-size: 12px; color: #94a3b8;">Remaining Pending Tasks: <strong>${remainingPendingCount}</strong></div>`
        }
      </div>
    `
    : `
      <div style="margin: 20px 0; padding: 18px; border-radius: 12px; background: #064e3b; border: 1px solid #10b981; color: #ecfdf5;">
        <div style="font-size: 14px; font-weight: 800;">ZERO PENDING TASKS REMAINING</div>
        <div style="font-size: 12px; margin-top: 4px;">Every scheduled task on this list is CLEARED.</div>
      </div>
    `;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f1f5f9; padding: 24px; color: #0f172a;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.06);">
    <div style="background: linear-gradient(135deg, #059669 0%, #0284c7 100%); padding: 24px 28px; color: #ffffff;">
      <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.9;">
        XPERT WEB SOLUTION &bull; FOUNDER EXECUTION ENGINE
      </div>
      <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 800;">Task Cleared: ${clearedTask.title}</h1>
    </div>
    <div style="padding: 24px 28px; line-height: 1.6;">
      <p style="margin-top: 0; font-size: 15px; color: #1e293b; font-weight: 600;">
        ${speech}
      </p>
      ${nextTaskBlock}
      <div style="margin-top: 20px; text-align: center;">
        <a href="https://www.xpertwebsolution.com/daily-planner" style="display: inline-block; padding: 12px 24px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 13px;">
          Open Daily Planner &rarr;
        </a>
      </div>
    </div>
  </div>
</body>
</html>`;

  let mailSent = false;
  let mailProvider: "server" | "gmail" = "server";
  let mailError: string | null = null;

  try {
    const mailRes = await sendMailWithFailover({
      fromName: "XWS Founder AI Coach",
      to: recipientEmail,
      subject,
      html,
      text: `${speech}\n\nNext Pending Task: ${nextPendingTask ? nextPendingTask.title : "None — All Clear!"}`,
    });
    mailSent = mailRes.success;
    mailProvider = mailRes.provider;
    mailError = mailRes.primaryError || null;
  } catch (err: any) {
    mailSent = false;
    mailError = err?.message || "SMTP delivery failed";
  }

  await recordPlannerEmailLog({
    email_type: "TASK_CLEARED",
    dedup_key: dedupKey,
    reference_date: todayIst,
    reference_task_id: clearedTask.id,
    recipient: recipientEmail,
    subject,
    status: mailSent ? "SENT" : "FAILED",
    error_message: mailError,
  }).catch(() => {});

  return {
    sent: mailSent,
    provider: mailProvider,
    error: mailError || undefined,
  };
}

/**
 * 9:00 PM IST — End-of-Day AI Audit & Growth Email (with duplicate-send protection)
 */
export async function sendEveningAiReviewEmail(params: {
  recipientEmail: string;
  date: string;
  entry: DailyPlannerEntryRecord;
  cashflow: FinancialCashflowSummary;
  tasks: DailyPlannerTaskRecord[];
  pendingCarryForward: DailyPlannerTaskRecord[];
  coachReview: AiCoachReviewOutput;
  force?: boolean;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!params.force && (await hasDailyEmailBeenSent("EVENING_REVIEW", params.date))) {
    return { sent: false, skipped: true };
  }

  const dedupKey = buildEmailDedupKey("EVENING_REVIEW", params.date);
  const subject = `[9 PM AI Audit] ${params.date} Summary & Tomorrow's #1 Goal — XWS`;
  const clearedCount = params.tasks.filter((t) => t.status === "CLEARED").length;

  const pendingListHtml =
    params.pendingCarryForward.length > 0
      ? `<ul style="margin:8px 0;padding-left:20px;color:#334155;">${params.pendingCarryForward
          .map(
            (t) =>
              `<li><strong>[${t.priority}] ${t.title}</strong> (from ${t.task_date}) — <em>How will you finish this tomorrow?</em></li>`
          )
          .join("")}</ul>`
      : `<p style="color:#059669;font-weight:700;">Zero pending tasks left! Clean slate for tomorrow.</p>`;

  const html = `
<!DOCTYPE html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f1f5f9;padding:24px;color:#0f172a;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
    <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);padding:24px 28px;color:#ffffff;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;opacity:0.85;">9:00 PM IST &bull; END-OF-DAY AI AUDIT</div>
      <h1 style="margin:6px 0 0;font-size:21px;">Daily Routine, Cashflow & Growth Review (${params.date})</h1>
    </div>
    <div style="padding:24px 28px;line-height:1.6;font-size:14px;">
      <h3 style="margin-top:0;color:#0f172a;">1. Productivity & Financial Summary</h3>
      <p>${params.coachReview.ai_review_summary}</p>
      <p style="font-size:13px;color:#475569;">Cleared Today: <strong>${clearedCount}</strong> | Calls: <strong>${params.entry.calls_received}</strong> | Inquiries: <strong>${params.entry.messages_received}</strong> | Family: <strong>${params.entry.family_time_hours}h</strong></p>

      <h3 style="color:#059669;">2. Income Growth Suggestion</h3>
      <p>${params.coachReview.ai_income_advice}</p>

      <h3 style="color:#0284c7;">3. Work Efficiency & Balance</h3>
      <p>${params.coachReview.ai_work_advice}</p>

      <div style="margin:18px 0;padding:16px;border-radius:12px;background:#eef2ff;border:1px solid #c7d2fe;">
        <div style="font-size:11px;font-weight:800;color:#4338ca;text-transform:uppercase;">4. Tomorrow's #1 Focus Goal</div>
        <div style="font-size:15px;font-weight:800;color:#1e1b4b;margin-top:4px;">${params.coachReview.ai_one_goal}</div>
      </div>

      <h3 style="color:#b45309;">5. Pending Tasks — How Will You Complete Them Tomorrow?</h3>
      ${pendingListHtml}

      <div style="margin-top:22px;text-align:center;">
        <a href="https://www.xpertwebsolution.com/daily-planner?date=${params.date}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;">Review & Plan Tomorrow &rarr;</a>
      </div>
    </div>
  </div>
</body></html>`;

  let mailSent = false;
  let mailError: string | null = null;
  try {
    const res = await sendMailWithFailover({
      fromName: "XWS Founder AI Coach",
      to: params.recipientEmail,
      subject,
      html,
      text: `${params.coachReview.ai_review_summary}\n\n#1 Goal: ${params.coachReview.ai_one_goal}`,
    });
    mailSent = res.success;
    mailError = res.primaryError || null;
  } catch (err: any) {
    mailSent = false;
    mailError = err?.message || "SMTP error";
  }

  await recordPlannerEmailLog({
    email_type: "EVENING_REVIEW",
    dedup_key: dedupKey,
    reference_date: params.date,
    recipient: params.recipientEmail,
    subject,
    status: mailSent ? "SENT" : "FAILED",
    error_message: mailError,
  }).catch(() => {});

  return { sent: mailSent, error: mailError || undefined };
}

/**
 * 8:00 AM IST — Morning Action & Execution Plan Email (with duplicate-send protection)
 */
export async function sendMorningActionPlanEmail(params: {
  recipientEmail: string;
  date: string;
  todayEntry: DailyPlannerEntryRecord;
  yesterdayGoal: string | null;
  tasks: DailyPlannerTaskRecord[];
  pendingCarryForward: DailyPlannerTaskRecord[];
  force?: boolean;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!params.force && (await hasDailyEmailBeenSent("MORNING_PLAN", params.date))) {
    return { sent: false, skipped: true };
  }

  const dedupKey = buildEmailDedupKey("MORNING_PLAN", params.date);
  const subject = `[8 AM Action Plan] ${params.date} #1 Goal & Execution Game Plan — XWS`;
  const focusGoal =
    params.todayEntry.ai_one_goal ||
    params.yesterdayGoal ||
    (params.pendingCarryForward[0]
      ? `Clear "${params.pendingCarryForward[0].title}" before noon and drive 1 client revenue milestone.`
      : "Lock 2 high-value client proposals or architecture milestones before 1:00 PM IST.");

  const actionItems = params.pendingCarryForward.length > 0 ? params.pendingCarryForward : params.tasks;
  const tasksHtml =
    actionItems.length > 0
      ? `<ul style="padding-left:20px;color:#334155;">${actionItems
          .map(
            (t) =>
              `<li style="margin-bottom:8px;"><strong>[${t.priority}] ${t.title}</strong>${
                t.target_time ? ` (@ ${t.target_time})` : ""
              }<br/><span style="font-size:12px;color:#475569;">${
                t.finish_strategy_note ? `Your Plan: ${t.finish_strategy_note} | ` : ""
              }${t.ai_execution_tips || buildExecutionTipsForTask(t)}</span></li>`
          )
          .join("")}</ul>`
      : `<p style="color:#475569;">No pending tasks logged yet—add today's top 3 priorities in the Daily Planner.</p>`;

  const html = `
<!DOCTYPE html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f1f5f9;padding:24px;color:#0f172a;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
    <div style="background:linear-gradient(135deg,#0284c7 0%,#059669 100%);padding:24px 28px;color:#ffffff;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;opacity:0.9;">8:00 AM IST &bull; MORNING EXECUTION BRIEF</div>
      <h1 style="margin:6px 0 0;font-size:21px;">Good Morning, Devsinh! Today's Game Plan (${params.date})</h1>
    </div>
    <div style="padding:24px 28px;line-height:1.6;font-size:14px;">
      <div style="margin-bottom:18px;padding:16px;border-radius:12px;background:#ecfeff;border:1px solid #a5f3fc;">
        <div style="font-size:11px;font-weight:800;color:#0e7490;text-transform:uppercase;">Today's #1 Focus Goal</div>
        <div style="font-size:16px;font-weight:800;color:#164e63;margin-top:4px;">${focusGoal}</div>
      </div>

      <h3 style="color:#0f172a;">Scheduled & Carried-Over Action Plan</h3>
      ${tasksHtml}

      <div style="margin-top:22px;text-align:center;">
        <a href="https://www.xpertwebsolution.com/daily-planner?date=${params.date}" style="display:inline-block;padding:12px 24px;background:#059669;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;">Start & Clear Tasks &rarr;</a>
      </div>
    </div>
  </div>
</body></html>`;

  let mailSent = false;
  let mailError: string | null = null;
  try {
    const res = await sendMailWithFailover({
      fromName: "XWS Morning Action Coach",
      to: params.recipientEmail,
      subject,
      html,
      text: `Today's #1 Focus Goal: ${focusGoal}\nOpen https://www.xpertwebsolution.com/daily-planner`,
    });
    mailSent = res.success;
    mailError = res.primaryError || null;
  } catch (err: any) {
    mailSent = false;
    mailError = err?.message || "SMTP error";
  }

  await recordPlannerEmailLog({
    email_type: "MORNING_PLAN",
    dedup_key: dedupKey,
    reference_date: params.date,
    recipient: params.recipientEmail,
    subject,
    status: mailSent ? "SENT" : "FAILED",
    error_message: mailError,
  }).catch(() => {});

  return { sent: mailSent, error: mailError || undefined };
}
