import { NextResponse } from 'next/server';
import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema, generateVoiceSessionId } from '@/lib/voice-assistant-db';
import { sendVoiceSessionEmailReport } from '@/lib/voice-assistant-mailer';

function parseUserAgent(ua: string) {
  let browser = 'Unknown';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Safari';

  let os = 'Unknown';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) os = 'iOS';
  else if (/Mac OS/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  const deviceType = /Mobile|Android|iPhone/i.test(ua)
    ? 'mobile'
    : /iPad|Tablet/i.test(ua)
    ? 'tablet'
    : 'desktop';

  return { browser, os, deviceType };
}

async function lookupApproxGeo(ip: string): Promise<{ country: string | null; region: string | null; city: string | null }> {
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
    return { country: 'Localhost', region: 'Development', city: 'Local' };
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const d = await res.json();
      return {
        country: d.country_name || null,
        region: d.region || null,
        city: d.city || null,
      };
    }
  } catch {
    // non-fatal
  }
  return { country: null, region: null, city: null };
}

export async function GET() {
  try {
    await ensureVoiceAssistantSchema();
    const rows: any[] = await queryDb(
      `SELECT ai_enabled, voice_enabled, text_enabled, auto_welcome_display, auto_audio_after_interaction,
              welcome_message, welcome_voice, ai_voice_selection, ai_voice_speed, ai_voice_pitch,
              default_language, supported_languages_json, response_length, response_tone,
              enable_lead_collection, enable_audio_recording, enable_transcript_storage, session_timeout_minutes
       FROM ai_assistant_settings LIMIT 1`
    );
    return NextResponse.json({ success: true, settings: rows[0] || null });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const body = await req.json();
    const { action } = body;

    if (action === 'start') {
      const visitorId = String(body.visitorId || `VIS-${Date.now()}`);
      const entryPage = String(body.entryPage || '/');
      const referrerUrl = String(body.referrerUrl || '');
      const language = String(body.language || 'en');
      const communicationType = ['voice', 'text', 'mixed'].includes(body.communicationType)
        ? body.communicationType
        : 'text';

      const ua = req.headers.get('user-agent') || '';
      const { browser, os, deviceType } = parseUserAgent(ua);
      const forwarded = req.headers.get('x-forwarded-for') || '';
      const ip = forwarded.split(',')[0]?.trim() || '127.0.0.1';
      const geo = await lookupApproxGeo(ip);

      const sessionId = await generateVoiceSessionId();

      await executeDb(
        `INSERT INTO ai_visitor_sessions
         (session_id, visitor_id, ip_address, country, region_state, city, browser, os, device_type,
          entry_page, pages_visited_json, referrer_url, visitor_language, communication_type, consent_status, session_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'active')`,
        [
          sessionId,
          visitorId,
          ip,
          geo.country,
          geo.region,
          geo.city,
          browser,
          os,
          deviceType,
          entryPage,
          JSON.stringify([entryPage]),
          referrerUrl || null,
          language,
          communicationType,
        ]
      );

      const convRes: any = await executeDb(
        `INSERT INTO ai_conversations (session_id, visitor_id, language, status) VALUES (?, ?, ?, 'active')`,
        [sessionId, visitorId, language]
      );

      return NextResponse.json({
        success: true,
        sessionId,
        conversationId: convRes.insertId,
      });
    }

    if (action === 'consent') {
      const { sessionId, visitorId, transcriptConsent, audioConsent, leadConsent } = body;
      if (!sessionId) {
        return NextResponse.json({ success: false, message: 'sessionId required' }, { status: 400 });
      }
      const forwarded = req.headers.get('x-forwarded-for') || '';
      const ip = forwarded.split(',')[0]?.trim() || '127.0.0.1';

      await executeDb(
        `INSERT INTO ai_consent_records
         (session_id, visitor_id, transcript_storage_consent, audio_recording_consent, lead_submission_consent, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          sessionId,
          String(visitorId || 'anonymous'),
          transcriptConsent ? 1 : 0,
          audioConsent ? 1 : 0,
          leadConsent ? 1 : 0,
          ip,
        ]
      );

      const consentLabel = audioConsent
        ? 'full_voice_and_transcript'
        : transcriptConsent
        ? 'transcript_only'
        : 'declined';

      await executeDb(`UPDATE ai_visitor_sessions SET consent_status = ? WHERE session_id = ?`, [
        consentLabel,
        sessionId,
      ]);

      return NextResponse.json({ success: true, consentStatus: consentLabel });
    }

    if (action === 'end') {
      const { sessionId } = body;
      if (!sessionId) {
        return NextResponse.json({ success: false, message: 'sessionId required' }, { status: 400 });
      }

      await executeDb(
        `UPDATE ai_visitor_sessions
         SET session_end_at = NOW(),
             last_activity_at = NOW(),
             duration_seconds = GREATEST(0, TIMESTAMPDIFF(SECOND, session_start_at, NOW())),
             session_status = 'completed'
         WHERE session_id = ?`,
        [sessionId]
      );
      await executeDb(`UPDATE ai_conversations SET status = 'completed' WHERE session_id = ?`, [sessionId]);

      // Trigger automated email report (fire-and-forget or await safely)
      let emailResult: any = null;
      try {
        emailResult = await sendVoiceSessionEmailReport(sessionId, 'session_end', false);
      } catch (e: any) {
        emailResult = { success: false, message: e.message };
      }

      return NextResponse.json({ success: true, emailResult });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
