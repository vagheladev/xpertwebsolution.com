import { z } from "zod";

export type TransactionType = "INCOME" | "EXPENSE";
export type TaskPriority = "High" | "Medium" | "Low";
export type TaskStatus = "PENDING" | "CLEARED" | "CARRIED_OVER";
export type PlannerEmailType = "MORNING_PLAN" | "EVENING_REVIEW" | "TASK_CLEARED";
export type PlannerEmailStatus = "SENT" | "FAILED" | "SKIPPED";

export interface DailyPlannerEntryRecord {
  id: number;
  entry_date: string; // YYYY-MM-DD
  calls_received: number;
  calls_notes: string | null;
  messages_received: number;
  messages_notes: string | null;
  meetings_count: number;
  coding_hours: number;
  family_time_hours: number;
  family_notes: string | null;
  health_rest_notes: string | null;
  energy_mood_score: number;
  daily_summary_notes: string | null;
  ai_review_summary: string | null;
  ai_income_advice: string | null;
  ai_work_advice: string | null;
  ai_one_goal: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DailyPlannerTransactionRecord {
  id: number;
  entry_id: number;
  type: TransactionType;
  title: string;
  category: string;
  amount: number;
  notes: string | null;
  created_at: string;
}

export interface DailyPlannerTaskRecord {
  id: number;
  task_date: string; // YYYY-MM-DD
  title: string;
  description: string | null;
  priority: TaskPriority;
  target_time: string | null;
  status: TaskStatus;
  cleared_at: string | null;
  finish_strategy_note: string | null;
  ai_execution_tips: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlannerSettingsRecord {
  id: number;
  recipient_email: string;
  morning_email_time: string; // "HH:MM" 24h IST
  evening_email_time: string; // "HH:MM" 24h IST
  timezone: string; // "Asia/Kolkata"
  enable_task_clear_emails: boolean;
  ai_provider: string; // "auto" | "openai" | "gemini"
  updated_at?: string;
}

export interface PlannerEmailLogRecord {
  id: number;
  email_type: PlannerEmailType;
  dedup_key: string;
  reference_date: string;
  reference_task_id: number | null;
  recipient: string;
  subject: string;
  status: PlannerEmailStatus;
  error_message: string | null;
  sent_at: string;
}

export interface FinancialCashflowSummary {
  daily_income: number;
  daily_expense: number;
  daily_net_savings: number;
  monthly_income: number;
  monthly_expense: number;
  monthly_net_savings: number;
}

// --- ZOD VALIDATION SCHEMAS ---

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const PlannerEntrySchema = z.object({
  entry_date: z.string().regex(DATE_REGEX, "entry_date must be YYYY-MM-DD"),
  calls_received: z.number().int().min(0).max(500).default(0),
  calls_notes: z.string().max(4000).nullable().optional(),
  messages_received: z.number().int().min(0).max(2000).default(0),
  messages_notes: z.string().max(4000).nullable().optional(),
  meetings_count: z.number().int().min(0).max(100).default(0),
  coding_hours: z.number().min(0).max(24).default(0),
  family_time_hours: z.number().min(0).max(24).default(0),
  family_notes: z.string().max(2000).nullable().optional(),
  health_rest_notes: z.string().max(2000).nullable().optional(),
  energy_mood_score: z.number().int().min(1).max(10).default(7),
  daily_summary_notes: z.string().max(5000).nullable().optional(),
});

export const PlannerTransactionSchema = z.object({
  entry_date: z.string().regex(DATE_REGEX, "entry_date must be YYYY-MM-DD"),
  type: z.enum(["INCOME", "EXPENSE"]),
  title: z.string().min(2).max(255),
  category: z.string().min(1).max(100),
  amount: z.number().positive("Amount must be greater than 0").max(100000000),
  notes: z.string().max(1000).nullable().optional(),
});

export const PlannerTaskCreateSchema = z.object({
  task_date: z.string().regex(DATE_REGEX, "task_date must be YYYY-MM-DD"),
  title: z.string().min(2).max(255),
  description: z.string().max(2000).nullable().optional(),
  priority: z.enum(["High", "Medium", "Low"]).default("Medium"),
  target_time: z.string().max(20).nullable().optional(),
});

export const PlannerSettingsSchema = z.object({
  recipient_email: z.string().email("Valid recipient email required"),
  morning_email_time: z.string().regex(TIME_24H_REGEX, "Morning time must be HH:MM (24h)"),
  evening_email_time: z.string().regex(TIME_24H_REGEX, "Evening time must be HH:MM (24h)"),
  timezone: z.string().min(2).max(64).default("Asia/Kolkata"),
  enable_task_clear_emails: z.boolean().default(true),
  ai_provider: z.enum(["auto", "openai", "gemini"]).default("auto"),
});
