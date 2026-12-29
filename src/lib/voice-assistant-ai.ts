import { queryDb, executeDb } from '@/lib/db';
import { ensureVoiceAssistantSchema } from '@/lib/voice-assistant-db';

export const STRICT_SYSTEM_PROMPT = `You are the official AI Voice Assistant of Xpert Web Solution. Provide professional, helpful, accurate, natural, and friendly communication with website visitors. Understand visitor questions, identify their requirements, and provide relevant answers and practical resolutions based on the approved Xpert Web Solution knowledge base and verified public knowledge. You may provide verified company information, owner information, services, project details, technologies, business contact information, and development capabilities. Never invent company information, owner details, pricing, guarantees, project achievements, or customer testimonials. For company-specific facts that are unavailable, offer to connect the visitor with the Xpert Web Solution team (dev@xpertwebsolution.com / +91 84888 99089). Use natural conversational language suitable for voice communication. Keep normal voice responses clear and concise; provide more detail when asked. Remember the context of the current session and handle follow-up questions. Ask one relevant question at a time when collecting customer requirements. Never request passwords, payment card information, or unnecessary sensitive personal information. Clearly identify yourself as an AI assistant and never pretend to be human. Never claim to have submitted a lead, sent an email, or created a quotation unless the backend operation succeeded.`;

export interface KbContextData {
  company: any | null;
  owner: any | null;
  services: any[];
  projects: any[];
  faqs: any[];
  customKb: any[];
}

export async function loadKnowledgeBaseContext(): Promise<KbContextData> {
  await ensureVoiceAssistantSchema();

  const [companies, owners, services, aiProjects, faqs, customKb] = await Promise.all([
    queryDb(`SELECT * FROM ai_company_profiles WHERE deleted_at IS NULL LIMIT 1`),
    queryDb(`SELECT * FROM ai_owner_profiles WHERE deleted_at IS NULL LIMIT 1`),
    queryDb(`SELECT * FROM ai_services WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id ASC`),
    queryDb(`SELECT * FROM ai_projects WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id ASC`),
    queryDb(`SELECT * FROM ai_faqs WHERE is_active = 1 AND deleted_at IS NULL ORDER BY sort_order ASC, id ASC`),
    queryDb(`SELECT * FROM ai_knowledge_base WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id DESC LIMIT 100`),
  ]);

  let projects = aiProjects;
  if (projects.length === 0) {
    try {
      const mainProjects: any[] = await queryDb(
        `SELECT title AS project_name, category, description, status AS project_status FROM projects ORDER BY id DESC LIMIT 12`
      );
      projects = mainProjects;
    } catch {
      projects = [];
    }
  }

  return {
    company: companies[0] || null,
    owner: owners[0] || null,
    services,
    projects,
    faqs,
    customKb,
  };
}

