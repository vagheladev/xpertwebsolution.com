import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  getTodayIstDateString,
  getTomorrowIstDateString,
  computeNetCashflowSummary,
  buildEmailDedupKey,
} from "@/lib/planner-utils";
export {
  getTodayIstDateString,
  getTomorrowIstDateString,
  computeNetCashflowSummary,
  buildEmailDedupKey,
};
import type {
  DailyPlannerEntryRecord,
  DailyPlannerTaskRecord,
  DailyPlannerTransactionRecord,
  FinancialCashflowSummary,
  PlannerEmailLogRecord,
  PlannerEmailStatus,
  PlannerEmailType,
  PlannerSettingsRecord,
} from "@/types/planner";

// =========================================================================
// DAILY ROUTINE PLANNER & AI GROWTH COACH — MYSQL REPOSITORY
// =========================================================================

let tablesVerified = false;

/**
 * Ensures planner tables exist even if the standalone migration script hasn't been run yet.
 */
export async function ensurePlannerTables(): Promise<void> {
  if (tablesVerified) return;

  await executeDb(`
    CREATE TABLE IF NOT EXISTS \`daily_planner_entries\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`entry_date\` DATE NOT NULL UNIQUE,
      \`calls_received\` INT NOT NULL DEFAULT 0,
      \`calls_notes\` TEXT DEFAULT NULL,
      \`messages_received\` INT NOT NULL DEFAULT 0,
      \`messages_notes\` TEXT DEFAULT NULL,
      \`meetings_count\` INT NOT NULL DEFAULT 0,
      \`coding_hours\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
      \`family_time_hours\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
      \`family_notes\` TEXT DEFAULT NULL,
      \`health_rest_notes\` TEXT DEFAULT NULL,
      \`energy_mood_score\` TINYINT NOT NULL DEFAULT 7,
      \`daily_summary_notes\` TEXT DEFAULT NULL,
      \`ai_review_summary\` TEXT DEFAULT NULL,
      \`ai_income_advice\` TEXT DEFAULT NULL,
      \`ai_work_advice\` TEXT DEFAULT NULL,
      \`ai_one_goal\` VARCHAR(500) DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS \`daily_planner_transactions\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`entry_id\` INT NOT NULL,
      \`type\` ENUM('INCOME', 'EXPENSE') NOT NULL,
      \`title\` VARCHAR(255) NOT NULL,
      \`category\` VARCHAR(100) NOT NULL,
      \`amount\` DECIMAL(12,2) NOT NULL,
      \`notes\` TEXT DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_planner_tx_entry\` (\`entry_id\`),
      INDEX \`idx_planner_tx_type\` (\`type\`),
      FOREIGN KEY (\`entry_id\`) REFERENCES \`daily_planner_entries\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS \`daily_planner_tasks\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`task_date\` DATE NOT NULL,
      \`title\` VARCHAR(255) NOT NULL,
      \`description\` TEXT DEFAULT NULL,
      \`priority\` ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'Medium',
      \`target_time\` VARCHAR(20) DEFAULT NULL,
      \`status\` ENUM('PENDING', 'CLEARED', 'CARRIED_OVER') NOT NULL DEFAULT 'PENDING',
      \`cleared_at\` DATETIME DEFAULT NULL,
      \`finish_strategy_note\` TEXT DEFAULT NULL,
      \`ai_execution_tips\` TEXT DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_planner_task_date_status\` (\`task_date\`, \`status\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS \`planner_settings\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`recipient_email\` VARCHAR(255) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
      \`morning_email_time\` VARCHAR(10) NOT NULL DEFAULT '08:00',
      \`evening_email_time\` VARCHAR(10) NOT NULL DEFAULT '21:00',
      \`timezone\` VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
      \`enable_task_clear_emails\` TINYINT(1) NOT NULL DEFAULT 1,
      \`ai_provider\` VARCHAR(30) NOT NULL DEFAULT 'auto',
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await executeDb(`
    INSERT INTO \`planner_settings\` (
      \`id\`, \`recipient_email\`, \`morning_email_time\`, \`evening_email_time\`, \`timezone\`, \`enable_task_clear_emails\`, \`ai_provider\`
    ) VALUES (1, 'dev@xpertwebsolution.com', '08:00', '21:00', 'Asia/Kolkata', 1, 'auto')
    ON DUPLICATE KEY UPDATE \`id\` = \`id\`;
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS \`planner_email_logs\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`email_type\` ENUM('MORNING_PLAN', 'EVENING_REVIEW', 'TASK_CLEARED') NOT NULL,
      \`dedup_key\` VARCHAR(120) NOT NULL UNIQUE,
      \`reference_date\` DATE NOT NULL,
      \`reference_task_id\` INT DEFAULT NULL,
      \`recipient\` VARCHAR(255) NOT NULL,
      \`subject\` VARCHAR(255) NOT NULL,
      \`status\` ENUM('SENT', 'FAILED', 'SKIPPED') NOT NULL DEFAULT 'SENT',
      \`error_message\` TEXT DEFAULT NULL,
      \`sent_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_planner_email_type_date\` (\`email_type\`, \`reference_date\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  tablesVerified = true;
}

function normalizeDateStr(val: any): string {
  if (!val) return getTodayIstDateString();
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

// --- SETTINGS ---

export async function getPlannerSettings(): Promise<PlannerSettingsRecord> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(`SELECT * FROM planner_settings WHERE id = 1 LIMIT 1`);
  if (!rows.length) {
    return {
      id: 1,
      recipient_email: "dev@xpertwebsolution.com",
      morning_email_time: "08:00",
      evening_email_time: "21:00",
      timezone: "Asia/Kolkata",
      enable_task_clear_emails: true,
      ai_provider: "auto",
    };
  }
  const r = rows[0];
  return {
    id: r.id,
    recipient_email: r.recipient_email,
    morning_email_time: r.morning_email_time,
    evening_email_time: r.evening_email_time,
    timezone: r.timezone || "Asia/Kolkata",
    enable_task_clear_emails: Boolean(r.enable_task_clear_emails),
    ai_provider: r.ai_provider || "auto",
    updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

export async function updatePlannerSettings(
  input: Omit<PlannerSettingsRecord, "id" | "updated_at">,
  actorName = "Admin"
): Promise<PlannerSettingsRecord> {
  await ensurePlannerTables();
  await executeDb(
    `INSERT INTO planner_settings (
      id, recipient_email, morning_email_time, evening_email_time, timezone, enable_task_clear_emails, ai_provider
    ) VALUES (1, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      recipient_email = VALUES(recipient_email),
      morning_email_time = VALUES(morning_email_time),
      evening_email_time = VALUES(evening_email_time),
      timezone = VALUES(timezone),
      enable_task_clear_emails = VALUES(enable_task_clear_emails),
      ai_provider = VALUES(ai_provider)`,
    [
      input.recipient_email.trim(),
      input.morning_email_time,
      input.evening_email_time,
      input.timezone,
      input.enable_task_clear_emails ? 1 : 0,
      input.ai_provider || "auto",
    ]
  );

  await logAudit({
    userName: actorName,
    action: "UPDATE_PLANNER_SETTINGS",
    module: "DAILY_PLANNER",
    recordId: "1",
    details: `Updated planner email settings (${input.recipient_email}, ${input.morning_email_time}/${input.evening_email_time} ${input.timezone})`,
  });

  return getPlannerSettings();
}

// --- ENTRIES & TRANSACTIONS ---

export async function getOrCreatePlannerEntry(entryDate: string): Promise<DailyPlannerEntryRecord> {
  await ensurePlannerTables();
  await executeDb(`INSERT IGNORE INTO daily_planner_entries (entry_date) VALUES (?)`, [entryDate]);
  const rows = await queryDb<any>(`SELECT * FROM daily_planner_entries WHERE entry_date = ? LIMIT 1`, [entryDate]);
  const r = rows[0];
  return {
    id: r.id,
    entry_date: normalizeDateStr(r.entry_date),
    calls_received: Number(r.calls_received || 0),
    calls_notes: r.calls_notes,
    messages_received: Number(r.messages_received || 0),
    messages_notes: r.messages_notes,
    meetings_count: Number(r.meetings_count || 0),
    coding_hours: Number(r.coding_hours || 0),
    family_time_hours: Number(r.family_time_hours || 0),
    family_notes: r.family_notes,
    health_rest_notes: r.health_rest_notes,
    energy_mood_score: Number(r.energy_mood_score || 7),
    daily_summary_notes: r.daily_summary_notes,
    ai_review_summary: r.ai_review_summary,
    ai_income_advice: r.ai_income_advice,
    ai_work_advice: r.ai_work_advice,
    ai_one_goal: r.ai_one_goal,
    created_at: r.created_at ? new Date(r.created_at).toISOString() : undefined,
    updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

export async function upsertPlannerEntry(input: {
  entry_date: string;
  calls_received: number;
  calls_notes?: string | null;
  messages_received: number;
  messages_notes?: string | null;
  meetings_count: number;
  coding_hours: number;
  family_time_hours: number;
  family_notes?: string | null;
  health_rest_notes?: string | null;
  energy_mood_score: number;
  daily_summary_notes?: string | null;
}): Promise<DailyPlannerEntryRecord> {
  await ensurePlannerTables();
  await executeDb(
    `INSERT INTO daily_planner_entries (
      entry_date, calls_received, calls_notes, messages_received, messages_notes,
      meetings_count, coding_hours, family_time_hours, family_notes,
      health_rest_notes, energy_mood_score, daily_summary_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      calls_received = VALUES(calls_received),
      calls_notes = VALUES(calls_notes),
      messages_received = VALUES(messages_received),
      messages_notes = VALUES(messages_notes),
      meetings_count = VALUES(meetings_count),
      coding_hours = VALUES(coding_hours),
      family_time_hours = VALUES(family_time_hours),
      family_notes = VALUES(family_notes),
      health_rest_notes = VALUES(health_rest_notes),
      energy_mood_score = VALUES(energy_mood_score),
      daily_summary_notes = VALUES(daily_summary_notes)`,
    [
      input.entry_date,
      input.calls_received,
      input.calls_notes || null,
      input.messages_received,
      input.messages_notes || null,
      input.meetings_count,
      input.coding_hours,
      input.family_time_hours,
      input.family_notes || null,
      input.health_rest_notes || null,
      input.energy_mood_score,
      input.daily_summary_notes || null,
    ]
  );
  return getOrCreatePlannerEntry(input.entry_date);
}

export async function getTransactionsForEntry(entryId: number): Promise<DailyPlannerTransactionRecord[]> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(
    `SELECT * FROM daily_planner_transactions WHERE entry_id = ? ORDER BY created_at DESC`,
    [entryId]
  );
  return rows.map((r) => ({
    id: r.id,
    entry_id: r.entry_id,
    type: r.type,
    title: r.title,
    category: r.category,
    amount: Number(r.amount),
    notes: r.notes,
    created_at: new Date(r.created_at).toISOString(),
  }));
}

export async function addPlannerTransaction(input: {
  entry_date: string;
  type: "INCOME" | "EXPENSE";
  title: string;
  category: string;
  amount: number;
  notes?: string | null;
}): Promise<number> {
  const entry = await getOrCreatePlannerEntry(input.entry_date);
  const res: any = await executeDb(
    `INSERT INTO daily_planner_transactions (entry_id, type, title, category, amount, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [entry.id, input.type, input.title.trim(), input.category.trim(), input.amount, input.notes || null]
  );
  return res?.insertId || 0;
}

export async function deletePlannerTransaction(id: number): Promise<void> {
  await ensurePlannerTables();
  await executeDb(`DELETE FROM daily_planner_transactions WHERE id = ?`, [id]);
}

export async function getFinancialCashflowSummary(entryDate: string, entryId: number): Promise<FinancialCashflowSummary> {
  const dailyTxs = await getTransactionsForEntry(entryId);
  const monthPrefix = entryDate.slice(0, 7); // YYYY-MM
  const monthlyRows = await queryDb<any>(
    `SELECT t.type, COALESCE(SUM(t.amount), 0) as total
     FROM daily_planner_transactions t
     JOIN daily_planner_entries e ON t.entry_id = e.id
     WHERE DATE_FORMAT(e.entry_date, '%Y-%m') = ?
     GROUP BY t.type`,
    [monthPrefix]
  );

  let monthlyIncome = 0;
  let monthlyExpense = 0;
  for (const row of monthlyRows) {
    if (row.type === "INCOME") monthlyIncome = Number(row.total || 0);
    if (row.type === "EXPENSE") monthlyExpense = Number(row.total || 0);
  }

  return computeNetCashflowSummary({
    dailyTransactions: dailyTxs.map((t) => ({ type: t.type, amount: t.amount })),
    monthlyIncome,
    monthlyExpense,
  });
}

// --- TASKS ---

function mapTaskRow(r: any): DailyPlannerTaskRecord {
  return {
    id: r.id,
    task_date: normalizeDateStr(r.task_date),
    title: r.title,
    description: r.description,
    priority: r.priority,
    target_time: r.target_time,
    status: r.status,
    cleared_at: r.cleared_at ? new Date(r.cleared_at).toISOString() : null,
    finish_strategy_note: r.finish_strategy_note,
    ai_execution_tips: r.ai_execution_tips,
    created_at: new Date(r.created_at).toISOString(),
    updated_at: new Date(r.updated_at).toISOString(),
  };
}

export async function getTasksForDate(taskDate: string): Promise<DailyPlannerTaskRecord[]> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(
    `SELECT * FROM daily_planner_tasks
     WHERE task_date = ?
     ORDER BY FIELD(status, 'PENDING', 'CARRIED_OVER', 'CLEARED'), FIELD(priority, 'High', 'Medium', 'Low'), id ASC`,
    [taskDate]
  );
  return rows.map(mapTaskRow);
}

export async function getPendingCarryForwardTasks(upToDate: string): Promise<DailyPlannerTaskRecord[]> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(
    `SELECT * FROM daily_planner_tasks
     WHERE task_date <= ? AND status = 'PENDING'
     ORDER BY task_date ASC, FIELD(priority, 'High', 'Medium', 'Low'), id ASC`,
    [upToDate]
  );
  return rows.map(mapTaskRow);
}

export async function createPlannerTask(input: {
  task_date: string;
  title: string;
  description?: string | null;
  priority?: "High" | "Medium" | "Low";
  target_time?: string | null;
}): Promise<DailyPlannerTaskRecord> {
  await ensurePlannerTables();
  const res: any = await executeDb(
    `INSERT INTO daily_planner_tasks (task_date, title, description, priority, target_time, status)
     VALUES (?, ?, ?, ?, ?, 'PENDING')`,
    [
      input.task_date,
      input.title.trim(),
      input.description || null,
      input.priority || "Medium",
      input.target_time || null,
    ]
  );
  const rows = await queryDb<any>(`SELECT * FROM daily_planner_tasks WHERE id = ? LIMIT 1`, [res?.insertId]);
  return mapTaskRow(rows[0]);
}

export async function clearPlannerTask(taskId: number): Promise<{
  clearedTask: DailyPlannerTaskRecord | null;
  nextPendingTask: DailyPlannerTaskRecord | null;
  remainingPendingCount: number;
}> {
  await ensurePlannerTables();
  await executeDb(
    `UPDATE daily_planner_tasks SET status = 'CLEARED', cleared_at = NOW() WHERE id = ?`,
    [taskId]
  );

  const clearedRows = await queryDb<any>(`SELECT * FROM daily_planner_tasks WHERE id = ? LIMIT 1`, [taskId]);
  if (!clearedRows.length) {
    return { clearedTask: null, nextPendingTask: null, remainingPendingCount: 0 };
  }
  const clearedTask = mapTaskRow(clearedRows[0]);

  const pendingRows = await queryDb<any>(
    `SELECT * FROM daily_planner_tasks
     WHERE status = 'PENDING' AND id != ?
     ORDER BY task_date ASC, FIELD(priority, 'High', 'Medium', 'Low'), id ASC`,
    [taskId]
  );

  const nextPendingTask = pendingRows.length > 0 ? mapTaskRow(pendingRows[0]) : null;
  return {
    clearedTask,
    nextPendingTask,
    remainingPendingCount: pendingRows.length,
  };
}

export async function carryForwardTaskToDate(params: {
  taskId: number;
  targetDate?: string;
  finishStrategyNote?: string | null;
  aiExecutionTips?: string | null;
}): Promise<DailyPlannerTaskRecord | null> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(`SELECT * FROM daily_planner_tasks WHERE id = ? LIMIT 1`, [params.taskId]);
  if (!rows.length) return null;
  const orig = mapTaskRow(rows[0]);
  const nextDate = params.targetDate || getTomorrowIstDateString(getTodayIstDateString());

  await executeDb(
    `UPDATE daily_planner_tasks
     SET status = 'CARRIED_OVER',
         finish_strategy_note = COALESCE(?, finish_strategy_note),
         ai_execution_tips = COALESCE(?, ai_execution_tips)
     WHERE id = ?`,
    [params.finishStrategyNote || null, params.aiExecutionTips || null, params.taskId]
  );

  const res: any = await executeDb(
    `INSERT INTO daily_planner_tasks (
      task_date, title, description, priority, target_time, status, finish_strategy_note, ai_execution_tips
    ) VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
    [
      nextDate,
      orig.title,
      orig.description,
      orig.priority,
      orig.target_time,
      params.finishStrategyNote || orig.finish_strategy_note || null,
      params.aiExecutionTips || orig.ai_execution_tips || null,
    ]
  );

  const inserted = await queryDb<any>(`SELECT * FROM daily_planner_tasks WHERE id = ? LIMIT 1`, [res?.insertId]);
  return inserted.length ? mapTaskRow(inserted[0]) : null;
}

export async function updateTaskFinishStrategy(params: {
  taskId: number;
  finishStrategyNote: string;
  aiExecutionTips?: string | null;
}): Promise<void> {
  await ensurePlannerTables();
  await executeDb(
    `UPDATE daily_planner_tasks
     SET finish_strategy_note = ?, ai_execution_tips = COALESCE(?, ai_execution_tips)
     WHERE id = ?`,
    [params.finishStrategyNote, params.aiExecutionTips || null, params.taskId]
  );
}

export async function deletePlannerTask(taskId: number): Promise<void> {
  await ensurePlannerTables();
  await executeDb(`DELETE FROM daily_planner_tasks WHERE id = ?`, [taskId]);
}

// --- EMAIL LOGS & DEDUPLICATION ---

export async function hasDailyEmailBeenSent(
  emailType: "MORNING_PLAN" | "EVENING_REVIEW",
  referenceDate: string
): Promise<boolean> {
  await ensurePlannerTables();
  const dedupKey = buildEmailDedupKey(emailType, referenceDate);
  const rows = await queryDb<any>(
    `SELECT id FROM planner_email_logs WHERE dedup_key = ? AND status = 'SENT' LIMIT 1`,
    [dedupKey]
  );
  return rows.length > 0;
}

export async function recordPlannerEmailLog(params: {
  email_type: PlannerEmailType;
  dedup_key: string;
  reference_date: string;
  reference_task_id?: number | null;
  recipient: string;
  subject: string;
  status: PlannerEmailStatus;
  error_message?: string | null;
}): Promise<void> {
  await ensurePlannerTables();
  await executeDb(
    `INSERT INTO planner_email_logs (
      email_type, dedup_key, reference_date, reference_task_id, recipient, subject, status, error_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      status = VALUES(status),
      error_message = VALUES(error_message),
      sent_at = CURRENT_TIMESTAMP`,
    [
      params.email_type,
      params.dedup_key,
      params.reference_date,
      params.reference_task_id || null,
      params.recipient,
      params.subject,
      params.status,
      params.error_message || null,
    ]
  );
}

export async function getRecentEmailLogs(limit = 20): Promise<PlannerEmailLogRecord[]> {
  await ensurePlannerTables();
  const rows = await queryDb<any>(
    `SELECT * FROM planner_email_logs ORDER BY sent_at DESC LIMIT ${Math.min(limit, 100)}`
  );
  return rows.map((r) => ({
    id: r.id,
    email_type: r.email_type,
    dedup_key: r.dedup_key,
    reference_date: normalizeDateStr(r.reference_date),
    reference_task_id: r.reference_task_id,
    recipient: r.recipient,
    subject: r.subject,
    status: r.status,
    error_message: r.error_message,
    sent_at: new Date(r.sent_at).toISOString(),
  }));
}
