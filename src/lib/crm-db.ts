import { queryDb, executeDb, logAudit } from "@/lib/db";
import {
  Lead,
  LeadInput,
  LeadStage,
  LeadScore,
  ActivityType,
  ReminderType,
  LeadActivity,
  FollowUpReminder,
  EstimatorSubmission,
  CrmSettings,
} from "@/types/crm";

function formatMySqlDateTime(dateStr?: string | Date | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace("T", " ");
}

/**
 * Initializes all CRM tables if not already present.
 */
export async function initCrmTables(): Promise<void> {
  // 1. leads
  await executeDb(`
    CREATE TABLE IF NOT EXISTS leads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      lead_number VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      company VARCHAR(150) NULL,
      industry VARCHAR(100) NULL,
      solution_type VARCHAR(100) NULL,
      budget_range VARCHAR(100) NULL,
      estimated_cost_min DECIMAL(12, 2) NULL,
      estimated_cost_max DECIMAL(12, 2) NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'INR',
      timeline VARCHAR(50) NULL,
      estimated_days INT NULL,
      score ENUM('hot', 'warm', 'cold') NOT NULL DEFAULT 'warm',
      score_points INT NOT NULL DEFAULT 50,
      stage ENUM('new', 'qualified', 'proposal_sent', 'negotiation', 'converted', 'lost') NOT NULL DEFAULT 'new',
      lost_reason TEXT NULL,
      lead_source VARCHAR(50) NOT NULL DEFAULT 'contact_form',
      utm_source VARCHAR(100) NULL,
      utm_medium VARCHAR(100) NULL,
      utm_campaign VARCHAR(100) NULL,
      utm_term VARCHAR(100) NULL,
      utm_content VARCHAR(100) NULL,
      landing_page VARCHAR(255) NULL,
      referrer VARCHAR(255) NULL,
      ip_address VARCHAR(50) NULL,
      assigned_to VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela',
      message TEXT NULL,
      is_contacted TINYINT(1) NOT NULL DEFAULT 0,
      first_contacted_at DATETIME NULL,
      last_activity_at DATETIME NULL,
      next_follow_up_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_stage (stage),
      INDEX idx_score (score),
      INDEX idx_created (created_at),
      INDEX idx_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. estimator_submissions
  await executeDb(`
    CREATE TABLE IF NOT EXISTS estimator_submissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      lead_id INT NULL,
      industry VARCHAR(100) NOT NULL,
      solution_type VARCHAR(100) NOT NULL,
      selected_features JSON NOT NULL,
      timeline_preference VARCHAR(50) NOT NULL,
      recommended_architecture JSON NOT NULL,
      roi_projection JSON NOT NULL,
      client_name VARCHAR(255) NOT NULL,
      client_email VARCHAR(255) NOT NULL,
      client_phone VARCHAR(50) NOT NULL,
      company_name VARCHAR(150) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_lead_id (lead_id),
      INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 3. lead_activities
  await executeDb(`
    CREATE TABLE IF NOT EXISTS lead_activities (
      id INT AUTO_INCREMENT PRIMARY KEY,
      lead_id INT NOT NULL,
      activity_type ENUM('call', 'email', 'whatsapp', 'note', 'stage_change', 'system_alert') NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NULL,
      performed_by VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela',
      metadata JSON NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_lead_id (lead_id),
      INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 4. follow_up_reminders
  await executeDb(`
    CREATE TABLE IF NOT EXISTS follow_up_reminders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      lead_id INT NOT NULL,
      due_at DATETIME NOT NULL,
      reminder_type ENUM('uncontacted_2h', 'scheduled_followup', 'proposal_checkin', 'custom') NOT NULL DEFAULT 'scheduled_followup',
      reminder_note TEXT NOT NULL,
      is_completed TINYINT(1) NOT NULL DEFAULT 0,
      completed_at DATETIME NULL,
      alert_sent TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_due_completed (due_at, is_completed),
      INDEX idx_lead_id (lead_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 5. crm_settings
  await executeDb(`
    CREATE TABLE IF NOT EXISTS crm_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      instant_ack_email_enabled TINYINT(1) NOT NULL DEFAULT 1,
      instant_ack_from_email VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
      admin_alert_email VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
      admin_whatsapp_number VARCHAR(30) NOT NULL DEFAULT '918488899089',
      uncontacted_reminder_hours INT NOT NULL DEFAULT 2,
      auto_lead_scoring_enabled TINYINT(1) NOT NULL DEFAULT 1,
      spam_rate_limit_per_hour INT NOT NULL DEFAULT 5,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Check default settings
  const existingSettings = await queryDb<any>("SELECT id FROM crm_settings LIMIT 1");
  if (existingSettings.length === 0) {
    await executeDb(`
      INSERT INTO crm_settings (
        instant_ack_email_enabled, instant_ack_from_email, admin_alert_email,
        admin_whatsapp_number, uncontacted_reminder_hours, auto_lead_scoring_enabled,
        spam_rate_limit_per_hour
      ) VALUES (1, 'dev@xpertwebsolution.com', 'dev@xpertwebsolution.com', '918488899089', 2, 1, 5)
    `);
  }
}

/**
 * Calculates lead score and points based on input parameters.
 */
export function calculateLeadScore(input: LeadInput): { score: LeadScore; points: number } {
  let points = 10; // baseline

  // 1. Budget scoring (max 35 pts)
  const budget = (input.budget_range || "").toLowerCase();
  const minCost = Number(input.estimated_cost_min) || 0;
  if (minCost >= 1000000 || budget.includes("10l") || budget.includes("50k+")) {
    points += 35;
  } else if (minCost >= 400000 || budget.includes("4l") || budget.includes("15k")) {
    points += 25;
  } else if (minCost >= 150000 || budget.includes("1.5l") || budget.includes("5k")) {
    points += 15;
  } else {
    points += 5;
  }

  // 2. Solution type strategic weight (max 25 pts)
  const sol = (input.solution_type || "").toLowerCase();
  if (sol.includes("agentic") || sol.includes("autonomous") || sol.includes("ai")) {
    points += 25;
  } else if (sol.includes("pharmacy") || sol.includes("erp")) {
    points += 22;
  } else if (sol.includes("rag") || sol.includes("vector")) {
    points += 20;
  } else if (sol.includes("web") || sol.includes("mobile") || sol.includes("app")) {
    points += 15;
  } else {
    points += 8;
  }

  // 3. Completeness & corporate intent (max 20 pts)
  if (input.company && input.company.trim().length > 2) points += 8;
  if (input.phone && input.phone.trim().length >= 10) points += 6;
  if (input.message && input.message.trim().length > 30) points += 6;

  // 4. Timeline urgency (max 20 pts)
  const timeline = (input.timeline || "").toLowerCase();
  if (timeline.includes("1 month") || timeline.includes("rapid") || timeline.includes("< 4")) {
    points += 20;
  } else if (timeline.includes("1 - 3") || timeline.includes("2 - 3") || timeline.includes("standard")) {
    points += 12;
  } else {
    points += 5;
  }

  // Determine tier
  let score: LeadScore = "warm";
  if (points >= 70) score = "hot";
  else if (points < 40) score = "cold";

  return { score, points };
}

/**
 * Creates a new lead in the database and cross-inserts into inquiries.
 */
export async function createLead(input: LeadInput): Promise<Lead> {
  await initCrmTables();

  const yearMonth = new Date().toISOString().slice(2, 7).replace("-", "");
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const leadNumber = `LEAD-${yearMonth}-${randNum}`;

  const scoring = calculateLeadScore(input);
  const finalScore = input.score || scoring.score;
  const finalPoints = input.score_points || scoring.points;

  const res: any = await executeDb(
    `INSERT INTO leads (
      lead_number, name, email, phone, company, industry, solution_type,
      budget_range, estimated_cost_min, estimated_cost_max, currency,
      timeline, estimated_days, score, score_points, stage, lead_source,
      utm_source, utm_medium, utm_campaign, utm_term, utm_content,
      landing_page, referrer, ip_address, assigned_to, message,
      is_contacted, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      0, NOW(), NOW()
    )`,
    [
      leadNumber,
      input.name,
      input.email,
      input.phone,
      input.company ?? null,
      input.industry ?? null,
      input.solution_type ?? null,
      input.budget_range ?? null,
      input.estimated_cost_min ?? null,
      input.estimated_cost_max ?? null,
      input.currency || "INR",
      input.timeline ?? null,
      input.estimated_days ?? null,
      finalScore,
      finalPoints,
      input.stage || "new",
      input.lead_source || "contact_form",
      input.utm_source ?? null,
      input.utm_medium ?? null,
      input.utm_campaign ?? null,
      input.utm_term ?? null,
      input.utm_content ?? null,
      input.landing_page ?? null,
      input.referrer ?? null,
      input.ip_address ?? null,
      input.assigned_to || "Devsinh Vaghela",
      input.message ?? null,
    ]
  );

  const leadId = res.insertId;

  // Log initial activity
  await logLeadActivity(
    leadId,
    "system_alert",
    `Lead Ingested (${finalScore.toUpperCase()})`,
    `Generated via ${input.lead_source || "contact_form"} for ${input.solution_type || "Software Consulting"}. Score: ${finalPoints}/100.`,
    "System",
    { leadNumber, source: input.lead_source, scorePoints: finalPoints }
  );

  // Synchronize with legacy inquiries table for Phase 1/2 compatibility
  try {
    await executeDb(
      `INSERT INTO inquiries (name, email, phone, subject, message, is_support, created_at)
       VALUES (?, ?, ?, ?, ?, 0, NOW())`,
      [
        input.name,
        input.email,
        input.phone,
        `[${input.solution_type || "CRM Lead"}] ${input.name} (${input.company || "Direct"}) - Ref: ${leadNumber}`,
        `Budget: ${input.budget_range || "N/A"}\nTimeline: ${input.timeline || "N/A"}\nScore: ${finalScore.toUpperCase()} (${finalPoints} pts)\n\nMessage:\n${input.message || ""}`,
      ]
    );
  } catch (err: any) {
    console.warn("Non-blocking inquiries mirror warning:", err.message);
  }

  const created = await getLeadById(leadId);
  return created!;
}

/**
 * Retrieves leads with optional filtering by stage, score, and search query.
 */
export async function getLeads(filters: {
  stage?: LeadStage;
  score?: LeadScore;
  search?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<{ leads: Lead[]; total: number }> {
  await initCrmTables();

  const conditions: string[] = [];
  const params: any[] = [];

  if (filters.stage) {
    conditions.push("stage = ?");
    params.push(filters.stage);
  }

  if (filters.score) {
    conditions.push("score = ?");
    params.push(filters.score);
  }

  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push("(name LIKE ? OR email LIKE ? OR phone LIKE ? OR company LIKE ? OR lead_number LIKE ?)");
    params.push(term, term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";

  const countRows: any[] = await queryDb(
    `SELECT COUNT(*) as total FROM leads ${whereClause}`,
    params
  );
  const total = countRows[0]?.total || 0;

  const limit = filters.limit || 50;
  const offset = filters.offset || 0;

  const leads = await queryDb<Lead>(
    `SELECT * FROM leads ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { leads, total };
}

/**
 * Retrieves a single lead by its ID.
 */
export async function getLeadById(id: number): Promise<Lead | null> {
  await initCrmTables();
  const rows = await queryDb<Lead>("SELECT * FROM leads WHERE id = ?", [id]);
  return rows[0] || null;
}

/**
 * Updates a lead's stage and logs the transition.
 */
export async function updateLeadStage(
  leadId: number,
  newStage: LeadStage,
  performedBy = "Devsinh Vaghela",
  lostReason?: string
): Promise<Lead | null> {
  await initCrmTables();
  const current = await getLeadById(leadId);
  if (!current) return null;

  const oldStage = current.stage;

  await executeDb(
    "UPDATE leads SET stage = ?, lost_reason = ?, updated_at = NOW() WHERE id = ?",
    [newStage, lostReason ?? null, leadId]
  );

  await logLeadActivity(
    leadId,
    "stage_change",
    `Stage changed: ${oldStage.toUpperCase()} → ${newStage.toUpperCase()}`,
    lostReason ? `Reason: ${lostReason}` : undefined,
    performedBy,
    { oldStage, newStage, lostReason }
  );

  return getLeadById(leadId);
}

/**
 * Logs an activity against a lead.
 */
export async function logLeadActivity(
  leadId: number,
  activityType: ActivityType,
  title: string,
  description?: string,
  performedBy = "Devsinh Vaghela",
  metadata?: any
): Promise<void> {
  await initCrmTables();
  await executeDb(
    `INSERT INTO lead_activities (lead_id, activity_type, title, description, performed_by, metadata, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())`,
    [
      leadId,
      activityType,
      title,
      description ?? null,
      performedBy,
      metadata ? JSON.stringify(metadata) : null,
    ]
  );

  // Update lead's last_activity_at
  await executeDb("UPDATE leads SET last_activity_at = NOW() WHERE id = ?", [leadId]);
}

/**
 * Retrieves all activities for a lead.
 */
export async function getLeadActivities(leadId: number): Promise<LeadActivity[]> {
  await initCrmTables();
  return queryDb<LeadActivity>(
    "SELECT * FROM lead_activities WHERE lead_id = ? ORDER BY created_at DESC",
    [leadId]
  );
}

/**
 * Schedules a follow-up reminder for a lead.
 */
export async function scheduleFollowUp(
  leadId: number,
  dueAt: string | Date,
  reminderNote: string,
  reminderType: ReminderType = "scheduled_followup"
): Promise<void> {
  await initCrmTables();
  const mysqlDue = formatMySqlDateTime(dueAt);
  await executeDb(
    `INSERT INTO follow_up_reminders (lead_id, due_at, reminder_type, reminder_note, is_completed, created_at)
     VALUES (?, ?, ?, ?, 0, NOW())`,
    [leadId, mysqlDue, reminderType, reminderNote]
  );

  // Update next_follow_up_at on lead
  await executeDb("UPDATE leads SET next_follow_up_at = ? WHERE id = ?", [mysqlDue, leadId]);

  await logLeadActivity(
    leadId,
    "note",
    `Scheduled Follow-Up (${reminderType})`,
    `Scheduled for ${new Date(dueAt).toLocaleString()}: ${reminderNote}`,
    "System"
  );
}

/**
 * Retrieves overdue and due-today follow-up reminders.
 */
export async function getDueFollowUps(): Promise<FollowUpReminder[]> {
  await initCrmTables();
  return queryDb<FollowUpReminder>(`
    SELECT r.*, l.name as lead_name, l.phone as lead_phone, l.email as lead_email, l.company, l.stage
    FROM follow_up_reminders r
    JOIN leads l ON r.lead_id = l.id
    WHERE r.is_completed = 0 AND r.due_at <= NOW()
    ORDER BY r.due_at ASC
  `);
}

/**
 * Retrieves uncontacted leads that are older than uncontactedHours.
 */
export async function getUncontactedLeads(hours = 2): Promise<Lead[]> {
  await initCrmTables();
  return queryDb<Lead>(
    `SELECT * FROM leads
     WHERE is_contacted = 0 AND stage = 'new'
     AND created_at <= (NOW() - INTERVAL ? HOUR)
     ORDER BY created_at ASC`,
    [hours]
  );
}

/**
 * Marks a lead as contacted.
 */
export async function markLeadContacted(leadId: number, performedBy = "Devsinh Vaghela"): Promise<void> {
  await initCrmTables();
  await executeDb(
    `UPDATE leads SET is_contacted = 1, first_contacted_at = COALESCE(first_contacted_at, NOW()), updated_at = NOW()
     WHERE id = ?`,
    [leadId]
  );

  await logLeadActivity(
    leadId,
    "whatsapp",
    "Lead Contacted",
    "Admin contacted lead via phone/WhatsApp/email.",
    performedBy
  );
}

/**
 * Saves full estimator calculation submission and connects to lead.
 */
export async function saveEstimatorSubmission(
  data: Omit<EstimatorSubmission, "id" | "created_at">
): Promise<number> {
  await initCrmTables();
  const res: any = await executeDb(
    `INSERT INTO estimator_submissions (
      lead_id, industry, solution_type, selected_features, timeline_preference,
      recommended_architecture, roi_projection, client_name, client_email,
      client_phone, company_name, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
    [
      data.lead_id ?? null,
      data.industry,
      data.solution_type,
      JSON.stringify(data.selected_features),
      data.timeline_preference,
      JSON.stringify(data.recommended_architecture),
      JSON.stringify(data.roi_projection),
      data.client_name,
      data.client_email,
      data.client_phone,
      data.company_name ?? null,
    ]
  );
  return res.insertId;
}

/**
 * Retrieves estimator submission by lead ID.
 */
export async function getEstimatorSubmissionByLeadId(
  leadId: number
): Promise<EstimatorSubmission | null> {
  await initCrmTables();
  const rows = await queryDb<any>(
    "SELECT * FROM estimator_submissions WHERE lead_id = ? ORDER BY created_at DESC LIMIT 1",
    [leadId]
  );
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    ...r,
    selected_features: typeof r.selected_features === "string" ? JSON.parse(r.selected_features) : r.selected_features,
    recommended_architecture: typeof r.recommended_architecture === "string" ? JSON.parse(r.recommended_architecture) : r.recommended_architecture,
    roi_projection: typeof r.roi_projection === "string" ? JSON.parse(r.roi_projection) : r.roi_projection,
  };
}

/**
 * Retrieves CRM configuration settings.
 */
export async function getCrmSettings(): Promise<CrmSettings> {
  await initCrmTables();
  const rows = await queryDb<any>("SELECT * FROM crm_settings LIMIT 1");
  if (rows.length > 0) {
    return {
      ...rows[0],
      instant_ack_email_enabled: Boolean(rows[0].instant_ack_email_enabled),
      auto_lead_scoring_enabled: Boolean(rows[0].auto_lead_scoring_enabled),
    };
  }
  return {
    id: 1,
    instant_ack_email_enabled: true,
    instant_ack_from_email: "dev@xpertwebsolution.com",
    admin_alert_email: "dev@xpertwebsolution.com",
    admin_whatsapp_number: "918488899089",
    uncontacted_reminder_hours: 2,
    auto_lead_scoring_enabled: true,
    spam_rate_limit_per_hour: 5,
    updated_at: new Date().toISOString(),
  };
}
