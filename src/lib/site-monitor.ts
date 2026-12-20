import { jsPDF } from "jspdf";
import fs from "fs";
import path from "path";
import tls from "tls";
import { exec } from "child_process";
import { promisify } from "util";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { COMPANY_INFO } from "@/data/company";
import { buildBrandedEmailTemplate, sendMailWithFailover } from "@/lib/mailer";

const execAsync = promisify(exec);

let monitorTablesEnsured = false;

export interface KeywordMarketItem {
  keyword: string;
  pagesCount: number;
  inTitle: boolean;
  inH1: boolean;
  inMeta: boolean;
  frequency: number;
  marketCompetition: "High" | "Medium" | "Low";
  estimatedMarketRank: string;
  visibilityScore: number;
  howToImprove: string;
}

export interface PageAuditResult {
  url: string;
  status: number;
  ok: boolean;
  responseTimeMs: number;
  cssOk: boolean;
  brokenCssUrl?: string;
  mobileViewportOk: boolean;
  mobileResponsiveScore: number;
  title: string;
  metaDescription: string;
  metaKeywords: string;
  h1Text: string;
  h1Count: number;
  seoScore: number;
  htmlSizeKb: number;
  extractedTerms: string[];
  issues: string[];
}

export interface HowToSuggestion {
  issue: string;
  impact: "High" | "Medium" | "Low";
  howToDoIt: string;
}

export interface WebsiteAuditReport {
  siteId: number;
  siteName: string;
  baseUrl: string;
  isOwnSite: boolean;
  checkedAt: string;
  totalPages: number;
  passedPages: number;
  failedPages: number;
  avgResponseMs: number;
  overallHealthScore: number;
  mobileResponsiveScore: number;
  seoScore: number;
  performanceScore: number;
  allOk: boolean;
  repairAttempted: boolean;
  repairSucceeded: boolean;
  repairNotes: string;
  performanceSuggestions: string[];
  howToSuggestions: HowToSuggestion[];
  keywordAnalysis: KeywordMarketItem[];
  pages: PageAuditResult[];
}

const STOP_WORDS = new Set([
  "the","and","for","with","that","this","from","your","you","are","our","all","have","will",
  "more","about","into","their","what","when","where","which","how","can","not","but","was",
  "were","has","had","been","being","also","than","then","them","they","its","his","her",
  "home","page","read","view","learn","click","here","get","start","contact","privacy","terms",
  "copyright","rights","reserved","xpert","web","solution","solutions","https","http","www","com"
]);

export async function ensureSiteMonitorTables() {
  if (monitorTablesEnsured) return;

  await executeDb(`
    CREATE TABLE IF NOT EXISTS monitored_websites (
      id INT AUTO_INCREMENT PRIMARY KEY,
      site_name VARCHAR(200) NOT NULL,
      base_url VARCHAR(500) NOT NULL,
      client_name VARCHAR(200) NULL,
      client_email VARCHAR(200) NULL,
      is_own_site TINYINT(1) DEFAULT 0,
      is_active TINYINT(1) DEFAULT 1,
      last_checked_at DATETIME NULL,
      last_status VARCHAR(50) NULL,
      last_health_score INT DEFAULT 100,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS site_audit_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      site_id INT NOT NULL,
      site_name VARCHAR(200) NOT NULL,
      base_url VARCHAR(500) NOT NULL,
      total_pages INT DEFAULT 0,
      passed_pages INT DEFAULT 0,
      failed_pages INT DEFAULT 0,
      overall_score INT DEFAULT 100,
      mobile_score INT DEFAULT 100,
      seo_score INT DEFAULT 100,
      performance_score INT DEFAULT 100,
      all_ok TINYINT(1) DEFAULT 1,
      repair_attempted TINYINT(1) DEFAULT 0,
      repair_succeeded TINYINT(1) DEFAULT 0,
      summary_json LONGTEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const extraWebsiteCols: Array<{ name: string; ddl: string }> = [
    { name: "report_frequency", ddl: "ENUM('daily','weekly','monthly') NOT NULL DEFAULT 'daily'" },
    { name: "report_weekday", ddl: "TINYINT NOT NULL DEFAULT 1" },
    { name: "report_month_day", ddl: "TINYINT NOT NULL DEFAULT 1" },
    { name: "report_send_time", ddl: "VARCHAR(5) NOT NULL DEFAULT '23:15'" },
    { name: "report_window_minutes", ddl: "INT NOT NULL DEFAULT 45" },
    { name: "timezone", ddl: "VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata'" },
    { name: "ssl_expiry_date", ddl: "DATETIME NULL" },
    { name: "ssl_days_remaining", ddl: "INT NULL" },
    { name: "domain_expiry_date", ddl: "DATETIME NULL" },
    { name: "domain_days_remaining", ddl: "INT NULL" },
    { name: "last_http_status", ddl: "INT NULL" },
    { name: "last_response_ms", ddl: "INT NULL" },
    { name: "last_report_sent_at", ddl: "DATETIME NULL" },
    { name: "next_scheduled_email_at", ddl: "DATETIME NULL" },
    { name: "previous_scheduled_email_at", ddl: "DATETIME NULL" },
  ];
  for (const col of extraWebsiteCols) {
    try {
      const existing: any[] = await queryDb(`SHOW COLUMNS FROM monitored_websites LIKE ?`, [col.name]);
      if (existing.length === 0) {
        await executeDb(`ALTER TABLE monitored_websites ADD COLUMN ${col.name} ${col.ddl}`);
      }
    } catch {}
  }

  await executeDb(`
    CREATE TABLE IF NOT EXISTS site_monitor_email_queue (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      site_id INT NOT NULL,
      audit_report_id INT NULL,
      recipient_email VARCHAR(255) NOT NULL,
      report_frequency ENUM('daily','weekly','monthly') NOT NULL DEFAULT 'daily',
      report_period_key VARCHAR(40) NOT NULL,
      auto_flag TINYINT(1) NULL DEFAULT 1,
      email_scheduled TINYINT(1) NOT NULL DEFAULT 1,
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      status ENUM('pending','sent','failed','cancelled','postponed') NOT NULL DEFAULT 'pending',
      official_scheduled_at DATETIME NOT NULL,
      randomized_send_at DATETIME NOT NULL,
      previous_scheduled_at DATETIME NULL,
      previous_sent_at DATETIME NULL,
      actual_sent_at DATETIME NULL,
      next_upcoming_at DATETIME NULL,
      time_diff_seconds INT NULL,
      retry_count INT NOT NULL DEFAULT 0,
      error_message TEXT NULL,
      is_manual_resend TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_auto_site_recip_period (site_id, recipient_email, report_period_key, auto_flag),
      INDEX idx_queue_status_send (status, randomized_send_at),
      INDEX idx_queue_site_created (site_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const ownRows: any[] = await queryDb(
    `SELECT id FROM monitored_websites WHERE is_own_site = 1 LIMIT 1`
  );
  if (ownRows.length === 0) {
    await executeDb(
      `INSERT INTO monitored_websites (site_name, base_url, client_name, client_email, is_own_site, is_active)
       VALUES (?, ?, ?, ?, 1, 1)`,
      [
        "Xpert Web Solution (Official)",
        "https://www.xpertwebsolution.com",
        "Xpert Web Solution",
        "vagheladevr@gmail.com",
      ]
    );
  }

  monitorTablesEnsured = true;
}

async function fetchWithTimeout(url: string, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 XWS-Monitor/1.0",
      },
    });
  } finally {
    clearTimeout(id);
  }
}

