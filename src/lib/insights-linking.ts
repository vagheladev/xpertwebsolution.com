import { SEO_SERVICES } from "@/data/seo-services";
import { ArticleSettings } from "@/types/insights";

export interface InternalLinkTarget {
  keyword: string;
  url: string;
  anchorText: string;
  serviceSlug?: string;
}

export const INTERNAL_LINK_TARGETS: InternalLinkTarget[] = [
  {
    keyword: "Agentic AI",
    anchorText: "Agentic AI Development Services",
    url: "/services/agentic-ai",
    serviceSlug: "agentic-ai",
  },
  {
    keyword: "Multi-Agent Swarms",
    anchorText: "autonomous multi-agent swarm architecture",
    url: "/services/agentic-ai",
    serviceSlug: "agentic-ai",
  },
  {
    keyword: "Pharmacy ERP",
    anchorText: "Cloud Pharmacy ERP Software",
    url: "/services/pharmacy-erp",
    serviceSlug: "pharmacy-erp",
  },
  {
    keyword: "FEFO",
    anchorText: "FEFO inventory management systems",
    url: "/services/pharmacy-erp",
    serviceSlug: "pharmacy-erp",
  },
  {
    keyword: "Custom ERP",
    anchorText: "Custom Enterprise ERP Development",
    url: "/services/erp-development",
    serviceSlug: "erp-development",
  },
  {
    keyword: "Document Automation",
    anchorText: "Enterprise AI Document Automation Services",
    url: "/services/ai-automation",
    serviceSlug: "ai-automation",
  },
  {
    keyword: "AI Automation",
    anchorText: "cognitive workflow AI automation",
    url: "/services/ai-automation",
    serviceSlug: "ai-automation",
  },
  {
    keyword: "Custom Software",
    anchorText: "Enterprise Custom Software Engineering",
    url: "/services/custom-software",
    serviceSlug: "custom-software",
  },
  {
    keyword: "AI Chatbot",
    anchorText: "Enterprise Conversational AI & Chatbots",
    url: "/services/ai-chatbots",
    serviceSlug: "ai-chatbots",
  },
  {
    keyword: "Dedicated Developers",
    anchorText: "Hire Vetted Dedicated Software Engineers",
    url: "/services/dedicated-developers",
    serviceSlug: "dedicated-developers",
  },
  {
    keyword: "Next.js 15",
    anchorText: "High-Performance Next.js Web Application Development",
    url: "/services/web-development",
    serviceSlug: "web-development",
  },
  {
    keyword: "Case Study",
    anchorText: "Enterprise Architecture Case Studies",
    url: "/portfolio",
    serviceSlug: "portfolio",
  },
];

/**
 * Injects contextual internal links into markdown text without modifying
 * code blocks (```...```) or existing markdown links ([...](...)).
 */
export function injectInternalLinks(
  markdownContent: string,
  maxLinks: number = 3
): { content: string; injectedLinks: Array<{ anchor_text: string; target_url: string; service_slug?: string }> } {
  const injectedLinks: Array<{ anchor_text: string; target_url: string; service_slug?: string }> = [];

  // Protect code blocks and existing links by splitting
  const parts = markdownContent.split(/(```[\s\S]*?```|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);

  let remainingBudget = maxLinks;
  const usedUrls = new Set<string>();

  for (let i = 0; i < parts.length; i++) {
    // Skip code blocks, inline code, or existing links
    if (
      parts[i].startsWith("```") ||
      parts[i].startsWith("`") ||
      (parts[i].startsWith("[") && parts[i].includes("]("))
    ) {
      continue;
    }

    if (remainingBudget <= 0) break;

    for (const target of INTERNAL_LINK_TARGETS) {
      if (remainingBudget <= 0) break;
      if (usedUrls.has(target.url)) continue;

      // Regex matching keyword as whole word case-insensitively
      const regex = new RegExp(`\\b(${target.keyword})\\b`, "i");
      if (regex.test(parts[i])) {
        parts[i] = parts[i].replace(regex, `[${target.anchorText}](${target.url})`);
        usedUrls.add(target.url);
        injectedLinks.push({
          anchor_text: target.anchorText,
          target_url: target.url,
          service_slug: target.serviceSlug,
        });
        remainingBudget--;
      }
    }
  }

  return {
    content: parts.join(""),
    injectedLinks,
  };
}

/**
 * Injects a high-converting service consultation CTA banner block
 * into the bottom of the article markdown.
 */
export function injectArticleCtaBanner(
  markdownContent: string,
  serviceSlug?: string | null,
  customSettings?: Partial<ArticleSettings>
): string {
  // If banner is already present, do not duplicate
  if (markdownContent.includes("Schedule Architecture Consultation") || markdownContent.includes("### ⚡ Ready to Engineer")) {
    return markdownContent;
  }

  let title = customSettings?.default_cta_title || "Ready to Engineer Your Enterprise Software Architecture?";
  let description = customSettings?.default_cta_description || "Consult directly with our project leads and senior engineers to design fault-tolerant, scalable software architectures tailored to your business goals.";
  let buttonText = customSettings?.default_cta_button_text || "Schedule Architecture Consultation";
  let url = customSettings?.default_cta_url || "/contact";

  if (serviceSlug) {
    const srv = SEO_SERVICES.find((s) => s.slug === serviceSlug);
    if (srv) {
      title = `Ready to Scale with ${srv.title}?`;
      description = srv.subheadline || description;
      buttonText = srv.ctaText || buttonText;
      url = `/contact?service=${serviceSlug}`;
    }
  }

  const ctaBlock = `

---

> ### ⚡ ${title}
> ${description}
>
> 👉 **[${buttonText} →](${url})**
`;

  return markdownContent.trim() + ctaBlock;
}
