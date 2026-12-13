import {
  ContentType,
  MarketingContent,
  MarketingTopic,
  MarketingSettings,
  MarketingContentTranslation,
} from "@/types/marketing";
import { getMarketingSettings } from "@/lib/marketing-db";

export interface GenerateContentOptions {
  topic?: MarketingTopic;
  customTopicTitle?: string;
  contentType: ContentType;
  targetUrl?: string;
  targetAudience?: string;
}

export interface GeneratedContentResult {
  content: Omit<MarketingContent, "id" | "created_at" | "updated_at">;
  translations: Omit<MarketingContentTranslation, "id" | "content_id" | "created_at" | "updated_at">[];
}

export async function generateMarketingContent(
  options: GenerateContentOptions
): Promise<GeneratedContentResult> {
  const settings: MarketingSettings = await getMarketingSettings();

  const title = options.topic?.suggested_heading || options.customTopicTitle || "Enterprise Agentic AI & Custom Software Automation";
  const rawTopic = options.topic?.topic || title;
  const audience = options.topic?.target_audience || options.targetAudience || "Enterprise Leaders & Tech Decision Makers";
  const whyItMatters = options.topic?.why_it_matters || "Modernizing enterprise architecture drives higher operational speed, eliminates human error, and ensures continuous regulatory compliance.";
  const cta = options.topic?.suggested_cta || settings.default_cta || "Contact our software architects for a technical consultation.";

  const baseUrl = options.targetUrl || (options.topic?.relevant_service_slug ? `${settings.website_url.replace(/\/$/, "")}/services/${options.topic.relevant_service_slug}` : settings.cta_url);
  const slugifiedTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  const utmUrl = `${baseUrl}?utm_source=social_ai&utm_medium=organic_social&utm_campaign=daily_ai_marketing&utm_content=${slugifiedTitle}`;

  // Build targeted platform copy
  const mainHeading = title;
  const secondaryHeading = `Engineered for High-Scale Growth by ${settings.company_name}`;
  const shortDescription = `${title}: ${whyItMatters.slice(0, 140)}...`;

  // Curated Hashtags
  const baseHashtags = [
    "#XpertWebSolution",
    "#EnterpriseSoftware",
    "#AgenticAI",
    "#CustomERP",
    "#TechLeadership",
    "#DigitalTransformation",
    "#SoftwareEngineering",
    "#BusinessAutomation",
  ];

  // 1. LinkedIn Copy (Executive, Structured, Technical)
  const captionLinkedin = `🚀 ${mainHeading}

In today's fast-moving software landscape, ${audience} face a critical imperative: how to turn complex workflows into scalable, resilient business assets.

💡 Key Architectural Insight:
${whyItMatters}

At ${settings.company_name}, we specialize in engineering production-grade software ecosystems—from autonomous multi-agent pipelines (LangGraph & CrewAI) to tailor-made ERPs and cloud-native infrastructure that eliminate operational bottlenecks.

🔹 Enterprise Advantages:
• Zero-compromise data privacy and localized security
• Real-time ledger, inventory, and regulatory compliance
• 99.99% high-availability cloud deployment

👉 Next Step:
${cta}
Explore the full architecture: ${utmUrl}

${baseHashtags.slice(0, 5).join(" ")}`;

  // 2. Facebook Copy (Engaging, Community-Centric, Value-Oriented)
  const captionFacebook = `Ready to scale your business operations with intelligent software? ⚡

${mainHeading}

${whyItMatters}

Whether you need tailored enterprise ERP, pharmacy compliance automation, or custom AI agents, ${settings.company_name} delivers dependable technology built specifically for your business goals.

📞 Call or WhatsApp: ${settings.contact_phone}
🌐 Learn more: ${utmUrl}

${baseHashtags.slice(0, 4).join(" ")}`;

  // 3. Instagram Copy (Visual Storytelling, Clean Spacing, Strong CTA)
  const captionInstagram = `Precision software engineering meets autonomous AI intelligence. ✨

${mainHeading}
—
${whyItMatters}

Swipe to see how our engineering team at ${settings.company_name} develops production-grade web systems and private enterprise AI models.

📲 Link in bio to explore our architecture.
📞 Direct WhatsApp: ${settings.contact_phone}

.
.
.
${baseHashtags.join(" ")}`;

  // 4. Google Business Profile Copy (Local Business, Direct Action)
  const captionGmb = `${mainHeading}

Looking to upgrade your company's software systems or automate business workflows? ${settings.company_name} provides custom ERP development, Agentic AI integration, and enterprise web solutions in India.

${cta}
Call us today at ${settings.contact_phone} or visit ${baseUrl}`;

  const fullCaption = captionLinkedin;

  // Trilingual Translations (Hindi & Gujarati)
  const translations: Omit<MarketingContentTranslation, "id" | "content_id" | "created_at" | "updated_at">[] = [
    {
      locale: "hi",
      main_heading: `${mainHeading} - आधुनिक बिज़नेस ऑटोमेशन`,
      short_description: `एक्सपर्ट वेब सॉल्यूशन द्वारा एंटरप्राइज सॉफ्टवेयर और एआई ऑटोमेशन समाधान।`,
      full_caption: `एक्सपर्ट वेब सॉल्यूशन के साथ अपने व्यवसाय को डिजिटल रूप से सशक्त बनाएं। ${whyItMatters} संपर्क करें: ${settings.contact_phone}`,
      hashtags: baseHashtags,
      call_to_action: "आज ही हमारे तकनीकी विशेषज्ञों से संपर्क करें।",
    },
    {
      locale: "gu",
      main_heading: `${mainHeading} - આધુનિક બિઝનેસ ઓટોમેશન`,
      short_description: `એક્સપર્ટ વેબ સોલ્યુશન દ્વારા એન્ટરપ્રાઇઝ સોફ્ટવેર અને એઆઈ ઓટોમેશન સોલ્યુશન્સ.`,
      full_caption: `એક્સપર્ટ વેબ સોલ્યુશન સાથે તમારા વ્યવસાયને ડિજિટલી સક્ષમ બનાવો. ${whyItMatters} સંપર્ક: ${settings.contact_phone}`,
      hashtags: baseHashtags,
      call_to_action: "આજે જ અમારા ટેકનિકલ નિષ્ણાતો સાથે વાત કરો.",
    },
  ];

  return {
    content: {
      topic_id: options.topic?.id || null,
      content_type: options.contentType,
      main_heading: mainHeading,
      secondary_heading: secondaryHeading,
      short_description: shortDescription,
      full_caption: fullCaption,
      caption_linkedin: captionLinkedin,
      caption_facebook: captionFacebook,
      caption_instagram: captionInstagram,
      caption_gmb: captionGmb,
      hashtags: baseHashtags,
      call_to_action: cta,
      target_url: utmUrl,
      utm_source: "social_ai",
      utm_medium: "organic_social",
      utm_campaign: "daily_ai_marketing",
      status: "ai_generated",
      rejection_reason: null,
      created_by: "AI Marketing Synthesizer",
      approved_by: null,
      approved_at: null,
    },
    translations,
  };
}