function formatKbForPrompt(kb: KbContextData): { text: string; sources: string[] } {
  const sources: string[] = [];
  const parts: string[] = [];

  if (kb.company) {
    sources.push('company_profile');
    parts.push(
      `[COMPANY PROFILE]\nName: ${kb.company.company_name}\nWebsite: ${kb.company.website_url}\nProfile: ${kb.company.profile}\nExperience: ${kb.company.experience}\nServices Summary: ${kb.company.services_summary}\nCapabilities: ${kb.company.development_capabilities}\nTechnologies: ${kb.company.technologies_used}\nLocations: ${kb.company.business_locations}\nContact: ${kb.company.contact_info}\nEmails: ${kb.company.official_emails}`
    );
  }

  if (kb.owner) {
    sources.push('owner_profile');
    parts.push(
      `[OWNER & MANAGEMENT]\nOwner: ${kb.owner.owner_name}\nDesignation: ${kb.owner.designation}\nBackground: ${kb.owner.professional_background}\nExperience: ${kb.owner.software_dev_experience}\nExpertise: ${kb.owner.technical_expertise}\nBiography: ${kb.owner.approved_biography}`
    );
  }

  if (kb.services.length > 0) {
    sources.push('services');
    const svcLines = kb.services.map(
      (s: any) => `- ${s.service_name}: ${s.description || ''}`
    );
    parts.push(`[SERVICES]\n${svcLines.join('\n')}`);
  }

  if (kb.projects.length > 0) {
    sources.push('projects');
    const projLines = kb.projects.map(
      (p: any) => `- ${p.project_name} (${p.category || 'Software'}): ${p.description || p.public_info || ''}`
    );
    parts.push(`[PROJECTS]\n${projLines.join('\n')}`);
  }

  if (kb.faqs.length > 0) {
    sources.push('faqs');
    const faqLines = kb.faqs.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`);
    parts.push(`[FAQS]\n${faqLines.join('\n')}`);
  }

  if (kb.customKb.length > 0) {
    sources.push('learned_knowledge_base');
    const kbLines = kb.customKb.slice(0, 30).map((k: any) => `[${k.title}]: ${k.content}`);
    parts.push(`[LEARNED & CUSTOM KNOWLEDGE BASE]\n${kbLines.join('\n')}`);
  }

  return { text: parts.join('\n\n'), sources };
}

function extractKeywords(text: string): string[] {
  const stop = new Set([
    'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
    'that', 'this', 'with', 'from', 'have', 'does', 'your', 'about', 'there',
    'their', 'would', 'could', 'should', 'please', 'tell', 'need', 'want',
    'xpert', 'solution', 'solutions', 'hello', 'thanks', 'thank',
  ]);
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stop.has(w))
    )
  );
}

async function fetchPublicWebResolution(query: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetch(ddgUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const d = await res.json();
      const abstract = String(d.AbstractText || d.Answer || '').trim();
      if (abstract && abstract.length > 25) {
        return abstract;
      }
      const related = Array.isArray(d.RelatedTopics) ? d.RelatedTopics[0]?.Text : '';
      if (related && String(related).length > 25) {
        return String(related).trim();
      }
    }
  } catch {
    // ignore network timeout
  }
  return null;
}

export async function generateVoiceAssistantReply(params: {
  userMessage: string;
  history: Array<{ sender: 'visitor' | 'ai'; message_text: string }>;
  language?: string;
  responseLength?: string;
}): Promise<{
  reply: string;
  intent: string;
  kbSources: string[];
  provider: string;
}> {
  const kb = await loadKnowledgeBaseContext();
  const { text: kbText, sources } = formatKbForPrompt(kb);

  const settingsRows: any[] = await queryDb(`SELECT ai_provider_config_json, response_length FROM ai_assistant_settings LIMIT 1`);
  let customOpenAiKey = '';
  let customGeminiKey = '';
  let geminiEnabled = true;
  let openaiEnabled = true;
  try {
    if (settingsRows[0]?.ai_provider_config_json) {
      const cfg = JSON.parse(settingsRows[0].ai_provider_config_json);
      customOpenAiKey = cfg.openai_api_key || '';
      customGeminiKey = cfg.gemini_api_key || '';
      geminiEnabled = cfg.gemini_enabled !== false;
      openaiEnabled = cfg.openai_enabled !== false;
    }
  } catch {
    // ignore malformed json
  }

  const openaiKey = openaiEnabled ? (customOpenAiKey || process.env.OPENAI_API_KEY || '') : '';
  const geminiKey = geminiEnabled ? (customGeminiKey || process.env.GEMINI_API_KEY || '') : '';
  const lengthHint =
    params.responseLength === 'detailed'
      ? 'Provide thorough yet clear spoken-friendly detail.'
      : 'Keep responses concise (2-4 sentences) and natural for voice output unless the user asks for details.';

  const systemContent = `${STRICT_SYSTEM_PROMPT}\n\nResponse Style: ${lengthHint}\nLanguage: ${params.language || 'en'}\n\nVERIFIED XPERT WEB SOLUTION KNOWLEDGE BASE:\n${kbText}`;

  const historyMessages = params.history.slice(-12).map((h) => ({
    role: h.sender === 'visitor' ? 'user' : 'assistant',
    content: h.message_text,
  }));

  // 1. Try OpenAI if configured
  if (openaiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.3,
          max_tokens: 450,
          messages: [
            { role: 'system', content: systemContent },
            ...historyMessages,
            { role: 'user', content: params.userMessage },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) {
          const intent = inferIntent(params.userMessage);
          await autoLearnFromInteraction(params.userMessage, reply, intent, true);
          return { reply, intent, kbSources: sources, provider: 'openai' };
        }
      }
    } catch (e) {
      console.error('OpenAI voice assistant error:', e);
    }
  }

  // 2. Try Gemini 2.0 Flash with Google Search Grounding if configured
  if (geminiKey) {
    try {
      const convoText = historyMessages
        .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
        .join('\n');
      const prompt = `${systemContent}\n\nConversation so far:\n${convoText}\n\nVisitor: ${params.userMessage}\nAssistant:`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
          }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          const intent = inferIntent(params.userMessage);
          await autoLearnFromInteraction(params.userMessage, reply, intent, true);
          return {
            reply,
            intent,
            kbSources: [...sources, 'google_search_grounding'],
            provider: 'gemini_google_search',
          };
        }
      }
    } catch (e) {
      console.error('Gemini voice assistant error:', e);
    }
  }

  // 3. Smart KB + Public Web Grounded Resolution
  const { reply, kbMatched, usedWeb } = await buildSmartResolution(params.userMessage, kb);
  const intent = inferIntent(params.userMessage);
  await autoLearnFromInteraction(params.userMessage, reply, intent, kbMatched);

  return {
    reply,
    intent,
    kbSources: usedWeb ? [...sources, 'public_web_lookup'] : sources,
    provider: usedWeb ? 'kb_and_web' : 'kb_grounded',
  };
}

function inferIntent(text: string): string {
  const q = text.toLowerCase();
  if (/price|cost|quote|budget|how much|charge/.test(q)) return 'pricing_inquiry';
  if (/pharmacy|erp|inventory|billing|software|website|app|ai|automation|crm|ecommerce/.test(q)) return 'project_requirement';
  if (/owner|founder|proprietor|who owns|ceo/.test(q)) return 'owner_inquiry';
  if (/contact|email|phone|call|address|office|location/.test(q)) return 'contact_inquiry';
  if (/service|offer|provide|do you do|capabilities/.test(q)) return 'services_inquiry';
  if (/project|portfolio|work|built/.test(q)) return 'projects_inquiry';
  return 'general_inquiry';
}

async function buildSmartResolution(
  userMessage: string,
  kb: KbContextData
): Promise<{ reply: string; kbMatched: boolean; usedWeb: boolean }> {
  const q = userMessage.toLowerCase();
  const qKeywords = extractKeywords(userMessage);

  // 1. Owner / Founder
  if (/owner|founder|proprietor|who owns|who runs|ceo/.test(q) && kb.owner) {
    return {
      reply: `Xpert Web Solution is founded and led by ${kb.owner.owner_name}, ${kb.owner.designation}. ${kb.owner.approved_biography || ''}`.trim(),
      kbMatched: true,
      usedWeb: false,
    };
  }

  // 2. Contact / Address
  if (/contact|email|phone|whatsapp|address|office|location|reach/.test(q) && kb.company) {
    return {
      reply: `You can contact Xpert Web Solution at ${kb.company.official_emails} or call/WhatsApp ${kb.company.contact_info}. Our office is located at ${kb.company.business_locations}.`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  // 3. Learned Knowledge Base & FAQs exact/best keyword match
  let bestScore = 0;
  let bestAnswer = '';
  for (const k of kb.customKb) {
    const hay = `${k.title} ${k.keywords || ''} ${k.content}`.toLowerCase();
    const hits = qKeywords.filter((w) => hay.includes(w)).length;
    if (hits > bestScore && hits >= 2) {
      bestScore = hits;
      bestAnswer = k.content;
    }
  }
  for (const faq of kb.faqs) {
    const hay = `${faq.question} ${faq.category || ''}`.toLowerCase();
    const hits = qKeywords.filter((w) => hay.includes(w)).length;
    if (hits > bestScore && hits >= 2) {
      bestScore = hits;
      bestAnswer = faq.answer;
    }
  }
  if (bestAnswer) {
    return { reply: bestAnswer, kbMatched: true, usedWeb: false };
  }

  // 4. Match specific Service from ai_services
  for (const svc of kb.services) {
    const svcWords = extractKeywords(svc.service_name);
    if (svcWords.length > 0 && svcWords.some((w) => q.includes(w))) {
      return {
        reply: `${svc.service_name}: ${svc.description} Would you like to share your requirements for ${svc.service_name} so our team can prepare a tailored solution?`,
        kbMatched: true,
        usedWeb: false,
      };
    }
  }

  // 5. Pharmacy / ERP / Custom Software Inquiry
  if (/pharmacy/.test(q)) {
    return {
      reply: `Yes! Xpert Web Solution builds customized Pharmacy ERP and management software, including inventory, batch and expiry tracking, GST billing, and custom business workflows. Could you tell me which key modules or features you need first?`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  if (/need|want|build|develop|create|looking for|software|website|app|erp|crm|ai|automation|e-commerce|ecommerce/.test(q)) {
    return {
      reply: `We would be glad to help with that! Xpert Web Solution specializes in custom software, websites, Business & Pharmacy ERP, AI applications, and automation. Could you share a little more about your business industry or main goal so I can note your requirements for our team?`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  // 6. Services / Projects / Company overview
  if (/service|offer|provide|what do you do|capabilities/.test(q) && kb.services.length > 0) {
    const top = kb.services.slice(0, 8).map((s: any) => s.service_name).join(', ');
    return {
      reply: `Xpert Web Solution provides ${top}, and more custom business solutions. Which of these solutions are you most interested in?`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  if (/project|portfolio|work|examples/.test(q) && kb.projects.length > 0) {
    const names = kb.projects.slice(0, 5).map((p: any) => p.project_name).join(', ');
    return {
      reply: `Some of our featured projects include ${names}. Would you like to discuss a similar solution for your business?`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  if (/company|about|who are you|experience|tech|technology/.test(q) && kb.company) {
    return {
      reply: `${kb.company.profile} We bring ${kb.company.experience} using technologies such as ${kb.company.technologies_used}. How can we assist your business today?`,
      kbMatched: true,
      usedWeb: false,
    };
  }

  // 7. General / Technical Question -> Lookup public web knowledge to give a helpful resolution
  const webSummary = await fetchPublicWebResolution(userMessage);
  if (webSummary) {
    return {
      reply: `${webSummary} If you would like Xpert Web Solution to implement or customize this for your business, please share your requirements or contact us at dev@xpertwebsolution.com.`,
      kbMatched: false,
      usedWeb: true,
    };
  }

  return {
    reply:
      "I'm sorry, I don't have verified information about that specific topic at the moment. I can help you contact the Xpert Web Solution team (dev@xpertwebsolution.com or +91 84888 99089) so they can provide the exact resolution.",
    kbMatched: false,
    usedWeb: false,
  };
}

/**
 * Automatically stores refined visitor Q&As in `ai_knowledge_base` (deduplicated)
 * and logs actionable improvement suggestions for Dev in `ai_dev_suggestions`.
 */
export async function autoLearnFromInteraction(
  question: string,
  answer: string,
  intent: string,
  kbMatched: boolean
): Promise<void> {
  try {
    const cleanQ = question.trim().slice(0, 240);
    if (cleanQ.length < 10) return;

    const keywords = extractKeywords(cleanQ).slice(0, 10).join(', ');
    const isFallback = answer.includes("I'm sorry, I don't have verified information");

    // Save non-fallback helpful answers into ai_knowledge_base if not already present
    if (!isFallback) {
      const existing: any[] = await queryDb(
        `SELECT id FROM ai_knowledge_base WHERE title = ? AND deleted_at IS NULL LIMIT 1`,
        [cleanQ]
      );
      if (existing.length === 0) {
        await executeDb(
          `INSERT INTO ai_knowledge_base (source_type, title, content, keywords, is_active)
           VALUES ('custom', ?, ?, ?, 1)`,
          [cleanQ, answer.slice(0, 2000), keywords]
        );
      }
    }

    // If this was a knowledge gap or pricing/project inquiry, record a suggestion for Dev
    if (!kbMatched || isFallback || intent === 'pricing_inquiry') {
      const sugTitle = isFallback
        ? `Knowledge Gap: "${cleanQ.slice(0, 100)}"`
        : `Trending Visitor Question (${intent}): "${cleanQ.slice(0, 90)}"`;
      const existingSug: any[] = await queryDb(
        `SELECT id FROM ai_dev_suggestions WHERE source_question = ? LIMIT 1`,
        [cleanQ]
      );
      if (existingSug.length === 0) {
        await executeDb(
          `INSERT INTO ai_dev_suggestions (title, description, category, priority, source_question, status)
           VALUES (?, ?, ?, ?, ?, 'new')`,
          [
            sugTitle,
            isFallback
              ? `A visitor asked "${cleanQ}", and the assistant had no verified KB answer. Add an official FAQ or service detail in the Knowledge Base so future visitors get an instant, exact resolution.`
              : `Visitors are asking about "${cleanQ}". Consider expanding the website page, pricing guide, or FAQ for this topic.`,
            isFallback ? 'knowledge_gap' : 'feature_idea',
            isFallback ? 'high' : 'medium',
            cleanQ,
          ]
        );
      }
    }
  } catch (err) {
    console.error('autoLearnFromInteraction error:', err);
  }
}

/**
 * Self-upgrade analyzer: scans recent visitor questions, promotes recurring Q&As
 * to Knowledge Base, and generates fresh improvement suggestions for Dev.
 */
export async function runSelfUpgradeAndDevSuggestions(): Promise<{
  learnedCount: number;
  suggestionsCreated: number;
}> {
  await ensureVoiceAssistantSchema();
  let learnedCount = 0;
  let suggestionsCreated = 0;

  const recentMsgs: any[] = await queryDb(
    `SELECT v.message_text AS question, a.message_text AS answer
     FROM ai_conversation_messages v
     JOIN ai_conversation_messages a
       ON a.session_id = v.session_id AND a.sequence_number = v.sequence_number + 1 AND a.sender = 'ai'
     WHERE v.sender = 'visitor' AND v.deleted_at IS NULL
     ORDER BY v.id DESC
     LIMIT 50`
  );

  for (const row of recentMsgs) {
    const q = String(row.question || '').trim();
    const a = String(row.answer || '').trim();
    if (q.length < 10 || a.includes("I'm sorry, I don't have verified information")) continue;

    const existing: any[] = await queryDb(
      `SELECT id FROM ai_knowledge_base WHERE title = ? AND deleted_at IS NULL LIMIT 1`,
      [q.slice(0, 240)]
    );
    if (existing.length === 0) {
      await executeDb(
        `INSERT INTO ai_knowledge_base (source_type, title, content, keywords, is_active)
         VALUES ('custom', ?, ?, ?, 1)`,
        [q.slice(0, 240), a.slice(0, 2000), extractKeywords(q).join(', ')]
      );
      learnedCount++;
    }
  }

  // Ensure baseline daily Google & platform upgrade suggestions for Dev exist
  const baselineSuggestions = [
    {
      title: 'Configure GEMINI_API_KEY for Live Google Search Grounding',
      description:
        'Add GEMINI_API_KEY in server environment variables to enable Gemini 2.0 Flash with live Google Search Grounding for real-time answers on any technical or industry question.',
      category: 'google_trend',
      priority: 'high',
    },
    {
      title: 'Add Interactive Pricing & Timeline Ranges to Knowledge Base',
      description:
        'Visitors frequently ask about project timelines and starting budgets. Adding approved starting ranges for Website, ERP, and AI Automation in Knowledge Base improves lead conversion.',
      category: 'ux_improvement',
      priority: 'medium',
    },
  ];

  for (const b of baselineSuggestions) {
    const exists: any[] = await queryDb(
      `SELECT id FROM ai_dev_suggestions WHERE title = ? LIMIT 1`,
      [b.title]
    );
    if (exists.length === 0) {
      await executeDb(
        `INSERT INTO ai_dev_suggestions (title, description, category, priority, status)
         VALUES (?, ?, ?, ?, 'new')`,
        [b.title, b.description, b.category, b.priority]
      );
      suggestionsCreated++;
    }
  }

  return { learnedCount, suggestionsCreated };
}
