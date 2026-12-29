import { queryDb } from '@/lib/db';
import { ensureVoiceAssistantSchema } from '@/lib/voice-assistant-db';

export const STRICT_SYSTEM_PROMPT = `You are the official AI Voice Assistant of Xpert Web Solution. Provide professional, helpful, accurate, natural, and friendly communication with website visitors. Understand visitor questions, identify their requirements, and provide relevant answers based on the approved Xpert Web Solution knowledge base. You may provide verified company information, owner information, services, project details, technologies, business contact information, and development capabilities. Never invent company information, owner details, pricing, guarantees, project achievements, or customer testimonials. If information is unavailable, respond: 'I'm sorry, I don't have verified information about that at the moment. I can help you contact the Xpert Web Solution team so they can provide the correct information.' Use natural conversational language suitable for voice communication. Keep normal voice responses short and clear; provide more detail when asked. Remember the context of the current session and handle follow-up questions. Ask one relevant question at a time when collecting customer requirements. Never request passwords, payment card information, or unnecessary sensitive personal information. Clearly identify yourself as an AI assistant and never pretend to be human. Never claim to have submitted a lead, sent an email, or created a quotation unless the backend operation succeeded.`;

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
    queryDb(`SELECT * FROM ai_knowledge_base WHERE is_active = 1 AND deleted_at IS NULL ORDER BY id ASC`),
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
    sources.push('custom_knowledge_base');
    const kbLines = kb.customKb.map((k: any) => `[${k.title}]: ${k.content}`);
    parts.push(`[ADDITIONAL KNOWLEDGE BASE]\n${kbLines.join('\n')}`);
  }

  return { text: parts.join('\n\n'), sources };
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
  try {
    if (settingsRows[0]?.ai_provider_config_json) {
      const cfg = JSON.parse(settingsRows[0].ai_provider_config_json);
      customOpenAiKey = cfg.openai_api_key || '';
      customGeminiKey = cfg.gemini_api_key || '';
    }
  } catch {
    // ignore malformed json
  }

  const openaiKey = customOpenAiKey || process.env.OPENAI_API_KEY || '';
  const geminiKey = customGeminiKey || process.env.GEMINI_API_KEY || '';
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
          return {
            reply,
            intent: inferIntent(params.userMessage),
            kbSources: sources,
            provider: 'openai',
          };
        }
      }
    } catch (e) {
      console.error('OpenAI voice assistant error:', e);
    }
  }

  // 2. Try Gemini if configured
  if (geminiKey) {
    try {
      const convoText = historyMessages
        .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
        .join('\n');
      const prompt = `${systemContent}\n\nConversation so far:\n${convoText}\n\nVisitor: ${params.userMessage}\nAssistant:`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
          }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return {
            reply,
            intent: inferIntent(params.userMessage),
            kbSources: sources,
            provider: 'gemini',
          };
        }
      }
    } catch (e) {
      console.error('Gemini voice assistant error:', e);
    }
  }

  // 3. Deterministic KB-grounded fallback (no invented data)
  const reply = buildVerifiedKbFallbackReply(params.userMessage, kb);
  return {
    reply,
    intent: inferIntent(params.userMessage),
    kbSources: sources,
    provider: 'kb_grounded',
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

function buildVerifiedKbFallbackReply(userMessage: string, kb: KbContextData): string {
  const q = userMessage.toLowerCase();

  // Owner / Founder (check before generic FAQ overlap)
  if (/owner|founder|proprietor|who owns|who runs|ceo/.test(q) && kb.owner) {
    return `Xpert Web Solution is founded and led by ${kb.owner.owner_name}, ${kb.owner.designation}. ${kb.owner.approved_biography || ''}`.trim();
  }

  // Contact / Address (check before generic FAQ overlap)
  if (/contact|email|phone|whatsapp|address|office|location|reach/.test(q) && kb.company) {
    return `You can contact Xpert Web Solution at ${kb.company.official_emails} or call/WhatsApp ${kb.company.contact_info}. Our office is located at ${kb.company.business_locations}.`;
  }

  // Check FAQs
  for (const faq of kb.faqs) {
    const words = String(faq.question || '')
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3 && w !== 'xpert' && w !== 'solution');
    const hits = words.filter((w) => q.includes(w));
    if (hits.length >= 2) {
      return faq.answer;
    }
  }

  // Pharmacy / ERP / Custom Software Inquiry -> Conversational requirement flow
  if (/pharmacy/.test(q)) {
    return `Yes! Xpert Web Solution builds customized Pharmacy ERP and management software, including inventory, batch and expiry tracking, GST billing, and custom business workflows. Could you tell me which key modules or features you need first?`;
  }

  if (/need|want|build|develop|create|looking for|software|website|app|erp|crm|ai|automation|e-commerce|ecommerce/.test(q)) {
    return `We would be glad to help with that! Xpert Web Solution specializes in custom software, websites, Business & Pharmacy ERP, AI applications, and automation. Could you share a little more about your business industry or main goal so I can note your requirements for our team?`;
  }

  // Services overview
  if (/service|offer|provide|what do you do|capabilities/.test(q) && kb.services.length > 0) {
    const top = kb.services.slice(0, 8).map((s: any) => s.service_name).join(', ');
    return `Xpert Web Solution provides ${top}, and more custom business solutions. Which of these solutions are you most interested in?`;
  }

  // Projects overview
  if (/project|portfolio|work|examples/.test(q)) {
    if (kb.projects.length > 0) {
      const names = kb.projects.slice(0, 5).map((p: any) => p.project_name).join(', ');
      return `Some of our featured projects include ${names}. Would you like to discuss a similar solution for your business?`;
    }
  }

  // Company overview
  if (/company|about|xpert|who are you|experience|tech|technology/.test(q) && kb.company) {
    return `${kb.company.profile} We bring ${kb.company.experience} using technologies such as ${kb.company.technologies_used}. How can we assist your business today?`;
  }

  return "I'm sorry, I don't have verified information about that at the moment. I can help you contact the Xpert Web Solution team so they can provide the correct information.";
}
