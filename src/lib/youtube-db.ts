import { executeDb, queryDb } from "@/lib/db";

let tableEnsured = false;

export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = (input || "").trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "").split("/")[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      const idx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
      if (idx !== -1 && parts[idx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[idx + 1])) {
        return parts[idx + 1];
      }
    }
  } catch {}
  return null;
}

export const CURATED_YOUTUBE_SUGGESTIONS = [
  {
    youtube_url: "https://www.youtube.com/watch?v=5NgNicANyqM",
    title: "AI Agents & Autonomous Business Workflows — Scale Faster with Xpert Web Solution",
    description:
      "Discover how autonomous AI agents and custom LLM integrations automate customer support, lead qualification, and daily enterprise operations to drive 3x faster business growth.",
    category: "AI & Automation",
  },
  {
    youtube_url: "https://www.youtube.com/watch?v=Sklc_fQBmcs",
    title: "High-Speed Next.js Web & SaaS Architecture for Modern Enterprises",
    description:
      "Learn how Xpert Web Solution engineers SEO-first, ultra-fast web applications and custom SaaS platforms built to convert visitors and increase organic search traffic.",
    category: "Web Development",
  },
  {
    youtube_url: "https://www.youtube.com/watch?v=aircAruvnKk",
    title: "Enterprise AI & Neural Search (RAG) for Smart Company Knowledge",
    description:
      "See how intelligent document processing and retrieval-augmented generation (RAG) turn your business data into instant, accurate AI assistants for your team and clients.",
    category: "Enterprise AI",
  },
  {
    youtube_url: "https://www.youtube.com/watch?v=hE7b829y_qE",
    title: "SEO, Digital Growth & Conversion Optimization Strategies That Drive Traffic",
    description:
      "Actionable technical SEO, content marketing, and conversion funnel strategies to boost website traffic, YouTube engagement, and qualified B2B leads.",
    category: "SEO & Growth",
  },
];

export async function ensureYoutubeTable() {
  if (tableEnsured) return;

  await executeDb(`
    CREATE TABLE IF NOT EXISTS youtube_videos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      youtube_url VARCHAR(500) NOT NULL,
      video_id VARCHAR(50) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NULL,
      category VARCHAR(100) DEFAULT 'AI & Software',
      is_featured TINYINT(1) DEFAULT 1,
      views_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const existing: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM youtube_videos`);
  if (Number(existing[0]?.cnt || 0) === 0) {
    for (const item of CURATED_YOUTUBE_SUGGESTIONS) {
      const vid = extractYouTubeVideoId(item.youtube_url);
      if (!vid) continue;
      await executeDb(
        `INSERT INTO youtube_videos (youtube_url, video_id, title, description, category, is_featured, views_count)
         VALUES (?, ?, ?, ?, ?, 1, 0)`,
        [item.youtube_url, vid, item.title, item.description, item.category]
      );
    }
  }

  tableEnsured = true;
}

export async function generateAiYoutubeSuggestion(params: {
  youtubeUrl?: string;
  topic?: string;
}): Promise<{ title: string; description: string; category: string }> {
  const hint = (params.topic || params.youtubeUrl || "AI Software Development & Digital Growth").trim();

  // Try Gemini API if configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const prompt = `You are a digital marketing & SEO copywriter for "Xpert Web Solution" (Slogan: "Smart Web & AI Innovation"), a company offering Agentic AI, Custom Software, Web/Mobile Apps, ERP/CRM, Cloud/DevOps, and SEO Growth services.
Generate a high-converting YouTube video showcase title, description (2-3 sentences focused on driving website traffic, client trust, and views), and short category for this video/topic: "${hint}".
Return STRICT JSON only: {"title":"...","description":"...","category":"..."}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed?.title && parsed?.description) {
            return {
              title: String(parsed.title).slice(0, 240),
              description: String(parsed.description),
              category: String(parsed.category || "AI & Software"),
            };
          }
        }
      }
    } catch {}
  }

  // Deterministic, high-converting business fallback
  const lower = hint.toLowerCase();
  if (lower.includes("seo") || lower.includes("traffic") || lower.includes("marketing")) {
    return {
      title: "Boost Website Traffic & Leads with AI-Powered SEO — Xpert Web Solution",
      description:
        "Learn how Xpert Web Solution combines technical SEO, high-converting landing pages, and AI content automation to attract qualified visitors and grow your online revenue.",
      category: "SEO & Growth",
    };
  }
  if (lower.includes("erp") || lower.includes("crm") || lower.includes("software")) {
    return {
      title: "Custom ERP, CRM & Enterprise Software Engineering | Xpert Web Solution",
      description:
        "Explore how tailored software platforms, automated workflows, and cloud-native architectures streamline operations and scale your business effortlessly.",
      category: "Custom Software",
    };
  }
  return {
    title: "Smart Web & AI Innovation: Transform Your Business with Xpert Web Solution",
    description:
      "Watch how Xpert Web Solution builds production-ready AI agents, custom web & mobile applications, and automated digital systems designed to increase traffic, engagement, and ROI.",
    category: "AI & Automation",
  };
}
