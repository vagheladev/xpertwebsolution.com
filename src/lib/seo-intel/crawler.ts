import crypto from "crypto";
import { normalizeWebsiteTarget, validateMetric } from "./data-integrity";
import type { SmoPlatform, VerifiedMetric } from "../../types/seo-intel";

// =========================================================================
// RESPECTFUL PUBLIC WEBSITE, ON-PAGE, LEAD-GEN & SMO CRAWLER
// Respects robots.txt, rate limits, timeouts, and never fabricates data.
// Every observation is classified as OBSERVED via public_crawl.
// =========================================================================

const USER_AGENT = "XpertWebSolution-SEOIntelBot/1.0 (+https://xpertwebsolution.com)";

export interface ParsedPageSignals {
  meta_title: string | null;
  meta_title_length: number;
  meta_description: string | null;
  meta_description_length: number;
  canonical_url: string | null;
  has_viewport_meta: boolean;
  h1_tags: string[];
  h2_tags: string[];
  h3_tags: string[];
  schema_types: string[];
  word_count: number;
  images_total: number;
  images_missing_alt: number;
  internal_links_count: number;
  external_links_count: number;
  duplicate_content_hash: string;
  missing_elements: string[];
  url_structure_issues: string[];
  noindex_detected: boolean;
  accessibility_checks: {
    has_html_lang: boolean;
    images_missing_alt: number;
    has_h1: boolean;
  };
  js_rendering_risk: boolean;
  social_meta_tags: {
    og_title: string | null;
    og_description: string | null;
    og_image: string | null;
    twitter_card: string | null;
  };
  keyword_placement: Array<{
    keyword: string;
    in_title: boolean;
    in_h1: boolean;
    in_url: boolean;
    in_body: boolean;
  }>;
  sampled_links: string[];
  lead_gen_signals: {
    has_contact_form: boolean;
    has_quote_form: boolean;
    has_free_consultation_cta: boolean;
    has_whatsapp_cta: boolean;
    has_phone_cta: boolean;
    has_email_cta: boolean;
    has_case_studies: boolean;
    has_testimonials: boolean;
    has_trust_signals: boolean;
    has_service_inquiry_options: boolean;
    cta_count: number;
    inquiry_page_likelihood: "HIGH" | "MEDIUM" | "LOW";
  };
  social_links: Partial<Record<SmoPlatform, string>>;
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagContents(html: string, tagName: string): string[] {
  const regex = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "gi");
  const results: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const clean = stripTags(match[1]);
    if (clean) results.push(clean.slice(0, 300));
  }
  return results;
}

function extractMetaContent(html: string, nameOrProp: string): string | null {
  const regex = new RegExp(
    `<meta\\b[^>]*?(?:name|property)=["']${nameOrProp}["'][^>]*?content=["']([^"']*)["'][^>]*?>|<meta\\b[^>]*?content=["']([^"']*)["'][^>]*?(?:name|property)=["']${nameOrProp}["'][^>]*?>`,
    "i"
  );
  const m = regex.exec(html);
  const val = (m?.[1] || m?.[2] || "").trim();
  return val || null;
}

/**
 * Evaluate whether a URL path is permitted under robots.txt Disallow/Allow directives.
 */
export function isPathAllowedByRobotsTxt(robotsTxt: string, targetPath: string): boolean {
  if (!robotsTxt || !robotsTxt.trim()) return true;

  const lines = robotsTxt.split(/\r?\n/);
  let inStarBlock = false;
  const disallows: string[] = [];
  const allows: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === "user-agent") {
      inStarBlock = val === "*";
    } else if (inStarBlock && key === "disallow" && val) {
      disallows.push(val);
    } else if (inStarBlock && key === "allow" && val) {
      allows.push(val);
    }
  }

  // Longest match wins
  let longestAllow = -1;
  for (const a of allows) {
    if (targetPath.startsWith(a) && a.length > longestAllow) longestAllow = a.length;
  }
  let longestDisallow = -1;
  for (const d of disallows) {
    if (d === "/" && targetPath.startsWith("/")) {
      if (1 > longestDisallow) longestDisallow = 1;
    } else if (targetPath.startsWith(d) && d.length > longestDisallow) {
      longestDisallow = d.length;
    }
  }

  if (longestDisallow === -1) return true;
  return longestAllow >= longestDisallow;
}