async function discoverSiteUrls(baseUrl: string, maxPages = 35): Promise<string[]> {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const discovered = new Set<string>([cleanBase + "/"]);

  if (cleanBase.includes("xpertwebsolution.com")) {
    for (const r of [
      "/about",
      "/services",
      "/ai-solutions",
      "/products",
      "/projects",
      "/pricing",
      "/get-a-quote",
      "/hosting",
      "/insights",
      "/our-team",
      "/career",
      "/hire",
      "/contact",
      "/login",
    ]) {
      discovered.add(`${cleanBase}${r}`);
    }
  }

  try {
    const smRes = await fetchWithTimeout(`${cleanBase}/sitemap.xml`, 8000);
    if (smRes.ok) {
      const xml = await smRes.text();
      const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map((m) => m[1].trim());
      for (const loc of locs) {
        if (loc.startsWith(cleanBase) && !loc.endsWith(".xml")) {
          discovered.add(loc);
          if (discovered.size >= maxPages) break;
        }
      }
    }
  } catch {}

  if (discovered.size < maxPages) {
    try {
      const homeRes = await fetchWithTimeout(`${cleanBase}/`, 10000);
      if (homeRes.ok) {
        const html = await homeRes.text();
        const hrefs = [...html.matchAll(/href=["']([^"'#]+)["']/gi)].map((m) => m[1].trim());
        for (const h of hrefs) {
          if (
            h.startsWith("/") &&
            !h.startsWith("/_next") &&
            !h.startsWith("/api") &&
            !h.match(/\.(png|jpg|jpeg|svg|webp|ico|css|js|xml|pdf|zip|mp4)$/i)
          ) {
            discovered.add(`${cleanBase}${h}`);
            if (discovered.size >= maxPages) break;
          }
        }
      }
    } catch {}
  }

  return Array.from(discovered).slice(0, maxPages);
}

function extractBodyTextTerms(html: string): string[] {
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .toLowerCase();

  const words = stripped.match(/[a-z]{3,}/g) || [];
  const terms: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (!STOP_WORDS.has(w)) terms.push(w);
    if (i < words.length - 1) {
      const next = words[i + 1];
      if (!STOP_WORDS.has(w) && !STOP_WORDS.has(next)) {
        terms.push(`${w} ${next}`);
      }
    }
  }
  return terms;
}

