import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  Footer,
  PageNumber,
} from 'docx';

export interface VoiceReportDocxData {
  session: any;
  conversation: any | null;
  messages: any[];
  lead: any | null;
  requirements: any[];
  notes: any[];
}

export async function generateVoiceConversationDocx(data: VoiceReportDocxData): Promise<Buffer> {
  const { session, conversation, messages, lead, requirements, notes } = data;

  const infoRows: Array<[string, string]> = [
    ['Session ID', session?.session_id || 'N/A'],
    ['Visitor ID', session?.visitor_id || 'N/A'],
    ['Visitor Name', lead?.visitor_name || 'Not Provided'],
    ['Visitor Email', lead?.visitor_email || 'Not Provided'],
    ['Visitor Phone', lead?.visitor_phone || 'Not Provided'],
    ['Company', lead?.company_name || 'Not Provided'],
    ['Country / City', [session?.country, session?.region_state, session?.city].filter(Boolean).join(', ') || 'Unknown'],
    ['Device / Browser', [session?.device_type, session?.browser, session?.os].filter(Boolean).join(' / ') || 'Unknown'],
    ['Communication Type', String(session?.communication_type || 'text').toUpperCase()],
    ['Session Start', session?.session_start_at ? new Date(session.session_start_at).toLocaleString('en-IN') : 'N/A'],
    ['Session End', session?.session_end_at ? new Date(session.session_end_at).toLocaleString('en-IN') : 'Active / In Progress'],
    ['Duration (Seconds)', String(session?.duration_seconds || 0)],
    ['Consent Status', String(session?.consent_status || 'pending')],
    ['AI Detected Intent', conversation?.ai_intent || 'general_inquiry'],
  ];

  const metadataTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: infoRows.map(
      ([label, value]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 32, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: label, bold: true, size: 20, color: '0F172A' })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 68, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: String(value), size: 20, color: '334155' })],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const transcriptParagraphs: Paragraph[] = [];
  if (messages.length === 0) {
    transcriptParagraphs.push(
      new Paragraph({
        children: [new TextRun({ text: 'No conversation messages recorded in this session.', italics: true, size: 20 })],
      })
    );
  } else {
    for (const msg of messages) {
      const speaker = msg.sender === 'visitor' ? 'VISITOR' : 'XWS AI ASSISTANT';
      const speakerColor = msg.sender === 'visitor' ? '1D4ED8' : '047857';
      const ts = msg.message_timestamp ? new Date(msg.message_timestamp).toLocaleString('en-IN') : '';
      const modeTag = msg.message_type === 'voice' ? '[Voice]' : '[Text]';

      transcriptParagraphs.push(
        new Paragraph({
          spacing: { before: 160, after: 40 },
          children: [
            new TextRun({ text: `#${msg.sequence_number} ${speaker} ${modeTag} `, bold: true, color: speakerColor, size: 20 }),
            new TextRun({ text: `(${ts})`, color: '64748B', size: 18 }),
          ],
        }),
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: msg.corrected_transcript || msg.message_text || '',
              size: 21,
              color: '0F172A',
            }),
          ],
        })
      );
    }
  }

  const requirementParagraphs: Paragraph[] = [];
  if (requirements.length === 0 && !conversation?.requirement_summary) {
    requirementParagraphs.push(
      new Paragraph({
        children: [new TextRun({ text: 'No structured requirements captured.', italics: true, size: 20 })],
      })
    );
  } else {
    if (conversation?.requirement_summary) {
      requirementParagraphs.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: conversation.requirement_summary, size: 21 })],
        })
      );
    }
    for (const req of requirements) {
      requirementParagraphs.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: `• ${req.requirement_summary}`, size: 20 }),
          ],
        })
      );
    }
  }

  const noteParagraphs: Paragraph[] =
    notes.length === 0
      ? [
          new Paragraph({
            children: [new TextRun({ text: 'No admin notes added yet.', italics: true, size: 20 })],
          }),
        ]
      : notes.map(
          (n) =>
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({
                  text: `• [${new Date(n.created_at).toLocaleString('en-IN')}] ${n.note_text}`,
                  size: 20,
                }),
              ],
            })
        );

  const doc = new Document({
    sections: [
      {
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Xpert Web Solution | www.xpertwebsolution.com | Page ',
                    size: 16,
                    color: '64748B',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: 'XPERT WEB SOLUTION',
                bold: true,
                size: 32,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'AI Voice & Customer Communication Report | Smart Web & AI Innovation',
                size: 20,
                color: '0369A1',
              }),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 120, after: 120 },
            children: [new TextRun({ text: '1. Session & Visitor Information', bold: true, size: 24 })],
          }),
          metadataTable,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 },
            children: [new TextRun({ text: '2. Customer Requirements & AI Intent', bold: true, size: 24 })],
          }),
          ...requirementParagraphs,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 },
            children: [new TextRun({ text: '3. Chronological Conversation Transcript', bold: true, size: 24 })],
          }),
          ...transcriptParagraphs,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 },
            children: [new TextRun({ text: '4. Admin & Follow-Up Notes', bold: true, size: 24 })],
          }),
          ...noteParagraphs,
          new Paragraph({
            spacing: { before: 300 },
            children: [
              new TextRun({
                text: `Report Generated At: ${new Date().toLocaleString('en-IN')} IST`,
                italics: true,
                size: 18,
                color: '64748B',
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