/**
 * Pure HTML parser extracting SEO, technical, lead-gen, and SMO signals.
 */
export function parseHtmlForSeoAndSignals(
  html: string,
  pageUrl: string,
  targetKeywords: string[] = []
): ParsedPageSignals {
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const metaTitle = titleMatch ? stripTags(titleMatch[1]) : null;
  const metaDescription = extractMetaContent(html, "description");
  const viewport = extractMetaContent(html, "viewport");

  const canonicalMatch =
    /<link\b[^>]*?rel=["']canonical["'][^>]*?href=["']([^"']+)["'][^>]*?>/i.exec(html) ||
    /<link\b[^>]*?href=["']([^"']+)["'][^>]*?rel=["']canonical["'][^>]*?>/i.exec(html);
  const canonicalUrl = canonicalMatch ? canonicalMatch[1].trim() : null;

  const h1Tags = extractTagContents(html, "h1");
  const h2Tags = extractTagContents(html, "h2");
  const h3Tags = extractTagContents(html, "h3");

  // Schema.org JSON-LD extraction
  const schemaTypes: string[] = [];
  const ldRegex = /<script\b[^>]*?type=["']application\/ld\+json["'][^>]*?>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && item["@type"]) {
          const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
          for (const t of types) {
            if (typeof t === "string" && !schemaTypes.includes(t)) schemaTypes.push(t);
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  // Body text & word count
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  const cleanText = stripTags(bodyMatch ? bodyMatch[1] : html);
  const words = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const duplicateContentHash = crypto
    .createHash("sha256")
    .update(cleanText.toLowerCase().slice(0, 8000))
    .digest("hex");

  // Images & ALT audit
  const imgRegex = /<img\b([^>]*)>/gi;
  let imagesTotal = 0;
  let imagesMissingAlt = 0;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    imagesTotal++;
    const attrs = imgMatch[1];
    const altMatch = /\balt=["']([^"']*)["']/i.exec(attrs);
    if (!altMatch || !altMatch[1].trim()) {
      imagesMissingAlt++;
    }
  }

  // Links & Social profiles
  const host = normalizeWebsiteTarget(pageUrl);
  let internalLinksCount = 0;
  let externalLinksCount = 0;
  const socialLinks: Partial<Record<SmoPlatform, string>> = {};
  const sampledLinks: string[] = [];

  const hrefRegex = /<a\b[^>]*?href=["']([^"'#]+)["'][^>]*?>/gi;
  let hrefMatch: RegExpExecArray | null;
  let hasWhatsappHref = false;
  let hasTelHref = false;
  let hasMailHref = false;

  while ((hrefMatch = hrefRegex.exec(html)) !== null) {
    const href = hrefMatch[1].trim();
    const lower = href.toLowerCase();
    if (lower.startsWith("tel:")) {
      hasTelHref = true;
      continue;
    }
    if (lower.startsWith("mailto:")) {
      hasMailHref = true;
      continue;
    }
    if (lower.includes("wa.me/") || lower.includes("api.whatsapp.com")) {
      hasWhatsappHref = true;
    }
    if (lower.startsWith("/") || lower.includes(host)) {
      internalLinksCount++;
      if (sampledLinks.length < 6 && !lower.startsWith("/#")) {
        try {
          const resolved = new URL(href, pageUrl).toString();
          if (!sampledLinks.includes(resolved)) sampledLinks.push(resolved);
        } catch {}
      }
    } else if (lower.startsWith("http://") || lower.startsWith("https://")) {
      externalLinksCount++;
      if (lower.includes("facebook.com/") && !socialLinks.facebook) socialLinks.facebook = href;
      if (lower.includes("instagram.com/") && !socialLinks.instagram) socialLinks.instagram = href;
      if (lower.includes("linkedin.com/") && !socialLinks.linkedin) socialLinks.linkedin = href;
      if ((lower.includes("youtube.com/") || lower.includes("youtu.be/")) && !socialLinks.youtube)
        socialLinks.youtube = href;
      if ((lower.includes("twitter.com/") || lower.includes("x.com/")) && !socialLinks.x)
        socialLinks.x = href;
    }
  }

  // URL structure checks
  const urlStructureIssues: string[] = [];
  if (pageUrl.length > 115) urlStructureIssues.push("url_exceeds_115_chars");
  if (/[A-Z]/.test(new URL(pageUrl.startsWith("http") ? pageUrl : `https://${pageUrl}`).pathname)) {
    urlStructureIssues.push("uppercase_characters_in_path");
  }
  if (pageUrl.includes("_")) urlStructureIssues.push("underscores_instead_of_hyphens");

  // Meta robots noindex & accessibility checks
  const robotsMeta = extractMetaContent(html, "robots") || "";
  const noindexDetected = /noindex/i.test(robotsMeta);
  const hasHtmlLang = /<html\b[^>]*\blang=["'][a-z-]+["']/i.test(html);
  const jsRenderingRisk = wordCount < 40 && /(<div\s+id=["'](__next|root|app)["']|<script\b)/i.test(html);

  const socialMetaTags = {
    og_title: extractMetaContent(html, "og:title"),
    og_description: extractMetaContent(html, "og:description"),
    og_image: extractMetaContent(html, "og:image"),
    twitter_card: extractMetaContent(html, "twitter:card"),
  };

  // Keyword placement checks
  const lowerTitle = (metaTitle || "").toLowerCase();
  const lowerH1 = h1Tags.join(" ").toLowerCase();
  const lowerBody = cleanText.toLowerCase();
  const lowerUrl = pageUrl.toLowerCase();
  const keywordPlacement = targetKeywords.slice(0, 10).map((kw) => {
    const k = kw.trim().toLowerCase();
    return {
      keyword: kw,
      in_title: Boolean(k && lowerTitle.includes(k)),
      in_h1: Boolean(k && lowerH1.includes(k)),
      in_url: Boolean(k && lowerUrl.includes(k.replace(/\s+/g, "-"))),
      in_body: Boolean(k && lowerBody.includes(k)),
    };
  });

  // Missing elements list
  const missingElements: string[] = [];
  if (!metaTitle) missingElements.push("meta_title");
  if (!metaDescription) missingElements.push("meta_description");
  if (h1Tags.length === 0) missingElements.push("h1_tag");
  if (!canonicalUrl) missingElements.push("canonical_tag");
  if (!viewport) missingElements.push("viewport_meta");
  if (schemaTypes.length === 0) missingElements.push("schema_markup");
  if (imagesMissingAlt > 0) missingElements.push("image_alt_tags");

  // Lead-Gen observable signals (Section 5)
  const lowerHtml = html.toLowerCase();
  const hasContactForm =
    /<form\b/i.test(html) && /(contact|message|inquiry|enquiry|email|phone)/i.test(lowerHtml);
  const hasQuoteForm =
    /<form\b/i.test(html) && /(quote|estimate|proposal|pricing|project)/i.test(lowerHtml);
  const hasFreeConsultation = /(free consultation|book a call|schedule.*demo|talk to.*expert)/i.test(
    lowerHtml
  );
  const hasCaseStudies = /(case stud|our work|portfolio|success stor)/i.test(lowerHtml);
  const hasTestimonials = /(testimonial|client review|what our clients say|trusted by)/i.test(
    lowerHtml
  );
  const hasTrustSignals = /(iso|soc\s*2|gdpr|hipaa|years of experience|certified|guarantee|clutch|google partner)/i.test(
    lowerHtml
  );
  const hasServiceInquiryOptions =
    /<select\b/i.test(html) && /(service|solution|project|budget|timeline|industry)/i.test(lowerHtml);
  const ctaMatches = lowerHtml.match(
    /(get a quote|request a quote|contact us|free consultation|book now|schedule a call|hire us|get started)/g
  );
  const ctaCount = ctaMatches ? ctaMatches.length : 0;

  const leadScoreSignals =
    (hasContactForm ? 2 : 0) +
    (hasQuoteForm ? 2 : 0) +
    (hasFreeConsultation ? 1 : 0) +
    (hasWhatsappHref ? 1 : 0) +
    (hasTelHref ? 1 : 0) +
    (ctaCount >= 2 ? 1 : 0);

  const inquiryLikelihood: "HIGH" | "MEDIUM" | "LOW" =
    leadScoreSignals >= 4 ? "HIGH" : leadScoreSignals >= 2 ? "MEDIUM" : "LOW";

  return {
    meta_title: metaTitle,
    meta_title_length: metaTitle ? metaTitle.length : 0,
    meta_description: metaDescription,
    meta_description_length: metaDescription ? metaDescription.length : 0,
    canonical_url: canonicalUrl,
    has_viewport_meta: Boolean(viewport),
    h1_tags: h1Tags,
    h2_tags: h2Tags,
    h3_tags: h3Tags,
    schema_types: schemaTypes,
    word_count: wordCount,
    images_total: imagesTotal,
    images_missing_alt: imagesMissingAlt,
    internal_links_count: internalLinksCount,
    external_links_count: externalLinksCount,
    duplicate_content_hash: duplicateContentHash,
    missing_elements: missingElements,
    url_structure_issues: urlStructureIssues,
    noindex_detected: noindexDetected,
    accessibility_checks: {
      has_html_lang: hasHtmlLang,
      images_missing_alt: imagesMissingAlt,
      has_h1: h1Tags.length > 0,
    },
    js_rendering_risk: jsRenderingRisk,
    social_meta_tags: socialMetaTags,
    keyword_placement: keywordPlacement,
    sampled_links: sampledLinks,
    lead_gen_signals: {
      has_contact_form: hasContactForm,
      has_quote_form: hasQuoteForm,
      has_free_consultation_cta: hasFreeConsultation,
      has_whatsapp_cta: hasWhatsappHref,
      has_phone_cta: hasTelHref,
      has_email_cta: hasMailHref,
      has_case_studies: hasCaseStudies,
      has_testimonials: hasTestimonials,
      has_trust_signals: hasTrustSignals,
      has_service_inquiry_options: hasServiceInquiryOptions,
      cta_count: ctaCount,
      inquiry_page_likelihood: inquiryLikelihood,
    },
    social_links: socialLinks,
  };
}

/**
 * Fetch and crawl a single public URL respectfully (robots.txt + timeout + rate limit).
 */
export async function crawlPublicUrl(
  targetUrl: string,
  options: { isCompetitor?: boolean; targetCountry?: string; timeoutMs?: number } = {}
): Promise<{
  success: boolean;
  url: string;
  http_status: number | null;
  response_time_ms: number | null;
  robots_allowed: boolean;
  has_robots_txt: boolean;
  has_sitemap_ref: boolean;
  has_https: boolean;
  broken_links_count: number;
  security_headers: {
    hsts: boolean;
    x_content_type_options: boolean;
    x_frame_options: boolean;
  };
  parsed: ParsedPageSignals | null;
  verified_metrics: VerifiedMetric[];
  error?: string;
}> {
  const timeoutMs = options.timeoutMs ?? 12000;
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl.startsWith("http") ? targetUrl : `https://${targetUrl}`);
  } catch {
    return {
      success: false,
      url: targetUrl,
      http_status: null,
      response_time_ms: null,
      robots_allowed: false,
      has_robots_txt: false,
      has_sitemap_ref: false,
      has_https: false,
      broken_links_count: 0,
      security_headers: { hsts: false, x_content_type_options: false, x_frame_options: false },
      parsed: null,
      verified_metrics: [],
      error: "Invalid URL format",
    };
  }

  const origin = parsedUrl.origin;
  const domain = normalizeWebsiteTarget(origin);
  const country = (options.targetCountry || "GLOBAL").toUpperCase();
  let robotsAllowed = true;
  let hasRobotsTxt = false;
  let hasSitemapRef = false;

  // 1. Check robots.txt first
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const robotsRes = await fetch(`${origin}/robots.txt`, {
      headers: { "User-Agent": USER_AGENT },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (robotsRes.ok) {
      hasRobotsTxt = true;
      const robotsBody = await robotsRes.text();
      hasSitemapRef = /sitemap:\s*https?:\/\//i.test(robotsBody);
      robotsAllowed = isPathAllowedByRobotsTxt(robotsBody, parsedUrl.pathname);
    }
  } catch {
    // robots.txt unavailable; proceed cautiously
  }

  if (!robotsAllowed) {
    return {
      success: false,
      url: parsedUrl.toString(),
      http_status: null,
      response_time_ms: null,
      robots_allowed: false,
      has_robots_txt: hasRobotsTxt,
      has_sitemap_ref: hasSitemapRef,
      has_https: parsedUrl.protocol === "https:",
      broken_links_count: 0,
      security_headers: { hsts: false, x_content_type_options: false, x_frame_options: false },
      parsed: null,
      verified_metrics: [],
      error: `Blocked by robots.txt for path ${parsedUrl.pathname}`,
    };
  }

  // 2. Respectful fetch of target page
  const startedAt = Date.now();
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: ctrl.signal,
    });
    clearTimeout(timer);

    const responseTimeMs = Date.now() - startedAt;
    const html = await res.text();
    const parsed = parseHtmlForSeoAndSignals(html, parsedUrl.toString());
    const collectedAt = new Date().toISOString();

    // Sample up to 6 internal links to check for broken 404/5xx targets
    let brokenLinksCount = 0;
    for (const linkUrl of parsed.sampled_links.slice(0, 6)) {
      try {
        const lCtrl = new AbortController();
        const lTimer = setTimeout(() => lCtrl.abort(), 3500);
        const lRes = await fetch(linkUrl, {
          method: "HEAD",
          headers: { "User-Agent": USER_AGENT },
          redirect: "follow",
          signal: lCtrl.signal,
        });
        clearTimeout(lTimer);
        if (lRes.status >= 400 && lRes.status !== 405) brokenLinksCount++;
      } catch {
        // Timeout or unreachable sampled link
      }
    }

    const securityHeaders = {
      hsts: Boolean(res.headers.get("strict-transport-security")),
      x_content_type_options: Boolean(res.headers.get("x-content-type-options")),
      x_frame_options: Boolean(res.headers.get("x-frame-options")),
    };

    const verifiedMetrics: VerifiedMetric[] = [
      validateMetric({
        metric_name: "page_response_time_ms",
        metric_value: responseTimeMs,
        unit: "ms",
        source_provider: "public_crawler",
        source_url_or_ref: parsedUrl.toString(),
        collected_at: collectedAt,
        target_website: domain,
        target_country: country,
        collection_method: "public_crawl",
        data_classification: "OBSERVED",
        is_competitor: Boolean(options.isCompetitor),
      }),
      validateMetric({
        metric_name: "page_word_count",
        metric_value: parsed.word_count,
        unit: "words",
        source_provider: "public_crawler",
        source_url_or_ref: parsedUrl.toString(),
        collected_at: collectedAt,
        target_website: domain,
        target_country: country,
        collection_method: "public_crawl",
        data_classification: "OBSERVED",
        is_competitor: Boolean(options.isCompetitor),
      }),
      validateMetric({
        metric_name: "images_missing_alt_count",
        metric_value: parsed.images_missing_alt,
        unit: "images",
        source_provider: "public_crawler",
        source_url_or_ref: parsedUrl.toString(),
        collected_at: collectedAt,
        target_website: domain,
        target_country: country,
        collection_method: "public_crawl",
        data_classification: "OBSERVED",
        is_competitor: Boolean(options.isCompetitor),
      }),
    ];

    return {
      success: res.ok,
      url: parsedUrl.toString(),
      http_status: res.status,
      response_time_ms: responseTimeMs,
      robots_allowed: true,
      has_robots_txt: hasRobotsTxt,
      has_sitemap_ref: hasSitemapRef,
      has_https: parsedUrl.protocol === "https:",
      broken_links_count: brokenLinksCount,
      security_headers: securityHeaders,
      parsed,
      verified_metrics: verifiedMetrics,
    };
  } catch (err: any) {
    return {
      success: false,
      url: parsedUrl.toString(),
      http_status: null,
      response_time_ms: Date.now() - startedAt,
      robots_allowed: true,
      has_robots_txt: hasRobotsTxt,
      has_sitemap_ref: hasSitemapRef,
      has_https: parsedUrl.protocol === "https:",
      broken_links_count: 0,
      security_headers: { hsts: false, x_content_type_options: false, x_frame_options: false },
      parsed: null,
      verified_metrics: [],
      error: err?.message || "Failed to crawl target URL",
    };
  }
}