async function auditSinglePage(pageUrl: string, baseUrl: string): Promise<PageAuditResult> {
  const start = Date.now();
  const issues: string[] = [];
  let status = 0;
  let cssOk = true;
  let brokenCssUrl: string | undefined;
  let mobileViewportOk = false;
  let title = "";
  let metaDescription = "";
  let metaKeywords = "";
  let h1Text = "";
  let h1Count = 0;
  let htmlSizeKb = 0;
  let extractedTerms: string[] = [];

  try {
    const res = await fetchWithTimeout(pageUrl, 12000);
    status = res.status;
    const html = await res.text();
    const responseTimeMs = Date.now() - start;
    htmlSizeKb = Math.round((Buffer.byteLength(html, "utf8") / 1024) * 10) / 10;

    if (!res.ok) {
      issues.push(`HTTP ${status} error`);
    }

    const cssMatches = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi)];
    const origin = new URL(baseUrl).origin;
    for (const m of cssMatches.slice(0, 3)) {
      const href = m[1];
      const fullCss = href.startsWith("http") ? href : `${origin}${href.startsWith("/") ? "" : "/"}${href}`;
      try {
        const cssRes = await fetchWithTimeout(fullCss, 8000);
        if (!cssRes.ok) {
          cssOk = false;
          brokenCssUrl = fullCss;
          issues.push(`Stylesheet returned HTTP ${cssRes.status}: ${href}`);
          break;
        }
      } catch {
        cssOk = false;
        brokenCssUrl = fullCss;
        issues.push(`Stylesheet unreachable: ${href}`);
        break;
      }
    }

    mobileViewportOk = /<meta[^>]+name=["']viewport["'][^>]*width=device-width/i.test(html);
    if (!mobileViewportOk) {
      issues.push("Missing mobile responsive viewport meta tag");
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
    if (!title) issues.push("Missing <title> tag");

    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    metaDescription = descMatch ? descMatch[1].trim() : "";
    if (!metaDescription) issues.push("Missing meta description");

    const kwMatch =
      html.match(/<meta[^>]+name=["']keywords["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']keywords["']/i);
    metaKeywords = kwMatch ? kwMatch[1].trim() : "";

    const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    h1Count = h1Matches.length;
    h1Text = h1Matches[0] ? h1Matches[0][1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
    if (h1Count === 0) issues.push("Missing <h1> heading");

    extractedTerms = extractBodyTextTerms(html);

    const mobileResponsiveScore = (mobileViewportOk ? 70 : 0) + (cssOk ? 30 : 0);
    const seoScore = (title ? 40 : 0) + (metaDescription ? 35 : 0) + (h1Count > 0 ? 25 : 0);

    return {
      url: pageUrl,
      status,
      ok: res.ok && cssOk,
      responseTimeMs,
      cssOk,
      brokenCssUrl,
      mobileViewportOk,
      mobileResponsiveScore,
      title: title.slice(0, 120),
      metaDescription: metaDescription.slice(0, 160),
      metaKeywords: metaKeywords.slice(0, 200),
      h1Text: h1Text.slice(0, 120),
      h1Count,
      seoScore,
      htmlSizeKb,
      extractedTerms,
      issues,
    };
  } catch (err: any) {
    return {
      url: pageUrl,
      status: 0,
      ok: false,
      responseTimeMs: Date.now() - start,
      cssOk: false,
      mobileViewportOk: false,
      mobileResponsiveScore: 0,
      title: "",
      metaDescription: "",
      metaKeywords: "",
      h1Text: "",
      h1Count: 0,
      seoScore: 0,
      htmlSizeKb: 0,
      extractedTerms: [],
      issues: [`Request failed: ${err?.message || "Timeout / Network error"}`],
    };
  }
}

async function buildKeywordMarketAnalysis(
  pages: PageAuditResult[],
  isOwnSite: boolean
): Promise<KeywordMarketItem[]> {
  const kwMap = new Map<
    string,
    { pages: Set<string>; inTitle: boolean; inH1: boolean; inMeta: boolean; freq: number; dbPos?: number }
  >();

  // 1. Pull tracked keywords from DB for own site if available
  if (isOwnSite) {
    try {
      const dbKws: any[] = await queryDb(
        `SELECT keyword, current_rank FROM seo_keywords ORDER BY id DESC LIMIT 30`
      );
      for (const row of dbKws) {
        const k = String(row.keyword || "").trim().toLowerCase();
        if (k) {
          kwMap.set(k, {
            pages: new Set(),
            inTitle: false,
            inH1: false,
            inMeta: false,
            freq: 0,
            dbPos: Number(row.current_rank) || undefined,
          });
        }
      }
    } catch {}
  }

  // 2. Collect meta keywords & high-frequency bigrams from pages
  const termCounts = new Map<string, number>();
  for (const p of pages) {
    if (p.metaKeywords) {
      for (const raw of p.metaKeywords.split(",")) {
        const k = raw.trim().toLowerCase();
        if (k.length >= 3 && !kwMap.has(k)) {
          kwMap.set(k, { pages: new Set(), inTitle: false, inH1: false, inMeta: true, freq: 0 });
        }
      }
    }
    for (const t of p.extractedTerms) {
      if (t.includes(" ")) {
        termCounts.set(t, (termCounts.get(t) || 0) + 1);
      }
    }
  }

  // Add top 15 recurring 2-word phrases across the site
  const topPhrases = [...termCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);
  for (const [phrase] of topPhrases) {
    if (!kwMap.has(phrase)) {
      kwMap.set(phrase, { pages: new Set(), inTitle: false, inH1: false, inMeta: false, freq: 0 });
    }
  }

  // 3. Score placement, frequency & estimated market rank
  const results: KeywordMarketItem[] = [];
  for (const [kw, info] of kwMap.entries()) {
    for (const p of pages) {
      const tLow = p.title.toLowerCase();
      const hLow = p.h1Text.toLowerCase();
      const mLow = `${p.metaDescription} ${p.metaKeywords}`.toLowerCase();
      const bodyCount = p.extractedTerms.filter((t) => t === kw).length;
      if (tLow.includes(kw) || hLow.includes(kw) || mLow.includes(kw) || bodyCount > 0) {
        info.pages.add(p.url);
        if (tLow.includes(kw)) info.inTitle = true;
        if (hLow.includes(kw)) info.inH1 = true;
        if (mLow.includes(kw)) info.inMeta = true;
        info.freq += bodyCount + (tLow.includes(kw) ? 2 : 0) + (hLow.includes(kw) ? 2 : 0);
      }
    }

    const visibilityScore = Math.min(
      100,
      (info.inTitle ? 35 : 0) +
        (info.inH1 ? 25 : 0) +
        (info.inMeta ? 15 : 0) +
        Math.min(25, info.pages.size * 5 + info.freq)
    );

    const highIntent = /ai|software|erp|crm|development|automation|seo|cloud|app|agency|service/i.test(kw);
    const marketCompetition: "High" | "Medium" | "Low" = highIntent
      ? "High"
      : kw.includes(" ")
      ? "Medium"
      : "Low";

    let estimatedMarketRank = "Unranked (50+)";
    if (info.dbPos && info.dbPos > 0) {
      estimatedMarketRank = `#${info.dbPos} (Tracked)`;
    } else if (visibilityScore >= 80) {
      estimatedMarketRank = "#1 - #5 (Strong Top Page)";
    } else if (visibilityScore >= 55) {
      estimatedMarketRank = "#6 - #15 (Page 1-2 Potential)";
    } else if (visibilityScore >= 30) {
      estimatedMarketRank = "#16 - #35 (Needs On-Page Boost)";
    }

    let howToImprove = "All key placements (Title, H1, Meta, Body) look strong.";
    if (!info.inTitle) {
      howToImprove = `Add "${kw}" near the start of your page <title> tag and H1 heading to lift market rank.`;
    } else if (!info.inH1) {
      howToImprove = `Include "${kw}" in the main <h1> heading and add a supporting H2 subheading.`;
    } else if (!info.inMeta) {
      howToImprove = `Add "${kw}" naturally in the meta description and internal anchor links.`;
    }

    results.push({
      keyword: kw,
      pagesCount: info.pages.size,
      inTitle: info.inTitle,
      inH1: info.inH1,
      inMeta: info.inMeta,
      frequency: info.freq,
      marketCompetition,
      estimatedMarketRank,
      visibilityScore,
      howToImprove,
    });
  }

  return results.sort((a, b) => b.visibilityScore - a.visibilityScore).slice(0, 25);
}

export async function auditWebsite(site: {
  id: number;
  site_name: string;
  base_url: string;
  is_own_site: number | boolean;
}): Promise<WebsiteAuditReport> {
  const urls = await discoverSiteUrls(site.base_url, 35);
  const pages: PageAuditResult[] = [];

  for (const u of urls) {
    const res = await auditSinglePage(u, site.base_url);
    pages.push(res);
  }

  const totalPages = pages.length;
  const passedPages = pages.filter((p) => p.ok).length;
  const failedPages = totalPages - passedPages;
  const avgResponseMs =
    totalPages > 0
      ? Math.round(pages.reduce((acc, p) => acc + p.responseTimeMs, 0) / totalPages)
      : 0;
  const mobileResponsiveScore =
    totalPages > 0
      ? Math.round(pages.reduce((acc, p) => acc + p.mobileResponsiveScore, 0) / totalPages)
      : 0;
  const seoScore =
    totalPages > 0
      ? Math.round(pages.reduce((acc, p) => acc + p.seoScore, 0) / totalPages)
      : 0;

  const slowPages = pages.filter((p) => p.responseTimeMs > 1200);
  const heavyPages = pages.filter((p) => p.htmlSizeKb > 250);
  let performanceScore = 100;
  if (avgResponseMs > 1500) performanceScore -= 25;
  else if (avgResponseMs > 800) performanceScore -= 12;
  if (slowPages.length > 0) performanceScore -= Math.min(20, slowPages.length * 4);
  if (heavyPages.length > 0) performanceScore -= Math.min(15, heavyPages.length * 3);
  if (failedPages > 0) performanceScore -= Math.min(30, failedPages * 10);
  performanceScore = Math.max(0, performanceScore);

  const overallHealthScore = Math.round(
    (passedPages / Math.max(1, totalPages)) * 100 * 0.4 +
      mobileResponsiveScore * 0.25 +
      seoScore * 0.2 +
      performanceScore * 0.15
  );

  const performanceSuggestions: string[] = [];
  const howToSuggestions: HowToSuggestion[] = [];

  if (failedPages > 0) {
    performanceSuggestions.push(
      `Fix ${failedPages} failing page(s) or broken stylesheet asset(s) immediately.`
    );
    howToSuggestions.push({
      issue: `${failedPages} page(s) or CSS assets failed`,
      impact: "High",
      howToDoIt:
        "Clear stale build cache (rm -rf .next && npm run build), restart PM2, and verify Nginx static asset proxy rules.",
    });
  }
  if (avgResponseMs > 800) {
    performanceSuggestions.push(
      `Average server response time is ${avgResponseMs}ms — enable Nginx caching and optimize DB queries.`
    );
    howToSuggestions.push({
      issue: `Slow average TTFB (${avgResponseMs}ms)`,
      impact: "High",
      howToDoIt:
        "Add HTTP Cache-Control headers for static/ISR routes, index MySQL lookup columns, and enable gzip/brotli compression in Nginx.",
    });
  }
  if (heavyPages.length > 0) {
    performanceSuggestions.push(
      `${heavyPages.length} page(s) exceed 250KB HTML payload — trim inline JSON and lazy-load heavy sections.`
    );
    howToSuggestions.push({
      issue: `${heavyPages.length} heavy HTML page(s) (>250KB)`,
      impact: "Medium",
      howToDoIt:
        "Use Next.js dynamic(() => import(...)) for below-the-fold client components and paginate large API lists.",
    });
  }
  const missingViewport = pages.filter((p) => !p.mobileViewportOk).length;
  if (missingViewport > 0) {
    performanceSuggestions.push(`${missingViewport} page(s) lack a mobile viewport meta tag.`);
    howToSuggestions.push({
      issue: `${missingViewport} page(s) missing mobile viewport`,
      impact: "High",
      howToDoIt:
        'Add <meta name="viewport" content="width=device-width, initial-scale=1" /> inside your root layout <head>.',
    });
  }
  const lowSeoPages = pages.filter((p) => p.seoScore < 80);
  if (lowSeoPages.length > 0) {
    performanceSuggestions.push(
      `${lowSeoPages.length} page(s) are missing title, meta description, or H1 tags.`
    );
    howToSuggestions.push({
      issue: `${lowSeoPages.length} page(s) have incomplete SEO tags (${lowSeoPages.map((p) => new URL(p.url).pathname).slice(0, 4).join(", ")})`,
      impact: "High",
      howToDoIt:
        "In Next.js App Router, export generateMetadata() with unique title (50-60 chars) & description (140-160 chars) and ensure each page renders one <h1> tag.",
    });
  }

  const keywordAnalysis = await buildKeywordMarketAnalysis(pages, Boolean(site.is_own_site));

  const allOk =
    failedPages === 0 &&
    mobileResponsiveScore >= 95 &&
    seoScore >= 85 &&
    performanceSuggestions.length === 0;

  // Strip extractedTerms from stored pages to keep JSON lean
  const compactPages = pages.map((p) => ({ ...p, extractedTerms: [] }));

  return {
    siteId: site.id,
    siteName: site.site_name,
    baseUrl: site.base_url,
    isOwnSite: Boolean(site.is_own_site),
    checkedAt: new Date().toISOString(),
    totalPages,
    passedPages,
    failedPages,
    avgResponseMs,
    overallHealthScore,
    mobileResponsiveScore,
    seoScore,
    performanceScore,
    allOk,
    repairAttempted: false,
    repairSucceeded: false,
    repairNotes: "",
    performanceSuggestions,
    howToSuggestions,
    keywordAnalysis,
    pages: compactPages,
  };
}

export async function attemptOwnSiteAutoRepair(): Promise<{
  attempted: boolean;
  succeeded: boolean;
  notes: string;
}> {
  if (process.platform === "win32") {
    return {
      attempted: false,
      succeeded: false,
      notes: "Auto-rebuild skipped on local Windows dev; runs automatically on Linux production server.",
    };
  }
  try {
    const appDir = process.cwd();
    await execAsync(`cd "${appDir}" && rm -rf .next && npm run build && pm2 reload 0 --update-env`, {
      timeout: 180000,
    });
    return {
      attempted: true,
      succeeded: true,
      notes: "Cleared stale .next cache, rebuilt production bundle, and reloaded PM2 process 0.",
    };
  } catch (err: any) {
    return {
      attempted: true,
      succeeded: false,
      notes: `Auto-repair failed: ${err?.message || "Unknown error"}`,
    };
  }
}

function loadLogoDataUrl(): string | null {
  try {
    const p1 = path.join(process.cwd(), "public", "logo-xpertwebsolution.png");
    const p2 = path.join(process.cwd(), "public", "logo.png");
    const target = fs.existsSync(p1) ? p1 : p2;
    if (fs.existsSync(target)) {
      return `data:image/png;base64,${fs.readFileSync(target).toString("base64")}`;
    }
  } catch {}
  return null;
}

function renderCleanPdfLetterhead(doc: jsPDF, logo: string | null) {
  // Pure white background — NO colored header bar
  // LEFT SIDE: Logo, Website Name & Slogan
  if (logo) {
    try {
      doc.addImage(logo, "PNG", 12, 10, 18, 12);
    } catch {}
  }
  const brandX = logo ? 33 : 12;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(COMPANY_INFO.name, brandX, 15.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(3, 105, 161);
  doc.text(COMPANY_INFO.tagline, brandX, 20.5);

  // RIGHT SIDE: Address & Contact Details
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("505 - Valam Hub, The Business Harbour", 198, 12.5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  doc.text("Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India", 198, 17, { align: "right" });
  doc.text(`Email: ${COMPANY_INFO.email}  |  Phone: ${COMPANY_INFO.contactNumberDisplay}`, 198, 21.5, {
    align: "right",
  });
  doc.text("Web: www.xpertwebsolution.com", 198, 26, { align: "right" });

  // ONE SMALL HORIZONTAL DIVIDER LINE
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(12, 30.5, 198, 30.5);
}

export function generateAuditPdfBuffer(report: WebsiteAuditReport): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = loadLogoDataUrl();

  renderCleanPdfLetterhead(doc, logo);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(`Detailed Website, Mobile, SEO & Keyword Report: ${report.siteName}`, 12, 38);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`URL: ${report.baseUrl}   |   Checked: ${new Date(report.checkedAt).toLocaleString()}`, 12, 43.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(
    `Health: ${report.overallHealthScore}%   |   Mobile: ${report.mobileResponsiveScore}%   |   SEO: ${report.seoScore}%   |   Pages: ${report.passedPages}/${report.totalPages} OK`,
    12,
    50
  );

  // SECTION 1: PAGE-BY-PAGE AUDIT
  let y = 58;
  doc.setDrawColor(203, 213, 225);
  doc.line(12, y - 4, 198, y - 4);
  doc.setFontSize(8);
  doc.text("Page URL", 13, y);
  doc.text("HTTP", 104, y);
  doc.text("CSS", 118, y);
  doc.text("Mobile", 132, y);
  doc.text("SEO", 148, y);
  doc.text("Size", 162, y);
  doc.text("Speed", 178, y);
  doc.line(12, y + 2, 198, y + 2);
  y += 6.5;

  doc.setFont("helvetica", "normal");
  for (const p of report.pages) {
    if (y > 274) {
      doc.addPage();
      y = 18;
    }
    const shortUrl = p.url.replace(report.baseUrl.replace(/\/+$/, ""), "") || "/";
    doc.text(shortUrl.slice(0, 48), 13, y);
    doc.text(String(p.status || "ERR"), 104, y);
    doc.text(p.cssOk ? "OK" : "FAIL", 118, y);
    doc.text(`${p.mobileResponsiveScore}%`, 132, y);
    doc.text(`${p.seoScore}%`, 148, y);
    doc.text(`${p.htmlSizeKb}KB`, 162, y);
    doc.text(`${p.responseTimeMs}ms`, 178, y);
    y += 5.2;
  }

  // SECTION 2: ALL KEYWORDS & MARKET RANK ANALYSIS
  const kws = report.keywordAnalysis || [];
  if (kws.length > 0) {
    if (y > 220) {
      doc.addPage();
      y = 18;
    } else {
      y += 8;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("All Keywords & Market Rank Analysis", 12, y);
    y += 6;

    doc.setFontSize(7.8);
    doc.line(12, y - 3.5, 198, y - 3.5);
    doc.text("Keyword", 13, y);
    doc.text("Pages", 76, y);
    doc.text("Placement", 90, y);
    doc.text("Competition", 122, y);
    doc.text("Est. Market Rank", 146, y);
    doc.text("Score", 185, y);
    doc.line(12, y + 2, 198, y + 2);
    y += 6;

    doc.setFont("helvetica", "normal");
    for (const k of kws) {
      if (y > 272) {
        doc.addPage();
        y = 18;
      }
      const placement = [k.inTitle ? "Title" : "", k.inH1 ? "H1" : "", k.inMeta ? "Meta" : ""]
        .filter(Boolean)
        .join("+") || "Body";
      doc.text(k.keyword.slice(0, 32), 13, y);
      doc.text(String(k.pagesCount), 78, y);
      doc.text(placement, 90, y);
      doc.text(k.marketCompetition, 122, y);
      doc.text(k.estimatedMarketRank.slice(0, 22), 146, y);
      doc.text(`${k.visibilityScore}%`, 185, y);
      y += 5.2;
    }
  }

  // SECTION 3: HOW CAN I DO THAT? (STEP-BY-STEP SUGGESTIONS)
  const howTos = report.howToSuggestions || [];
  if (y > 230) {
    doc.addPage();
    y = 18;
  } else {
    y += 8;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Actionable Suggestions & How To Implement", 12, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  if (howTos.length === 0) {
    doc.setTextColor(4, 120, 87);
    doc.text("ALL OK — All pages, mobile responsiveness, and SEO checks passed. No suggestions needed.", 12, y);
  } else {
    for (let i = 0; i < howTos.length; i++) {
      if (y > 265) {
        doc.addPage();
        y = 18;
      }
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}. [${howTos[i].impact}] ${howTos[i].issue}`, 12, y);
      y += 4.5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(`How to do it: ${howTos[i].howToDoIt}`, 182);
      doc.text(lines, 15, y);
      y += lines.length * 4.5 + 3;
    }
  }

  return Buffer.from(doc.output("arraybuffer"));
}

export function generatePerformancePdfBuffer(report: WebsiteAuditReport): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = loadLogoDataUrl();

  renderCleanPdfLetterhead(doc, logo);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(`Performance & Speed Optimization Report: ${report.siteName}`, 12, 38);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`Target Website: ${report.baseUrl}   |   Checked: ${new Date(report.checkedAt).toLocaleString()}`, 12, 43.5);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.setFont("helvetica", "bold");
  doc.text(`Performance Score: ${report.performanceScore}/100   |   Avg Response: ${report.avgResponseMs}ms`, 12, 51);

  let y = 61;
  doc.setFontSize(9.5);
  if (report.howToSuggestions.length === 0 && report.performanceSuggestions.length === 0) {
    doc.setTextColor(4, 120, 87);
    doc.text("ALL OK — No performance issues detected. No optimization suggestions required today.", 12, y);
  } else {
    doc.text("How To Increase Website Performance (Step-by-Step Guide):", 12, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    const items = report.howToSuggestions.length > 0
      ? report.howToSuggestions
      : report.performanceSuggestions.map((s) => ({ issue: s, impact: "Medium" as const, howToDoIt: s }));

    for (let i = 0; i < items.length; i++) {
      if (y > 265) {
        doc.addPage();
        y = 18;
      }
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}. ${items[i].issue}`, 12, y);
      y += 4.5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(`How to do it: ${items[i].howToDoIt}`, 182);
      doc.text(lines, 15, y);
      y += lines.length * 4.5 + 3.5;
    }
  }

  return Buffer.from(doc.output("arraybuffer"));
}

export async function checkSslAndDomainExpiry(baseUrl: string): Promise<{
  sslExpiryDate: Date | null;
  sslDaysRemaining: number | null;
  domainExpiryDate: Date | null;
  domainDaysRemaining: number | null;
}> {
  let sslExpiryDate: Date | null = null;
  let sslDaysRemaining: number | null = null;
  let domainExpiryDate: Date | null = null;
  let domainDaysRemaining: number | null = null;

  try {
    const parsed = new URL(baseUrl);
    const hostname = parsed.hostname;
    if (parsed.protocol === "https:") {
      sslExpiryDate = await new Promise<Date | null>((resolve) => {
        const socket = tls.connect(
          { host: hostname, port: Number(parsed.port || 443), servername: hostname, rejectUnauthorized: false },
          () => {
            try {
              const cert = socket.getPeerCertificate();
              socket.end();
              if (cert?.valid_to) {
                const d = new Date(cert.valid_to);
                resolve(isNaN(d.getTime()) ? null : d);
              } else {
                resolve(null);
              }
            } catch {
              socket.end();
              resolve(null);
            }
          }
        );
        socket.setTimeout(4000, () => {
          socket.destroy();
          resolve(null);
        });
        socket.on("error", () => resolve(null));
      });
      if (sslExpiryDate) {
        sslDaysRemaining = Math.ceil((sslExpiryDate.getTime() - Date.now()) / 86400000);
      }
    }

    const parts = hostname.replace(/^www\./i, "").split(".");
    const rootDomain = parts.length >= 2 ? parts.slice(-2).join(".") : hostname;
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 3500);
      const rdapRes = await fetch(`https://rdap.org/domain/${encodeURIComponent(rootDomain)}`, {
        signal: controller.signal,
      });
      clearTimeout(t);
      if (rdapRes.ok) {
        const rdap = await rdapRes.json();
        const events: any[] = Array.isArray(rdap?.events) ? rdap.events : [];
        const exp = events.find((e) => String(e.eventAction || "").toLowerCase().includes("expiration"));
        if (exp?.eventDate) {
          const d = new Date(exp.eventDate);
          if (!isNaN(d.getTime())) {
            domainExpiryDate = d;
            domainDaysRemaining = Math.ceil((d.getTime() - Date.now()) / 86400000);
          }
        }
      }
    } catch {}
  } catch {}

  return { sslExpiryDate, sslDaysRemaining, domainExpiryDate, domainDaysRemaining };
}

