import { Article, ArticleFaqItem } from "@/types/insights";

export interface JsonLdObject {
  "@context": string;
  "@type": string;
  [key: string]: any;
}

/**
 * Generates Google Rich Results valid FAQPage JSON-LD schema.
 */
export function generateFaqPageSchema(faqs: ArticleFaqItem[]): JsonLdObject | null {
  if (!faqs || faqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.answer,
      },
    })),
  };
}

/**
 * Generates Google E-E-A-T compliant TechArticle JSON-LD schema.
 */
export function generateTechArticleSchema(
  article: Article,
  domain: string = "https://www.xpertwebsolution.com"
): JsonLdObject {
  const cleanDomain = domain.replace(/\/$/, "");
  const articleUrl = `${cleanDomain}/insights/${article.slug}`;
  const imageUrl = article.cover_image.startsWith("http")
    ? article.cover_image
    : `${cleanDomain}${article.cover_image.startsWith("/") ? "" : "/"}${article.cover_image}`;

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": article.title,
    "description": article.summary,
    "image": [imageUrl],
    "datePublished": article.published_at || article.created_at,
    "dateModified": article.updated_at || article.published_at || article.created_at,
    "author": {
      "@type": "Organization",
      "name": article.author_name || "Xpert Web Solution Research Team",
      "url": cleanDomain,
    },
    "reviewedBy": {
      "@type": "Person",
      "name": article.reviewed_by || "Devsinh Vaghela",
      "jobTitle": article.reviewer_role || "Founder & Project Lead",
      "worksFor": {
        "@type": "Organization",
        "name": "Xpert Web Solution",
      },
    },
    "publisher": {
      "@type": "Organization",
      "name": "Xpert Web Solution",
      "url": cleanDomain,
      "logo": {
        "@type": "ImageObject",
        "url": `${cleanDomain}/logo.png`,
      },
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    "articleSection": article.category,
    "inLanguage": "en",
  };
}

/**
 * Generates BreadcrumbList JSON-LD schema for technology insights hierarchy.
 */
export function generateBreadcrumbSchema(
  article: Article,
  domain: string = "https://www.xpertwebsolution.com"
): JsonLdObject {
  const cleanDomain = domain.replace(/\/$/, "");

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": `${cleanDomain}/`,
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Technology Insights",
        "item": `${cleanDomain}/insights`,
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": article.title,
        "item": `${cleanDomain}/insights/${article.slug}`,
      },
    ],
  };
}

/**
 * Combines all relevant schemas (TechArticle, FAQPage, BreadcrumbList) into a single @graph.
 */
export function generateArticleJsonLd(
  article: Article,
  domain: string = "https://www.xpertwebsolution.com"
): { "@context": string; "@graph": any[] } {
  const graph: any[] = [];

  graph.push(generateTechArticleSchema(article, domain));
  graph.push(generateBreadcrumbSchema(article, domain));

  if (article.faqs && article.faqs.length > 0) {
    const faqSchema = generateFaqPageSchema(article.faqs);
    if (faqSchema) graph.push(faqSchema);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
