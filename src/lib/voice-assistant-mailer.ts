import fs from 'fs';
import path from 'path';
import { queryDb, executeDb } from '@/lib/db';
import { buildBrandedEmailTemplate, sendMailWithFailover } from '@/lib/mailer';
import { ensureVoiceAssistantSchema } from '@/lib/voice-assistant-db';
import { generateVoiceConversationDocx } from '@/lib/voice-assistant-docx';

export async function sendVoiceSessionEmailReport(
  sessionId: string,
  sendMode: 'immediate' | 'session_end' | 'daily_summary' | 'manual_resend' = 'session_end',
  forceResend = false
): Promise<{ success: boolean; message: string; reportId?: number }> {
  await ensureVoiceAssistantSchema();

  const settingsRows: any[] = await queryDb(`SELECT * FROM ai_assistant_settings LIMIT 1`);
  const settings = settingsRows[0] || {};
  if (!settings.enable_email_reports && sendMode !== 'manual_resend') {
    return { success: false, message: 'Email reports are disabled in settings.' };
  }

  // Deduplication check
  const existingRows: any[] = await queryDb(
    `SELECT * FROM ai_email_reports WHERE session_id = ? LIMIT 1`,
    [sessionId]
  );
  if (existingRows.length > 0 && existingRows[0].delivery_status === 'sent' && !forceResend) {
    return {
      success: true,
      message: 'Email report already sent for this session (deduplicated).',
      reportId: existingRows[0].id,
    };
  }

  const sessions: any[] = await queryDb(
    `SELECT * FROM ai_visitor_sessions WHERE session_id = ? AND deleted_at IS NULL LIMIT 1`,
    [sessionId]
  );
  if (sessions.length === 0) {
    return { success: false, message: 'Session not found.' };
  }
  const session = sessions[0];

  const [convs, msgs, leads, reqs, notes] = await Promise.all([
    queryDb(`SELECT * FROM ai_conversations WHERE session_id = ? LIMIT 1`, [sessionId]),
    queryDb(
      `SELECT m.*, t.corrected_transcript
       FROM ai_conversation_messages m
       LEFT JOIN ai_conversation_transcripts t ON t.message_id = m.id
       WHERE m.session_id = ? AND m.deleted_at IS NULL
       ORDER BY m.sequence_number ASC`,
      [sessionId]
    ),
    queryDb(`SELECT * FROM ai_customer_leads WHERE session_id = ? AND deleted_at IS NULL LIMIT 1`, [sessionId]),
    queryDb(`SELECT * FROM ai_customer_requirements WHERE session_id = ? AND deleted_at IS NULL`, [sessionId]),
    queryDb(`SELECT * FROM ai_admin_notes WHERE session_id = ? AND deleted_at IS NULL ORDER BY created_at ASC`, [sessionId]),
  ]);

  const conversation = convs[0] || null;
  const lead = leads[0] || null;

  const recipientEmail = settings.default_email_recipient || 'dev@xpertwebsolution.com';
  const subject = `New AI Voice Assistant Conversation - Xpert Web Solution - ${sessionId}`;

  const docxBuffer = await generateVoiceConversationDocx({
    session,
    conversation,
    messages: msgs,
    lead,
    requirements: reqs,
    notes,
  });

  const reportsDir = path.join(process.cwd(), 'storage', 'voice-reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const docxFileName = `XWS_AI_Conversation_${sessionId}.docx`;
  const docxFilePath = path.join(reportsDir, docxFileName);
  fs.writeFileSync(docxFilePath, docxBuffer);

  const recentTranscriptHtml = msgs
    .slice(0, 12)
    .map((m: any) => {
      const who = m.sender === 'visitor' ? 'Visitor' : 'AI Assistant';
      const txt = String(m.corrected_transcript || m.message_text || '').replace(/</g, '&lt;');
      return `<div style="margin-bottom:8px;padding:8px 12px;background:#f8fafc;border-left:3px solid ${
        m.sender === 'visitor' ? '#2563eb' : '#059669'
      };border-radius:4px;"><strong>${who}:</strong> ${txt}</div>`;
    })
    .join('');

  const bodyHtml = buildBrandedEmailTemplate({
    title: `AI Voice Assistant Report (${sessionId})`,
    subtitle: 'Automated Customer Communication & Lead Summary',
    badgeText: 'AI VOICE REPORT',
    bodyHtml: `
      <p style="margin:0 0 12px 0;font-size:14px;color:#0f172a;">
        A visitor conversation has been recorded on <strong>www.xpertwebsolution.com</strong>.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:13px;margin-bottom:16px;border:1px solid #cbd5e1;">
        <tr><td style="font-weight:700;background:#f1f5f9;width:35%;">Session ID</td><td>${sessionId}</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">Visitor Name</td><td>${lead?.visitor_name || 'Not Provided'}</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">Email / Phone</td><td>${lead?.visitor_email || '-'} / ${lead?.visitor_phone || '-'}</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">Location / Device</td><td>${session.country || 'Unknown'} (${session.device_type || 'Unknown'})</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">Communication Type</td><td>${String(session.communication_type || 'text').toUpperCase()}</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">AI Intent</td><td>${conversation?.ai_intent || 'general_inquiry'}</td></tr>
        <tr><td style="font-weight:700;background:#f1f5f9;">Messages</td><td>${msgs.length} total messages</td></tr>
      </table>
      <h3 style="margin:12px 0 8px 0;font-size:14px;color:#0f172a;">Conversation Preview</h3>
      ${recentTranscriptHtml || '<p style="font-size:13px;color:#64748b;">No messages recorded.</p>'}
      <p style="margin-top:14px;font-size:12px;color:#475569;">
        The complete formatted Word report (<strong>${docxFileName}</strong>) is attached.
      </p>
    `,
    ctaLabel: 'Open Admin AI Assistant',
    ctaUrl: 'https://www.xpertwebsolution.com/admin',
  });

  let reportId: number;
  if (existingRows.length > 0) {
    reportId = existingRows[0].id;
    await executeDb(
      `UPDATE ai_email_reports SET recipient_email = ?, subject = ?, body_html = ?, docx_file_path = ?, send_mode = ? WHERE id = ?`,
      [recipientEmail, subject, bodyHtml, docxFilePath, sendMode, reportId]
    );
  } else {
    const ins: any = await executeDb(
      `INSERT INTO ai_email_reports
       (session_id, recipient_email, cc_emails, bcc_emails, subject, body_html, docx_file_path, send_mode, delivery_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        sessionId,
        recipientEmail,
        settings.cc_emails || null,
        settings.bcc_emails || null,
        subject,
        bodyHtml,
        docxFilePath,
        sendMode,
      ]
    );
    reportId = ins.insertId;
  }

  const attemptsRows: any[] = await queryDb(
    `SELECT COUNT(*) AS cnt FROM ai_email_delivery_logs WHERE email_report_id = ?`,
    [reportId]
  );
  const attemptNumber = Number(attemptsRows[0]?.cnt || 0) + 1;

  const mailRes = await sendMailWithFailover({
    to: recipientEmail,
    cc: settings.cc_emails || undefined,
    bcc: settings.bcc_emails || undefined,
    subject,
    html: bodyHtml,
    attachments: [
      {
        filename: docxFileName,
        content: docxBuffer,
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      },
    ],
  });

  if (mailRes.success) {
    await executeDb(`UPDATE ai_email_reports SET delivery_status = 'sent' WHERE id = ?`, [reportId]);
    await executeDb(
      `INSERT INTO ai_email_delivery_logs (email_report_id, attempt_number, status) VALUES (?, ?, 'sent')`,
      [reportId, attemptNumber]
    );
    return { success: true, message: `Email report sent to ${recipientEmail}`, reportId };
  }

  await executeDb(`UPDATE ai_email_reports SET delivery_status = 'failed' WHERE id = ?`, [reportId]);
  await executeDb(
    `INSERT INTO ai_email_delivery_logs (email_report_id, attempt_number, status, error_message) VALUES (?, ?, 'failed', ?)`,
    [reportId, attemptNumber, mailRes.primaryError || 'SMTP send failed']
  );
  return { success: false, message: mailRes.primaryError || 'Failed to send email report', reportId };
}