export async function auditAndSaveWebsite(site: any): Promise<{
  report: WebsiteAuditReport;
  reportId: number;
  sslDaysRemaining: number | null;
  domainDaysRemaining: number | null;
}> {
  let report = await auditWebsite(site);

  if (report.isOwnSite && report.failedPages > 0) {
    const repair = await attemptOwnSiteAutoRepair();
    if (repair.attempted) {
      const recheck = await auditWebsite(site);
      recheck.repairAttempted = true;
      recheck.repairSucceeded = recheck.failedPages === 0;
      recheck.repairNotes = repair.notes;
      report = recheck;
    } else {
      report.repairNotes = repair.notes;
    }
  }

  const expiry = await checkSslAndDomainExpiry(site.base_url);
  const firstHttpStatus = report.pages[0]?.status || 0;

  await executeDb(
    `UPDATE monitored_websites
     SET last_checked_at = NOW(),
         last_status = ?,
         last_health_score = ?,
         last_http_status = ?,
         last_response_ms = ?,
         ssl_expiry_date = ?,
         ssl_days_remaining = ?,
         domain_expiry_date = ?,
         domain_days_remaining = ?
     WHERE id = ?`,
    [
      report.allOk ? "ALL_OK" : "NEEDS_ATTENTION",
      report.overallHealthScore,
      firstHttpStatus,
      report.avgResponseMs,
      expiry.sslExpiryDate,
      expiry.sslDaysRemaining,
      expiry.domainExpiryDate,
      expiry.domainDaysRemaining,
      site.id,
    ]
  );

  const ins: any = await executeDb(
    `INSERT INTO site_audit_reports (site_id, site_name, base_url, total_pages, passed_pages, failed_pages, overall_score, mobile_score, seo_score, performance_score, all_ok, repair_attempted, repair_succeeded, summary_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      site.id,
      site.site_name,
      site.base_url,
      report.totalPages,
      report.passedPages,
      report.failedPages,
      report.overallHealthScore,
      report.mobileResponsiveScore,
      report.seoScore,
      report.performanceScore,
      report.allOk ? 1 : 0,
      report.repairAttempted ? 1 : 0,
      report.repairSucceeded ? 1 : 0,
      JSON.stringify(report),
    ]
  );

  return {
    report,
    reportId: Number(ins.insertId),
    sslDaysRemaining: expiry.sslDaysRemaining,
    domainDaysRemaining: expiry.domainDaysRemaining,
  };
}

export function buildSiteMonitorEmailPayload(report: WebsiteAuditReport) {
  const healthPdf = generateAuditPdfBuffer(report);
  const perfPdf = generatePerformancePdfBuffer(report);

  const statusBadge = report.allOk ? "ALL OK" : "ACTION NEEDED";
  const subject = report.allOk
    ? `[All OK — No Suggestions] Daily Website & Performance Report: ${report.siteName}`
    : `[Alert: ${report.failedPages} Issue(s)] Daily Website, SEO & Keyword Report: ${report.siteName}`;

  const rowsHtml = report.pages
    .map(
      (p) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${p.url}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: ${p.ok ? "#047857" : "#dc2626"};">${p.status || "ERR"} ${p.cssOk ? "" : "(CSS FAIL)"}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.mobileResponsiveScore}%</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.seoScore}%</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.responseTimeMs}ms</td>
      </tr>`
    )
    .join("");

  const kwRowsHtml = report.keywordAnalysis
    .slice(0, 12)
    .map(
      (k) => `
      <tr>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700;">${k.keyword}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0;">${k.pagesCount}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0;">${k.marketCompetition}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; color: #1d4ed8; font-weight: 600;">${k.estimatedMarketRank}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px;">${k.howToImprove}</td>
      </tr>`
    )
    .join("");

  const howToHtml =
    report.howToSuggestions.length > 0
      ? `<div style="margin-top: 16px;">
            <div style="font-weight: 700; font-size: 13px; color: #0f172a; margin-bottom: 6px;">How To Fix &amp; Improve Performance:</div>
            ${report.howToSuggestions
              .map(
                (h, idx) =>
                  `<div style="margin-bottom: 8px; font-size: 12px; color: #334155;"><strong>${idx + 1}. [${h.impact}] ${h.issue}:</strong> ${h.howToDoIt}</div>`
              )
              .join("")}
          </div>`
      : "";

  const bodyHtml = `
      <p style="margin: 0 0 12px;">
        Website, Mobile Responsive, SEO, Keyword Rank &amp; Performance Audit for <strong>${report.siteName}</strong> (<a href="${report.baseUrl}">${report.baseUrl}</a>).
      </p>
      <div style="padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border: 1px solid ${report.allOk ? "#a7f3d0" : "#fecdd3"}; color: ${report.allOk ? "#065f46" : "#9f1239"}; font-weight: 700;">
        ${
          report.allOk
            ? "ALL OK — All pages, CSS assets, mobile responsiveness, SEO, and performance checks passed. No suggestions needed."
            : `Summary: ${report.passedPages}/${report.totalPages} pages OK | ${report.howToSuggestions.length} optimization recommendation(s) below & in attached PDFs.`
        }
      </div>
      ${
        report.repairAttempted
          ? `<p style="font-size: 12px; color: #1d4ed8; font-weight: 700;">Auto-Repair Status: ${report.repairSucceeded ? "REPAIRED & VERIFIED WORKING" : "REPAIR FAILED"} — ${report.repairNotes}</p>`
          : ""
      }
      <p style="font-size: 12px; color: #334155;">
        <strong>Health:</strong> ${report.overallHealthScore}% &bull;
        <strong>Mobile:</strong> ${report.mobileResponsiveScore}% &bull;
        <strong>SEO:</strong> ${report.seoScore}% &bull;
        <strong>Performance:</strong> ${report.performanceScore}/100 (${report.avgResponseMs}ms avg)
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px;">
        <thead>
          <tr style="text-align: left; border-bottom: 1.5px solid #cbd5e1;">
            <th style="padding: 8px;">Page URL</th>
            <th style="padding: 8px;">HTTP / CSS</th>
            <th style="padding: 8px;">Mobile</th>
            <th style="padding: 8px;">SEO</th>
            <th style="padding: 8px;">Speed</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${
        kwRowsHtml
          ? `<div style="margin-top: 20px; font-weight: 700; font-size: 13px; color: #0f172a;">Top Keywords &amp; Estimated Market Rank:</div>
             <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px;">
               <thead>
                 <tr style="text-align: left; border-bottom: 1.5px solid #cbd5e1;">
                   <th style="padding: 6px 8px;">Keyword</th>
                   <th style="padding: 6px 8px;">Pages</th>
                   <th style="padding: 6px 8px;">Competition</th>
                   <th style="padding: 6px 8px;">Est. Rank</th>
                   <th style="padding: 6px 8px;">Suggestion</th>
                 </tr>
               </thead>
               <tbody>${kwRowsHtml}</tbody>
             </table>`
          : ""
      }
      ${howToHtml}
      <p style="font-size: 12px; color: #475569; margin-top: 16px;">
        Both detailed PDF reports (<strong>Health, SEO &amp; Keyword Market Analysis PDF</strong> and <strong>Performance Action Plan PDF</strong>) are attached.
      </p>
    `;

  const html = buildBrandedEmailTemplate({
    title: `Website, SEO & Keyword Report: ${report.siteName}`,
    subtitle: `11:00 PM Automated Health, Responsive, Keyword & Performance Audit`,
    badgeText: statusBadge,
    bodyHtml,
    ctaLabel: "Open Site Monitor in Admin",
    ctaUrl: `${COMPANY_INFO.website}/admin`,
  });

  const attachments = [
    {
      filename: `${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-Health-SEO-Keyword-Report.pdf`,
      content: healthPdf,
      contentType: "application/pdf",
    },
    {
      filename: `${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-Performance-Report.pdf`,
      content: perfPdf,
      contentType: "application/pdf",
    },
  ];

  return { subject, html, attachments };
}

