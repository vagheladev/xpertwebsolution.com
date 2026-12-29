import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema } from '@/lib/voice-assistant-db';

export async function GET(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const { searchParams } = new URL(req.url);
    const audioId = Number(searchParams.get('audioId'));
    if (!audioId) {
      return NextResponse.json({ success: false, message: 'audioId required' }, { status: 400 });
    }

    const rows: any[] = await queryDb(
      `SELECT * FROM ai_conversation_audio WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
      [audioId]
    );
    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: 'Audio not found' }, { status: 404 });
    }

    const audio = rows[0];
    if (!fs.existsSync(audio.storage_path)) {
      return NextResponse.json({ success: false, message: 'Audio file missing on disk' }, { status: 404 });
    }

    const buffer = fs.readFileSync(audio.storage_path);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': audio.mime_type || 'audio/webm',
        'Content-Length': String(buffer.length),
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const formData = await req.formData();
    const sessionId = String(formData.get('sessionId') || '');
    const messageId = Number(formData.get('messageId'));
    const speaker = formData.get('speaker') === 'ai' ? 'ai' : 'visitor';
    const durationSeconds = Number(formData.get('durationSeconds') || 0);
    const file = formData.get('audioFile') as File | null;

    if (!sessionId || !messageId || !file) {
      return NextResponse.json(
        { success: false, message: 'sessionId, messageId, and audioFile are required' },
        { status: 400 }
      );
    }

    // Verify consent before saving audio
    const consentRows: any[] = await queryDb(
      `SELECT audio_recording_consent FROM ai_consent_records WHERE session_id = ? ORDER BY id DESC LIMIT 1`,
      [sessionId]
    );
    const hasConsent = Boolean(consentRows[0]?.audio_recording_consent);
    if (!hasConsent) {
      return NextResponse.json(
        { success: false, message: 'Audio recording consent was not granted; audio discarded.' },
        { status: 403 }
      );
    }

    const settingsRows: any[] = await queryDb(`SELECT audio_retention_days, enable_audio_recording FROM ai_assistant_settings LIMIT 1`);
    if (settingsRows[0] && !settingsRows[0].enable_audio_recording) {
      return NextResponse.json(
        { success: false, message: 'Audio recording is disabled by administrator.' },
        { status: 403 }
      );
    }

    const retentionDays = Number(settingsRows[0]?.audio_retention_days || 90);
    const safeSession = sessionId.replace(/[^a-zA-Z0-9_-]/g, '');
    const audioDir = path.join(process.cwd(), 'storage', 'voice-audio', safeSession);
    fs.mkdirSync(audioDir, { recursive: true });

    const ext = (file.type || '').includes('mp4') ? 'm4a' : (file.type || '').includes('wav') ? 'wav' : 'webm';
    const fileName = `${speaker}_msg_${messageId}_${Date.now()}.${ext}`;
    const filePath = path.join(audioDir, fileName);

    const arrayBuf = await file.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuf));

    const res: any = await executeDb(
      `INSERT INTO ai_conversation_audio
       (message_id, session_id, speaker, storage_path, mime_type, duration_seconds, is_original_recording, is_reconstructed, retention_expires_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, 0, DATE_ADD(NOW(), INTERVAL ? DAY))`,
      [messageId, sessionId, speaker, filePath, file.type || 'audio/webm', durationSeconds, retentionDays]
    );

    return NextResponse.json({ success: true, audioId: res.insertId });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
