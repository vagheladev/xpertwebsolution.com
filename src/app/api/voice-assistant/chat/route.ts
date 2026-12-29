import { NextResponse } from 'next/server';
import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema } from '@/lib/voice-assistant-db';
import { generateVoiceAssistantReply } from '@/lib/voice-assistant-ai';

export async function POST(req: Request) {
  try {
    await ensureVoiceAssistantSchema();
    const body = await req.json();
    const { sessionId, message, messageType = 'text', language = 'en' } = body;

    if (!sessionId || !String(message || '').trim()) {
      return NextResponse.json(
        { success: false, message: 'sessionId and message are required' },
        { status: 400 }
      );
    }

    const cleanMessage = String(message).trim();
    const msgType: 'voice' | 'text' = messageType === 'voice' ? 'voice' : 'text';

    const convRows: any[] = await queryDb(
      `SELECT id FROM ai_conversations WHERE session_id = ? LIMIT 1`,
      [sessionId]
    );
    if (convRows.length === 0) {
      return NextResponse.json({ success: false, message: 'Session conversation not found' }, { status: 404 });
    }
    const conversationId = convRows[0].id;

    const historyRows: any[] = await queryDb(
      `SELECT sender, message_text, sequence_number, message_type
       FROM ai_conversation_messages
       WHERE session_id = ? AND deleted_at IS NULL
       ORDER BY sequence_number ASC`,
      [sessionId]
    );

    const nextSeq = (historyRows[historyRows.length - 1]?.sequence_number || 0) + 1;

    // Store visitor message
    const visitorMsgRes: any = await executeDb(
      `INSERT INTO ai_conversation_messages
       (conversation_id, session_id, sequence_number, sender, message_type, message_text)
       VALUES (?, ?, ?, 'visitor', ?, ?)`,
      [conversationId, sessionId, nextSeq, msgType, cleanMessage]
    );
    const visitorMessageId = visitorMsgRes.insertId;

    await executeDb(
      `INSERT INTO ai_conversation_transcripts (message_id, session_id, original_transcript)
       VALUES (?, ?, ?)`,
      [visitorMessageId, sessionId, cleanMessage]
    );

    // Generate AI reply grounded in verified KB
    const aiResult = await generateVoiceAssistantReply({
      userMessage: cleanMessage,
      history: historyRows.map((h) => ({
        sender: h.sender,
        message_text: h.message_text,
      })),
      language,
    });

    const aiSeq = nextSeq + 1;
    const aiMsgRes: any = await executeDb(
      `INSERT INTO ai_conversation_messages
       (conversation_id, session_id, sequence_number, sender, message_type, message_text, kb_source_references_json)
       VALUES (?, ?, ?, 'ai', ?, ?, ?)`,
      [
        conversationId,
        sessionId,
        aiSeq,
        msgType,
        aiResult.reply,
        JSON.stringify(aiResult.kbSources),
      ]
    );
    const aiMessageId = aiMsgRes.insertId;

    await executeDb(
      `INSERT INTO ai_conversation_transcripts (message_id, session_id, original_transcript)
       VALUES (?, ?, ?)`,
      [aiMessageId, sessionId, aiResult.reply]
    );

    // Update session & conversation metadata
    const hadVoice = msgType === 'voice' || historyRows.some((h) => h.message_type === 'voice');
    const hadText = msgType === 'text' || historyRows.some((h) => h.message_type === 'text');
    const commType = hadVoice && hadText ? 'mixed' : hadVoice ? 'voice' : 'text';

    await executeDb(
      `UPDATE ai_visitor_sessions
       SET communication_type = ?, last_activity_at = NOW(),
           duration_seconds = GREATEST(0, TIMESTAMPDIFF(SECOND, session_start_at, NOW()))
       WHERE session_id = ?`,
      [commType, sessionId]
    );

    await executeDb(
      `UPDATE ai_conversations
       SET ai_intent = ?,
           total_visitor_messages = total_visitor_messages + 1,
           total_ai_responses = total_ai_responses + 1
       WHERE id = ?`,
      [aiResult.intent, conversationId]
    );

    return NextResponse.json({
      success: true,
      reply: aiResult.reply,
      intent: aiResult.intent,
      provider: aiResult.provider,
      kbSources: aiResult.kbSources,
      visitorMessageId,
      aiMessageId,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