export async function runDailySiteMonitorJob(options?: {
  siteId?: number;
  recipientEmail?: string;
}): Promise<{ success: boolean; reports: WebsiteAuditReport[] }> {
  await ensureSiteMonitorTables();

  const sites: any[] = options?.siteId
    ? await queryDb(`SELECT * FROM monitored_websites WHERE id = ? LIMIT 1`, [options.siteId])
    : await queryDb(`SELECT * FROM monitored_websites WHERE is_active = 1 ORDER BY is_own_site DESC, id ASC`);

  const targetEmail = options?.recipientEmail || "vagheladevr@gmail.com";
  const reports: WebsiteAuditReport[] = [];

  for (const site of sites) {
    let report = await auditWebsite(site);

    if (report.isOwnSite && report.failedPages > 0) {
      const repair = await attemptOwnSiteAutoRepair();
      if (repair.attempted) {
        const recheck = await auditWebsite(site);
        recheck.repairAttempted = true;
        recheck.repairSucceeded = recheck.failedPages === 0;
        recheck.repairNotes = repair.notes;
        report = recheck;
      } else {
        report.repairNotes = repair.notes;
      }
    }

    await executeDb(
      `UPDATE monitored_websites SET last_checked_at = NOW(), last_status = ?, last_health_score = ? WHERE id = ?`,
      [report.allOk ? "ALL_OK" : "NEEDS_ATTENTION", report.overallHealthScore, site.id]
    );

    await executeDb(
      `INSERT INTO site_audit_reports (site_id, site_name, base_url, total_pages, passed_pages, failed_pages, overall_score, mobile_score, seo_score, performance_score, all_ok, repair_attempted, repair_succeeded, summary_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        site.id,
        site.site_name,
        site.base_url,
        report.totalPages,
        report.passedPages,
        report.failedPages,
        report.overallHealthScore,
        report.mobileResponsiveScore,
        report.seoScore,
        report.performanceScore,
        report.allOk ? 1 : 0,
        report.repairAttempted ? 1 : 0,
        report.repairSucceeded ? 1 : 0,
        JSON.stringify(report),
      ]
    );

    const healthPdf = generateAuditPdfBuffer(report);
    const perfPdf = generatePerformancePdfBuffer(report);

    const statusBadge = report.allOk ? "ALL OK" : "ACTION NEEDED";
    const subject = report.allOk
      ? `[All OK — No Suggestions] Daily Website & Performance Report: ${report.siteName}`
      : `[Alert: ${report.failedPages} Issue(s)] Daily Website, SEO & Keyword Report: ${report.siteName}`;

    const rowsHtml = report.pages
      .map(
        (p) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 12px;">${p.url}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: ${p.ok ? "#047857" : "#dc2626"};">${p.status || "ERR"} ${p.cssOk ? "" : "(CSS FAIL)"}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.mobileResponsiveScore}%</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.seoScore}%</td>
        <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${p.responseTimeMs}ms</td>
      </tr>`
      )
      .join("");

    const kwRowsHtml = report.keywordAnalysis
      .slice(0, 12)
      .map(
        (k) => `
      <tr>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-weight: 700;">${k.keyword}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0;">${k.pagesCount}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0;">${k.marketCompetition}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; color: #1d4ed8; font-weight: 600;">${k.estimatedMarketRank}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px;">${k.howToImprove}</td>
      </tr>`
      )
      .join("");

    const howToHtml =
      report.howToSuggestions.length > 0
        ? `<div style="margin-top: 16px;">
            <div style="font-weight: 700; font-size: 13px; color: #0f172a; margin-bottom: 6px;">How To Fix &amp; Improve Performance:</div>
            ${report.howToSuggestions
              .map(
                (h, idx) =>
                  `<div style="margin-bottom: 8px; font-size: 12px; color: #334155;"><strong>${idx + 1}. [${h.impact}] ${h.issue}:</strong> ${h.howToDoIt}</div>`
              )
              .join("")}
          </div>`
        : "";

    const bodyHtml = `
      <p style="margin: 0 0 12px;">
        Daily Website, Mobile Responsive, SEO, Keyword Rank &amp; Performance Audit for <strong>${report.siteName}</strong> (<a href="${report.baseUrl}">${report.baseUrl}</a>).
      </p>
      <div style="padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border: 1px solid ${report.allOk ? "#a7f3d0" : "#fecdd3"}; color: ${report.allOk ? "#065f46" : "#9f1239"}; font-weight: 700;">
        ${
          report.allOk
            ? "ALL OK — All pages, CSS assets, mobile responsiveness, SEO, and performance checks passed. No suggestions needed."
            : `Summary: ${report.passedPages}/${report.totalPages} pages OK | ${report.howToSuggestions.length} optimization recommendation(s) below & in attached PDFs.`
        }
      </div>
      ${
        report.repairAttempted
          ? `<p style="font-size: 12px; color: #1d4ed8; font-weight: 700;">Auto-Repair Status: ${report.repairSucceeded ? "REPAIRED & VERIFIED WORKING" : "REPAIR FAILED"} — ${report.repairNotes}</p>`
          : ""
      }
      <p style="font-size: 12px; color: #334155;">
        <strong>Health:</strong> ${report.overallHealthScore}% &bull;
        <strong>Mobile:</strong> ${report.mobileResponsiveScore}% &bull;
        <strong>SEO:</strong> ${report.seoScore}% &bull;
        <strong>Performance:</strong> ${report.performanceScore}/100 (${report.avgResponseMs}ms avg)
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px;">
        <thead>
          <tr style="text-align: left; border-bottom: 1.5px solid #cbd5e1;">
            <th style="padding: 8px;">Page URL</th>
            <th style="padding: 8px;">HTTP / CSS</th>
            <th style="padding: 8px;">Mobile</th>
            <th style="padding: 8px;">SEO</th>
            <th style="padding: 8px;">Speed</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${
        kwRowsHtml
          ? `<div style="margin-top: 20px; font-weight: 700; font-size: 13px; color: #0f172a;">Top Keywords &amp; Estimated Market Rank:</div>
             <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px;">
               <thead>
                 <tr style="text-align: left; border-bottom: 1.5px solid #cbd5e1;">
                   <th style="padding: 6px 8px;">Keyword</th>
                   <th style="padding: 6px 8px;">Pages</th>
                   <th style="padding: 6px 8px;">Competition</th>
                   <th style="padding: 6px 8px;">Est. Rank</th>
                   <th style="padding: 6px 8px;">Suggestion</th>
                 </tr>
               </thead>
               <tbody>${kwRowsHtml}</tbody>
             </table>`
          : ""
      }
      ${howToHtml}
      <p style="font-size: 12px; color: #475569; margin-top: 16px;">
        Both detailed PDF reports (<strong>Health, SEO &amp; Keyword Market Analysis PDF</strong> and <strong>Performance Action Plan PDF</strong>) are attached.
      </p>
    `;

    const html = buildBrandedEmailTemplate({
      title: `Website, SEO & Keyword Report: ${report.siteName}`,
      subtitle: `11:00 PM Automated Health, Responsive, Keyword & Performance Audit`,
      badgeText: statusBadge,
      bodyHtml,
      ctaLabel: "Open Site Monitor in Admin",
      ctaUrl: `${COMPANY_INFO.website}/admin`,
    });

    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Site Monitor`,
      to: site.client_email && site.client_email !== targetEmail ? `${targetEmail}, ${site.client_email}` : targetEmail,
      subject,
      html,
      attachments: [
        {
          filename: `${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-Health-SEO-Keyword-Report.pdf`,
          content: healthPdf,
          contentType: "application/pdf",
        },
        {
          filename: `${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-Performance-Report.pdf`,
          content: perfPdf,
          contentType: "application/pdf",
        },
      ],
    });

    reports.push(report);
  }

  await logAudit({
    action: "DAILY_SITE_MONITOR_11PM",
    module: "site_monitor",
    details: `Audited ${reports.length} website(s) and emailed detailed PDF reports to ${targetEmail}`,
  });

  return { success: true, reports };
}
