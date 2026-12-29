import { NextResponse } from 'next/server';
import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema, logVoiceAudit } from '@/lib/voice-assistant-db';

export async function POST(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const body = await req.json();
    const {
      sessionId,
      visitorName,
      visitorEmail,
      visitorPhone,
      companyName,
      industry,
      projectType,
      platformNeeded,
      existingWebsite,
      expectedTimeline,
      budgetNotes,
      requirementSummary,
      confirmedConsent,
    } = body;

    if (!sessionId || !confirmedConsent) {
      return NextResponse.json(
        { success: false, message: 'sessionId and visitor confirmation consent are required.' },
        { status: 400 }
      );
    }

    const existingLeads: any[] = await queryDb(
      `SELECT id FROM ai_customer_leads WHERE session_id = ? AND deleted_at IS NULL LIMIT 1`,
      [sessionId]
    );

    let leadId: number;
    if (existingLeads.length > 0) {
      leadId = existingLeads[0].id;
      await executeDb(
        `UPDATE ai_customer_leads
         SET visitor_name = COALESCE(?, visitor_name),
             visitor_email = COALESCE(?, visitor_email),
             visitor_phone = COALESCE(?, visitor_phone),
             company_name = COALESCE(?, company_name),
             industry = COALESCE(?, industry),
             project_type = COALESCE(?, project_type),
             platform_needed = COALESCE(?, platform_needed),
             existing_website = COALESCE(?, existing_website),
             expected_timeline = COALESCE(?, expected_timeline),
             budget_notes = COALESCE(?, budget_notes)
         WHERE id = ?`,
        [
          visitorName || null,
          visitorEmail || null,
          visitorPhone || null,
          companyName || null,
          industry || null,
          projectType || null,
          platformNeeded || null,
          existingWebsite || null,
          expectedTimeline || null,
          budgetNotes || null,
          leadId,
        ]
      );
    } else {
      const res: any = await executeDb(
        `INSERT INTO ai_customer_leads
         (session_id, visitor_name, visitor_email, visitor_phone, company_name, industry,
          project_type, platform_needed, existing_website, expected_timeline, budget_notes,
          lead_status, follow_up_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 'pending')`,
        [
          sessionId,
          visitorName || null,
          visitorEmail || null,
          visitorPhone || null,
          companyName || null,
          industry || null,
          projectType || null,
          platformNeeded || null,
          existingWebsite || null,
          expectedTimeline || null,
          budgetNotes || null,
        ]
      );
      leadId = res.insertId;
    }

    const summaryText =
      requirementSummary ||
      [projectType, industry, platformNeeded, expectedTimeline, budgetNotes].filter(Boolean).join(' | ') ||
      'Visitor submitted project inquiry';

    await executeDb(
      `INSERT INTO ai_customer_requirements
       (session_id, lead_id, requirement_summary, structured_requirements_json, visitor_confirmed_consent)
       VALUES (?, ?, ?, ?, 1)`,
      [
        sessionId,
        leadId,
        summaryText,
        JSON.stringify({
          industry,
          projectType,
          platformNeeded,
          existingWebsite,
          expectedTimeline,
          budgetNotes,
        }),
      ]
    );

    await executeDb(
      `UPDATE ai_conversations SET requirement_summary = ? WHERE session_id = ?`,
      [summaryText, sessionId]
    );
    await executeDb(
      `UPDATE ai_visitor_sessions SET lead_status = 'captured' WHERE session_id = ?`,
      [sessionId]
    );

    await logVoiceAudit({
      entityType: 'ai_customer_leads',
      entityId: leadId,
      action: 'create',
      newData: { sessionId, visitorName, visitorEmail, projectType },
    });

    return NextResponse.json({
      success: true,
      leadId,
      message: 'Your requirements have been saved and shared with the Xpert Web Solution team.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
