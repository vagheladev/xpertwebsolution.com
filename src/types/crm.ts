export type LeadStage =
  | "new"
  | "qualified"
  | "proposal_sent"
  | "negotiation"
  | "converted"
  | "lost";

export type LeadScore = "hot" | "warm" | "cold";

export type ActivityType =
  | "call"
  | "email"
  | "whatsapp"
  | "note"
  | "stage_change"
  | "system_alert";

export type ReminderType =
  | "uncontacted_2h"
  | "scheduled_followup"
  | "proposal_checkin"
  | "custom";

export interface Lead {
  id: number;
  lead_number: string;
  name: string;
  email: string;
  phone: string;
  company?: string | null;
  industry?: string | null;
  solution_type?: string | null;
  budget_range?: string | null;
  estimated_cost_min?: number | null;
  estimated_cost_max?: number | null;
  currency: string;
  timeline?: string | null;
  estimated_days?: number | null;
  score: LeadScore;
  score_points: number;
  stage: LeadStage;
  lost_reason?: string | null;
  lead_source: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  landing_page?: string | null;
  referrer?: string | null;
  ip_address?: string | null;
  assigned_to: string;
  message?: string | null;
  is_contacted: boolean;
  first_contacted_at?: string | null;
  last_activity_at?: string | null;
  next_follow_up_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadInput {
  name: string;
  email: string;
  phone: string;
  company?: string;
  industry?: string;
  solution_type?: string;
  budget_range?: string;
  estimated_cost_min?: number;
  estimated_cost_max?: number;
  currency?: string;
  timeline?: string;
  estimated_days?: number;
  score?: LeadScore;
  score_points?: number;
  stage?: LeadStage;
  lead_source?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_page?: string;
  referrer?: string;
  ip_address?: string;
  assigned_to?: string;
  message?: string;
}

export interface EstimatorSubmission {
  id: number;
  lead_id?: number | null;
  industry: string;
  solution_type: string;
  selected_features: string[];
  timeline_preference: string;
  recommended_architecture: RecommendedArchitecture;
  roi_projection: RoiProjection;
  client_name: string;
  client_email: string;
  client_phone: string;
  company_name?: string | null;
  created_at: string;
}

export interface RecommendedArchitecture {
  blueprintTitle: string;
  summary: string;
  layers: {
    layer: string;
    technologies: string[];
    purpose: string;
  }[];
  dataStore: string[];
  securityCompliance: string[];
  aiCapabilities?: string[];
  estimatedDays: { min: number; max: number };
  estimatedCostInr: { min: number; max: number };
  estimatedCostUsd: { min: number; max: number };
  suggestedTimeline: string;
  devMilestones: {
    phase: string;
    weeks: string;
    deliverables: string[];
  }[];
}

export interface RoiProjection {
  weeklyHoursSaved: number;
  estimatedAnnualSavingsInr: string;
  paybackPeriodMonths: number;
  operationalEfficiencyGain: string;
}

export interface LeadActivity {
  id: number;
  lead_id: number;
  activity_type: ActivityType;
  title: string;
  description?: string | null;
  performed_by: string;
  metadata?: any;
  created_at: string;
}

export interface FollowUpReminder {
  id: number;
  lead_id: number;
  due_at: string;
  reminder_type: ReminderType;
  reminder_note: string;
  is_completed: boolean;
  completed_at?: string | null;
  alert_sent: boolean;
  created_at: string;
  lead_name?: string;
  lead_phone?: string;
  lead_email?: string;
  company?: string;
  stage?: LeadStage;
}

export interface CrmSettings {
  id: number;
  instant_ack_email_enabled: boolean;
  instant_ack_from_email: string;
  admin_alert_email: string;
  admin_whatsapp_number: string;
  uncontacted_reminder_hours: number;
  auto_lead_scoring_enabled: boolean;
  spam_rate_limit_per_hour: number;
  updated_at: string;
}
