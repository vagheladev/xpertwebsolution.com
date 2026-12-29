import { NextResponse } from 'next/server';
import fs from 'fs';
import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema, logVoiceAudit } from '@/lib/voice-assistant-db';
import { generateVoiceConversationDocx } from '@/lib/voice-assistant-docx';
import { sendVoiceSessionEmailReport } from '@/lib/voice-assistant-mailer';
import { runSelfUpgradeAndDevSuggestions } from '@/lib/voice-assistant-ai';

function isSuperAdmin(role?: string): boolean {
  const r = String(role || '').toLowerCase();
  return r === 'super_admin' || r === 'superadmin' || r === 'admin';
}

export async function GET(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const { searchParams } = new URL(req.url);
    const mod = searchParams.get('module') || 'dashboard';

    if (mod === 'dashboard') {
      const [
        totalSessionsRows,
        voiceSessionsRows,
        textSessionsRows,
        mixedSessionsRows,
        leadsRows,
        avgDurationRows,
        recentSessions,
      ] = await Promise.all([
        queryDb(`SELECT COUNT(*) AS cnt FROM ai_visitor_sessions WHERE deleted_at IS NULL`),
        queryDb(`SELECT COUNT(*) AS cnt FROM ai_visitor_sessions WHERE communication_type = 'voice' AND deleted_at IS NULL`),
        queryDb(`SELECT COUNT(*) AS cnt FROM ai_visitor_sessions WHERE communication_type = 'text' AND deleted_at IS NULL`),
        queryDb(`SELECT COUNT(*) AS cnt FROM ai_visitor_sessions WHERE communication_type = 'mixed' AND deleted_at IS NULL`),
        queryDb(`SELECT COUNT(*) AS cnt FROM ai_customer_leads WHERE deleted_at IS NULL`),
        queryDb(`SELECT COALESCE(AVG(duration_seconds), 0) AS avg_sec FROM ai_visitor_sessions WHERE deleted_at IS NULL`),
        queryDb(
          `SELECT vs.*, cl.visitor_name, cl.visitor_email, cl.project_type, c.ai_intent,
                  c.total_visitor_messages, c.total_ai_responses
           FROM ai_visitor_sessions vs
           LEFT JOIN ai_customer_leads cl ON cl.session_id = vs.session_id AND cl.deleted_at IS NULL
           LEFT JOIN ai_conversations c ON c.session_id = vs.session_id
           WHERE vs.deleted_at IS NULL
           ORDER BY vs.session_start_at DESC
           LIMIT 10`
        ),
      ]);

      return NextResponse.json({
        success: true,
        stats: {
          totalSessions: Number((totalSessionsRows as any[])[0]?.cnt || 0),
          voiceSessions: Number((voiceSessionsRows as any[])[0]?.cnt || 0),
          textSessions: Number((textSessionsRows as any[])[0]?.cnt || 0),
          mixedSessions: Number((mixedSessionsRows as any[])[0]?.cnt || 0),
          totalLeads: Number((leadsRows as any[])[0]?.cnt || 0),
          avgDurationSeconds: Math.round(Number((avgDurationRows as any[])[0]?.avg_sec || 0)),
        },
        recentSessions,
      });
    }

    if (mod === 'sessions') {
      const search = String(searchParams.get('search') || '').trim();
      const commType = String(searchParams.get('commType') || '').trim();
      const status = String(searchParams.get('status') || '').trim();
      const leadOnly = searchParams.get('leadOnly') === '1';
      const page = Math.max(1, Number(searchParams.get('page') || 1));
      const limit = Math.min(50, Math.max(5, Number(searchParams.get('limit') || 20)));
      const offset = (page - 1) * limit;

      const where: string[] = ['vs.deleted_at IS NULL'];
      const params: any[] = [];

      if (search) {
        where.push(
          `(vs.session_id LIKE ? OR vs.visitor_id LIKE ? OR vs.country LIKE ? OR cl.visitor_name LIKE ? OR cl.visitor_email LIKE ? OR c.requirement_summary LIKE ?)`
        );
        const like = `%${search}%`;
        params.push(like, like, like, like, like, like);
      }
      if (commType) {
        where.push(`vs.communication_type = ?`);
        params.push(commType);
      }
      if (status) {
        where.push(`vs.session_status = ?`);
        params.push(status);
      }
      if (leadOnly) {
        where.push(`cl.id IS NOT NULL`);
      }

      const whereSql = where.join(' AND ');
      const countRows: any[] = await queryDb(
        `SELECT COUNT(*) AS cnt
         FROM ai_visitor_sessions vs
         LEFT JOIN ai_customer_leads cl ON cl.session_id = vs.session_id AND cl.deleted_at IS NULL
         LEFT JOIN ai_conversations c ON c.session_id = vs.session_id
         WHERE ${whereSql}`,
        params
      );

      const rows = await queryDb(
        `SELECT vs.*, cl.id AS lead_id, cl.visitor_name, cl.visitor_email, cl.visitor_phone,
                cl.company_name, cl.project_type, cl.follow_up_status,
                c.ai_intent, c.requirement_summary, c.total_visitor_messages, c.total_ai_responses
         FROM ai_visitor_sessions vs
         LEFT JOIN ai_customer_leads cl ON cl.session_id = vs.session_id AND cl.deleted_at IS NULL
         LEFT JOIN ai_conversations c ON c.session_id = vs.session_id
         WHERE ${whereSql}
         ORDER BY vs.session_start_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      return NextResponse.json({
        success: true,
        sessions: rows,
        total: Number(countRows[0]?.cnt || 0),
        page,
        limit,
      });
    }

    if (mod === 'session_detail') {
      const sessionId = String(searchParams.get('sessionId') || '');
      if (!sessionId) {
        return NextResponse.json({ success: false, message: 'sessionId required' }, { status: 400 });
      }

      const [sessions, convs, msgs, audios, leads, reqs, notes, emailReports, consents] =
        await Promise.all([
          queryDb(`SELECT * FROM ai_visitor_sessions WHERE session_id = ? LIMIT 1`, [sessionId]),
          queryDb(`SELECT * FROM ai_conversations WHERE session_id = ? LIMIT 1`, [sessionId]),
          queryDb(
            `SELECT m.*, t.id AS transcript_id, t.original_transcript, t.corrected_transcript, t.corrected_at
             FROM ai_conversation_messages m
             LEFT JOIN ai_conversation_transcripts t ON t.message_id = m.id
             WHERE m.session_id = ? AND m.deleted_at IS NULL
             ORDER BY m.sequence_number ASC`,
            [sessionId]
          ),
          queryDb(
            `SELECT * FROM ai_conversation_audio WHERE session_id = ? AND deleted_at IS NULL ORDER BY id ASC`,
            [sessionId]
          ),
          queryDb(`SELECT * FROM ai_customer_leads WHERE session_id = ? AND deleted_at IS NULL LIMIT 1`, [sessionId]),
          queryDb(`SELECT * FROM ai_customer_requirements WHERE session_id = ? AND deleted_at IS NULL`, [sessionId]),
          queryDb(`SELECT * FROM ai_admin_notes WHERE session_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`, [sessionId]),
          queryDb(`SELECT * FROM ai_email_reports WHERE session_id = ? LIMIT 1`, [sessionId]),
          queryDb(`SELECT * FROM ai_consent_records WHERE session_id = ? ORDER BY id DESC LIMIT 1`, [sessionId]),
        ]);

      return NextResponse.json({
        success: true,
        session: (sessions as any[])[0] || null,
        conversation: (convs as any[])[0] || null,
        messages: msgs,
        audios,
        lead: (leads as any[])[0] || null,
        requirements: reqs,
        notes,
        emailReport: (emailReports as any[])[0] || null,
        consent: (consents as any[])[0] || null,
      });
    }

    if (mod === 'export_docx') {
      const sessionId = String(searchParams.get('sessionId') || '');
      if (!sessionId) {
        return NextResponse.json({ success: false, message: 'sessionId required' }, { status: 400 });
      }
      const [sessions, convs, msgs, leads, reqs, notes] = await Promise.all([
        queryDb(`SELECT * FROM ai_visitor_sessions WHERE session_id = ? LIMIT 1`, [sessionId]),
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

      const session = (sessions as any[])[0];
      if (!session) {
        return NextResponse.json({ success: false, message: 'Session not found' }, { status: 404 });
      }

      const buf = await generateVoiceConversationDocx({
        session,
        conversation: (convs as any[])[0] || null,
        messages: msgs as any[],
        lead: (leads as any[])[0] || null,
        requirements: reqs as any[],
        notes: notes as any[],
      });

      await logVoiceAudit({
        entityType: 'ai_visitor_sessions',
        entityId: sessionId,
        action: 'export',
        newData: { format: 'docx' },
      });

      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="XWS_AI_Conversation_${sessionId}.docx"`,
          'Content-Length': String(buf.length),
        },
      });
    }

    if (mod === 'kb') {
      const [company, owner, services, projects, faqs, customKb] = await Promise.all([
        queryDb(`SELECT * FROM ai_company_profiles WHERE deleted_at IS NULL LIMIT 1`),
        queryDb(`SELECT * FROM ai_owner_profiles WHERE deleted_at IS NULL LIMIT 1`),
        queryDb(`SELECT * FROM ai_services WHERE deleted_at IS NULL ORDER BY id ASC`),
        queryDb(`SELECT * FROM ai_projects WHERE deleted_at IS NULL ORDER BY id DESC`),
        queryDb(`SELECT * FROM ai_faqs WHERE deleted_at IS NULL ORDER BY sort_order ASC, id ASC`),
        queryDb(`SELECT * FROM ai_knowledge_base WHERE deleted_at IS NULL ORDER BY id DESC`),
      ]);
      return NextResponse.json({
        success: true,
        company: (company as any[])[0] || null,
        owner: (owner as any[])[0] || null,
        services,
        projects,
        faqs,
        customKb,
      });
    }

    if (mod === 'dev_suggestions') {
      const [suggestions, learnedKb] = await Promise.all([
        queryDb(`SELECT * FROM ai_dev_suggestions ORDER BY FIELD(status, 'new', 'in_progress', 'implemented', 'dismissed'), FIELD(priority, 'high', 'medium', 'low'), id DESC LIMIT 100`),
        queryDb(`SELECT * FROM ai_knowledge_base WHERE deleted_at IS NULL ORDER BY id DESC LIMIT 100`),
      ]);
      return NextResponse.json({ success: true, suggestions, learnedKb });
    }

    if (mod === 'settings') {
      const [settings, retentionLogs] = await Promise.all([
        queryDb(`SELECT * FROM ai_assistant_settings LIMIT 1`),
        queryDb(`SELECT * FROM ai_data_retention_logs ORDER BY executed_at DESC LIMIT 20`),
      ]);
      const raw = (settings as any[])[0] || null;
      let safeSettings = raw;
      if (raw) {
        let cfg: any = {};
        try {
          if (raw.ai_provider_config_json) cfg = JSON.parse(raw.ai_provider_config_json);
        } catch {
          cfg = {};
        }
        const mask = (v: string) =>
          v && v.length > 8 ? `${v.slice(0, 4)}••••${v.slice(-4)}` : v ? '••••' : '';
        const { ai_provider_config_json: _omit, ...rest } = raw;
        safeSettings = {
          ...rest,
          hasGeminiKey: Boolean(cfg.gemini_api_key || process.env.GEMINI_API_KEY),
          geminiEnabled: cfg.gemini_enabled !== false,
          geminiKeySource: cfg.gemini_api_key ? 'admin_ui' : process.env.GEMINI_API_KEY ? 'env' : 'none',
          geminiKeyMasked: cfg.gemini_api_key ? mask(cfg.gemini_api_key) : process.env.GEMINI_API_KEY ? mask(process.env.GEMINI_API_KEY) : '',
          hasOpenAiKey: Boolean(cfg.openai_api_key || process.env.OPENAI_API_KEY),
          openaiEnabled: cfg.openai_enabled !== false,
          openAiKeySource: cfg.openai_api_key ? 'admin_ui' : process.env.OPENAI_API_KEY ? 'env' : 'none',
          openAiKeyMasked: cfg.openai_api_key ? mask(cfg.openai_api_key) : process.env.OPENAI_API_KEY ? mask(process.env.OPENAI_API_KEY) : '',
          lastQuotaCheck: cfg.last_quota_check || null,
        };
      }
      return NextResponse.json({
        success: true,
        settings: safeSettings,
        retentionLogs,
      });
    }

    if (mod === 'leads') {
      const leads = await queryDb(
        `SELECT l.*, vs.country, vs.device_type, vs.communication_type, vs.session_start_at,
                c.ai_intent, c.requirement_summary
         FROM ai_customer_leads l
         LEFT JOIN ai_visitor_sessions vs ON vs.session_id = l.session_id
         LEFT JOIN ai_conversations c ON c.session_id = l.session_id
         WHERE l.deleted_at IS NULL
         ORDER BY l.created_at DESC`
      );
      return NextResponse.json({ success: true, leads });
    }

    if (mod === 'reports') {
      const reports = await queryDb(
        `SELECT r.*,
                (SELECT COUNT(*) FROM ai_email_delivery_logs l WHERE l.email_report_id = r.id) AS attempt_count,
                (SELECT error_message FROM ai_email_delivery_logs l WHERE l.email_report_id = r.id ORDER BY l.id DESC LIMIT 1) AS last_error
         FROM ai_email_reports r
         WHERE r.deleted_at IS NULL
         ORDER BY r.created_at DESC
         LIMIT 100`
      );
      return NextResponse.json({ success: true, reports });
    }

    return NextResponse.json({ success: false, message: `Unknown module: ${mod}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const body = await req.json();
    const { action, userRole, userId } = body;

    if (action === 'save_settings') {
      const s = body.settings || {};
      await executeDb(
        `UPDATE ai_assistant_settings
         SET ai_enabled = ?, voice_enabled = ?, text_enabled = ?,
             auto_welcome_display = ?, auto_audio_after_interaction = ?,
             welcome_message = ?, ai_voice_selection = ?, ai_voice_speed = ?, ai_voice_pitch = ?,
             default_language = ?, response_length = ?, response_tone = ?,
             enable_lead_collection = ?, enable_conversation_storage = ?,
             enable_audio_recording = ?, enable_transcript_storage = ?,
             enable_email_reports = ?, enable_word_export = ?,
             session_timeout_minutes = ?, max_conversation_minutes = ?,
             audio_retention_days = ?, conversation_retention_days = ?,
             default_email_recipient = ?, cc_emails = ?, bcc_emails = ?,
             email_send_mode = ?
         WHERE id = 1`,
        [
          s.ai_enabled ? 1 : 0,
          s.voice_enabled ? 1 : 0,
          s.text_enabled ? 1 : 0,
          s.auto_welcome_display ? 1 : 0,
          s.auto_audio_after_interaction ? 1 : 0,
          s.welcome_message || '',
          s.ai_voice_selection || 'en-IN',
          Number(s.ai_voice_speed || 1),
          Number(s.ai_voice_pitch || 1),
          s.default_language || 'en',
          s.response_length || 'concise',
          s.response_tone || 'professional_friendly',
          s.enable_lead_collection ? 1 : 0,
          s.enable_conversation_storage ? 1 : 0,
          s.enable_audio_recording ? 1 : 0,
          s.enable_transcript_storage ? 1 : 0,
          s.enable_email_reports ? 1 : 0,
          s.enable_word_export ? 1 : 0,
          Number(s.session_timeout_minutes || 30),
          Number(s.max_conversation_minutes || 60),
          Number(s.audio_retention_days || 90),
          Number(s.conversation_retention_days || 365),
          s.default_email_recipient || 'dev@xpertwebsolution.com',
          s.cc_emails || null,
          s.bcc_emails || null,
          s.email_send_mode || 'session_end',
        ]
      );

      // Securely merge AI provider API keys & active/inactive flags (never log raw keys)
      const hasKeyUpdate =
        typeof body.geminiApiKey === 'string' ||
        typeof body.openaiApiKey === 'string' ||
        typeof body.geminiEnabled === 'boolean' ||
        typeof body.openaiEnabled === 'boolean' ||
        body.clearGeminiKey ||
        body.clearOpenAiKey;
      if (hasKeyUpdate) {
        const curRows: any[] = await queryDb(`SELECT ai_provider_config_json FROM ai_assistant_settings WHERE id = 1 LIMIT 1`);
        let cfg: any = {};
        try {
          if (curRows[0]?.ai_provider_config_json) cfg = JSON.parse(curRows[0].ai_provider_config_json);
        } catch {
          cfg = {};
        }
        if (typeof body.geminiEnabled === 'boolean') cfg.gemini_enabled = body.geminiEnabled;
        if (typeof body.openaiEnabled === 'boolean') cfg.openai_enabled = body.openaiEnabled;
        if (body.clearGeminiKey) delete cfg.gemini_api_key;
        else if (typeof body.geminiApiKey === 'string' && body.geminiApiKey.trim()) {
          cfg.gemini_api_key = body.geminiApiKey.trim();
        }
        if (body.clearOpenAiKey) delete cfg.openai_api_key;
        else if (typeof body.openaiApiKey === 'string' && body.openaiApiKey.trim()) {
          cfg.openai_api_key = body.openaiApiKey.trim();
        }
        await executeDb(
          `UPDATE ai_assistant_settings SET ai_provider_config_json = ? WHERE id = 1`,
          [JSON.stringify(cfg)]
        );
      }

      await logVoiceAudit({
        entityType: 'ai_assistant_settings',
        entityId: 1,
        action: 'edit',
        performedByUserId: userId,
        newData: s,
      });
      return NextResponse.json({ success: true, message: 'Voice Assistant settings saved.' });
    }

    if (action === 'save_company_profile') {
      const c = body.company || {};
      await executeDb(
        `UPDATE ai_company_profiles
         SET company_name = ?, website_url = ?, profile = ?, background = ?, experience = ?,
             services_summary = ?, development_capabilities = ?, technologies_used = ?,
             vision = ?, mission = ?, business_locations = ?, contact_info = ?, official_emails = ?
         WHERE id = ?`,
        [
          c.company_name || 'Xpert Web Solution',
          c.website_url || 'https://www.xpertwebsolution.com',
          c.profile || null,
          c.background || null,
          c.experience || null,
          c.services_summary || null,
          c.development_capabilities || null,
          c.technologies_used || null,
          c.vision || null,
          c.mission || null,
          c.business_locations || null,
          c.contact_info || null,
          c.official_emails || null,
          c.id || 1,
        ]
      );
      return NextResponse.json({ success: true, message: 'Company profile updated.' });
    }

    if (action === 'save_owner_profile') {
      if (!isSuperAdmin(userRole)) {
        return NextResponse.json(
          { success: false, message: 'Only Super Admin can edit Owner Information.' },
          { status: 403 }
        );
      }
      const o = body.owner || {};
      await executeDb(
        `UPDATE ai_owner_profiles
         SET owner_name = ?, designation = ?, professional_background = ?,
             software_dev_experience = ?, technical_expertise = ?, business_experience = ?,
             company_responsibilities = ?, management_profile = ?, approved_biography = ?
         WHERE id = ?`,
        [
          o.owner_name || '',
          o.designation || null,
          o.professional_background || null,
          o.software_dev_experience || null,
          o.technical_expertise || null,
          o.business_experience || null,
          o.company_responsibilities || null,
          o.management_profile || null,
          o.approved_biography || null,
          o.id || 1,
        ]
      );
      return NextResponse.json({ success: true, message: 'Owner profile updated.' });
    }

    if (action === 'save_service') {
      const s = body.service || {};
      if (s.id) {
        await executeDb(
          `UPDATE ai_services SET service_name = ?, description = ?, is_active = ? WHERE id = ?`,
          [s.service_name, s.description || null, s.is_active ? 1 : 0, s.id]
        );
      } else {
        await executeDb(
          `INSERT INTO ai_services (service_name, description, is_active) VALUES (?, ?, 1)`,
          [s.service_name, s.description || null]
        );
      }
      return NextResponse.json({ success: true, message: 'Service saved.' });
    }

    if (action === 'save_faq') {
      const f = body.faq || {};
      if (f.id) {
        await executeDb(
          `UPDATE ai_faqs SET question = ?, answer = ?, category = ?, is_active = ? WHERE id = ?`,
          [f.question, f.answer, f.category || 'General', f.is_active !== false ? 1 : 0, f.id]
        );
      } else {
        await executeDb(
          `INSERT INTO ai_faqs (question, answer, category, is_active) VALUES (?, ?, ?, 1)`,
          [f.question, f.answer, f.category || 'General']
        );
      }
      return NextResponse.json({ success: true, message: 'FAQ saved.' });
    }

    if (action === 'delete_faq') {
      await executeDb(`UPDATE ai_faqs SET deleted_at = NOW(), is_active = 0 WHERE id = ?`, [body.id]);
      return NextResponse.json({ success: true, message: 'FAQ removed.' });
    }

    if (action === 'run_self_upgrade') {
      const res = await runSelfUpgradeAndDevSuggestions();
      return NextResponse.json({
        success: true,
        ...res,
        message: `Self-upgrade complete: ${res.learnedCount} new Q&As learned into Knowledge Base, ${res.suggestionsCreated} new suggestions generated for Dev.`,
      });
    }

    if (action === 'check_ai_quota') {
      const curRows: any[] = await queryDb(`SELECT ai_provider_config_json FROM ai_assistant_settings WHERE id = 1 LIMIT 1`);
      let cfg: any = {};
      try {
        if (curRows[0]?.ai_provider_config_json) cfg = JSON.parse(curRows[0].ai_provider_config_json);
      } catch {
        cfg = {};
      }
      const geminiKey = cfg.gemini_api_key || process.env.GEMINI_API_KEY || '';
      if (!geminiKey) {
        return NextResponse.json({ success: false, message: 'No Gemini API key is configured.' }, { status: 400 });
      }

      let modelsCount = 0;
      let httpCode = 0;
      let quotaStatus = 'unknown';
      let quotaMessage = '';

      try {
        const modelsRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(geminiKey)}`
        );
        if (modelsRes.ok) {
          const md = await modelsRes.json();
          modelsCount = Array.isArray(md.models) ? md.models.length : 0;
        }

        const testRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: 'Ping' }] }] }),
          }
        );
        httpCode = testRes.status;
        const bodyText = await testRes.text();
        if (testRes.ok) {
          quotaStatus = 'active_ok';
          quotaMessage = `Quota Active (HTTP 200). ${modelsCount} Gemini models available for this key.`;
        } else {
          let errMsg = `HTTP ${testRes.status}`;
          try {
            const parsed = JSON.parse(bodyText);
            errMsg = parsed?.error?.message || errMsg;
          } catch {}
          quotaStatus = testRes.status === 429 ? 'quota_exceeded' : 'error';
          quotaMessage = errMsg;
        }
      } catch (e: any) {
        quotaStatus = 'error';
        quotaMessage = e.message || 'Network error checking Gemini quota';
      }

      const lastQuotaCheck = {
        status: quotaStatus,
        httpCode,
        modelsCount,
        message: quotaMessage,
        checkedAt: new Date().toISOString(),
      };
      cfg.last_quota_check = lastQuotaCheck;
      await executeDb(
        `UPDATE ai_assistant_settings SET ai_provider_config_json = ? WHERE id = 1`,
        [JSON.stringify(cfg)]
      );

      return NextResponse.json({
        success: true,
        lastQuotaCheck,
        message: quotaMessage,
      });
    }

    if (action === 'update_suggestion_status') {
      await executeDb(`UPDATE ai_dev_suggestions SET status = ? WHERE id = ?`, [body.status || 'new', body.id]);
      return NextResponse.json({ success: true, message: 'Suggestion status updated.' });
    }

    if (action === 'toggle_kb_item') {
      await executeDb(`UPDATE ai_knowledge_base SET is_active = ? WHERE id = ?`, [body.is_active ? 1 : 0, body.id]);
      return NextResponse.json({ success: true, message: 'Knowledge Base entry updated.' });
    }

    if (action === 'delete_kb_item') {
      await executeDb(`UPDATE ai_knowledge_base SET deleted_at = NOW(), is_active = 0 WHERE id = ?`, [body.id]);
      return NextResponse.json({ success: true, message: 'Knowledge Base entry removed.' });
    }

    if (action === 'correct_transcript') {
      const { messageId, correctedText } = body;
      const existing: any[] = await queryDb(
        `SELECT original_transcript, corrected_transcript FROM ai_conversation_transcripts WHERE message_id = ? LIMIT 1`,
        [messageId]
      );
      if (existing.length === 0) {
        return NextResponse.json({ success: false, message: 'Transcript not found' }, { status: 404 });
      }
      await executeDb(
        `UPDATE ai_conversation_transcripts
         SET corrected_transcript = ?, corrected_by_user_id = ?, corrected_at = NOW()
         WHERE message_id = ?`,
        [correctedText, userId || null, messageId]
      );
      await logVoiceAudit({
        entityType: 'ai_conversation_transcripts',
        entityId: messageId,
        action: 'transcript_correction',
        performedByUserId: userId,
        oldData: existing[0],
        newData: { corrected_transcript: correctedText },
      });
      return NextResponse.json({
        success: true,
        message: 'Transcript correction saved (original preserved for audit integrity).',
      });
    }

    if (action === 'add_note') {
      const { sessionId, leadId, noteText } = body;
      if (!sessionId || !String(noteText || '').trim()) {
        return NextResponse.json({ success: false, message: 'Note text is required' }, { status: 400 });
      }
      await executeDb(
        `INSERT INTO ai_admin_notes (session_id, lead_id, admin_user_id, note_text) VALUES (?, ?, ?, ?)`,
        [sessionId, leadId || null, userId || null, String(noteText).trim()]
      );
      return NextResponse.json({ success: true, message: 'Admin note added.' });
    }

    if (action === 'update_lead') {
      const l = body.lead || {};
      await executeDb(
        `UPDATE ai_customer_leads
         SET visitor_name = ?, visitor_email = ?, visitor_phone = ?, company_name = ?,
             project_type = ?, lead_status = ?, follow_up_status = ?, budget_notes = ?
         WHERE id = ?`,
        [
          l.visitor_name || null,
          l.visitor_email || null,
          l.visitor_phone || null,
          l.company_name || null,
          l.project_type || null,
          l.lead_status || 'new',
          l.follow_up_status || 'pending',
          l.budget_notes || null,
          l.id,
        ]
      );
      await logVoiceAudit({
        entityType: 'ai_customer_leads',
        entityId: l.id,
        action: 'edit',
        performedByUserId: userId,
        newData: l,
      });
      return NextResponse.json({ success: true, message: 'Lead updated.' });
    }

    if (action === 'resend_email') {
      const { sessionId } = body;
      const result = await sendVoiceSessionEmailReport(sessionId, 'manual_resend', true);
      await logVoiceAudit({
        entityType: 'ai_email_reports',
        entityId: sessionId,
        action: 'resend_email',
        performedByUserId: userId,
        newData: result,
      });
      return NextResponse.json(result);
    }

    if (action === 'delete_session') {
      if (!isSuperAdmin(userRole)) {
        return NextResponse.json(
          { success: false, message: 'Only Super Admin can delete sessions.' },
          { status: 403 }
        );
      }
      const { sessionId } = body;
      const audios: any[] = await queryDb(
        `SELECT storage_path FROM ai_conversation_audio WHERE session_id = ?`,
        [sessionId]
      );
      for (const a of audios) {
        try {
          if (a.storage_path && fs.existsSync(a.storage_path)) {
            fs.unlinkSync(a.storage_path);
          }
        } catch {
          // ignore unlink error
        }
      }
      await executeDb(`DELETE FROM ai_visitor_sessions WHERE session_id = ?`, [sessionId]);
      await logVoiceAudit({
        entityType: 'ai_visitor_sessions',
        entityId: sessionId,
        action: 'delete',
        performedByUserId: userId,
      });
      return NextResponse.json({ success: true, message: 'Session and associated records deleted.' });
    }

    if (action === 'run_retention_cleanup') {
      const settingsRows: any[] = await queryDb(`SELECT audio_retention_days, conversation_retention_days FROM ai_assistant_settings LIMIT 1`);
      const audioDays = Number(settingsRows[0]?.audio_retention_days || 90);
      const convDays = Number(settingsRows[0]?.conversation_retention_days || 365);

      const expiredAudios: any[] = await queryDb(
        `SELECT id, storage_path FROM ai_conversation_audio WHERE retention_expires_at IS NOT NULL AND retention_expires_at < NOW()`
      );
      let audioFilesDeleted = 0;
      for (const a of expiredAudios) {
        try {
          if (a.storage_path && fs.existsSync(a.storage_path)) {
            fs.unlinkSync(a.storage_path);
            audioFilesDeleted++;
          }
        } catch {
          // ignore
        }
        await executeDb(`DELETE FROM ai_conversation_audio WHERE id = ?`, [a.id]);
      }

      const oldSessRes: any = await executeDb(
        `DELETE FROM ai_visitor_sessions WHERE session_start_at < DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [convDays]
      );

      await executeDb(
        `INSERT INTO ai_data_retention_logs (action_type, target_table, records_deleted_count, audio_files_deleted_count, executed_by)
         VALUES ('retention_cleanup', 'ai_visitor_sessions,ai_conversation_audio', ?, ?, ?)`,
        [Number(oldSessRes.affectedRows || 0), audioFilesDeleted, `user_${userId || 'admin'}`]
      );

      return NextResponse.json({
        success: true,
        message: `Retention cleanup complete (${audioDays}d audio / ${convDays}d sessions). Deleted ${audioFilesDeleted} audio files and ${oldSessRes.affectedRows || 0} expired sessions.`,
      });
    }

    return NextResponse.json({ success: false, message: `Unknown action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
