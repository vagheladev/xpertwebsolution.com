import { queryDb, executeDb, logAudit } from "@/lib/db";
import { SeoAuditRun, SeoAuditIssue, SeoPageRecord, SeoRedirectRecord, SeoKeywordRecord, AuditSeverity } from "@/types/seo";

// =========================================================================
// TECHNICAL SEO AUDIT ENGINE (PHASE 3 MODULE 1)
// Automated crawler and verification engine that inspects metadata, canonicals,
// redirects, schema, and multilingual consistency across all public routes.
// =========================================================================

export interface AuditRunResult {
  runId: number;
  score: number;
  totalPagesChecked: number;
  passedChecks: number;
  warningsCount: number;
  criticalCount: number;
  summary: Record<string, any>;
  issues: Array<{
    pageUrl: string;
    issueType: string;
    severity: AuditSeverity;
    description: string;
    recommendation: string | null;
  }>;
}

/**
 * Execute a comprehensive technical SEO audit.
 */
export async function runTechnicalSeoAudit(adminUserId?: number, adminUserName?: string): Promise<AuditRunResult> {
  const issues: AuditRunResult["issues"] = [];
  let passedChecks = 0;

  // 1. Fetch all published SEO page records
  const pages = await queryDb<SeoPageRecord>(
    `SELECT * FROM seo_pages WHERE is_published = 1 ORDER BY path ASC`
  );

  // 2. Fetch all active redirects
  const redirects = await queryDb<SeoRedirectRecord>(
    `SELECT * FROM seo_redirects WHERE is_active = 1`
  );

  // 3. Fetch tracked keywords
  const keywords = await queryDb<SeoKeywordRecord>(
    `SELECT * FROM seo_keywords WHERE status = 'active'`
  );

  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();

  // --- Per-Page Audit Checks ---
  for (const page of pages) {
    const pageUrl = page.path || "/";

    // Check 1: Meta Title Presence
    if (!page.meta_title || page.meta_title.trim() === "") {
      issues.push({
        pageUrl,
        issueType: "missing_title",
        severity: "critical",
        description: `Page '${pageUrl}' (${page.locale}) is missing a <title> tag.`,
        recommendation: "Define a descriptive meta title between 50 and 60 characters.",
      });
    } else {
      passedChecks++;
      const titleLen = page.meta_title.length;
      if (titleLen < 30) {
        issues.push({
          pageUrl,
          issueType: "short_title",
          severity: "warning",
          description: `Meta title is too short (${titleLen} chars): "${page.meta_title}".`,
          recommendation: "Expand title to 50-60 characters including primary focus keywords and branding.",
        });
      } else if (titleLen > 70) {
        issues.push({
          pageUrl,
          issueType: "long_title",
          severity: "warning",
          description: `Meta title exceeds 70 characters (${titleLen} chars) and will truncate on Google SERP.`,
          recommendation: "Shorten title to under 60 characters to prevent truncation in search snippets.",
        });
      } else {
        passedChecks++;
      }

      // Group titles for duplicate check (within same locale)
      const titleKey = `${page.locale}:${page.meta_title.trim().toLowerCase()}`;
      const existing = titleMap.get(titleKey) || [];
      existing.push(pageUrl);
      titleMap.set(titleKey, existing);
    }

    // Check 2: Meta Description Presence
    if (!page.meta_description || page.meta_description.trim() === "") {
      issues.push({
        pageUrl,
        issueType: "missing_description",
        severity: "critical",
        description: `Page '${pageUrl}' (${page.locale}) has no meta description snippet.`,
        recommendation: "Add a compelling meta description between 140 and 160 characters with clear call-to-action.",
      });
    } else {
      passedChecks++;
      const descLen = page.meta_description.length;
      if (descLen < 80) {
        issues.push({
          pageUrl,
          issueType: "short_description",
          severity: "warning",
          description: `Meta description is short (${descLen} chars): "${page.meta_description}".`,
          recommendation: "Expand description to 140-160 characters to maximize SERP snippet real estate.",
        });
      } else if (descLen > 170) {
        issues.push({
          pageUrl,
          issueType: "long_description",
          severity: "warning",
          description: `Meta description exceeds 170 characters (${descLen} chars) and will be truncated by Google.`,
          recommendation: "Trim description to 155 characters for complete SERP display.",
        });
      } else {
        passedChecks++;
      }

      // Group descriptions for duplicate check
      const descKey = `${page.locale}:${page.meta_description.trim().toLowerCase()}`;
      const existingDesc = descMap.get(descKey) || [];
      existingDesc.push(pageUrl);
      descMap.set(descKey, existingDesc);
    }

    // Check 3: Canonical URL Verification
    if (!page.canonical_url) {
      issues.push({
        pageUrl,
        issueType: "missing_canonical",
        severity: "warning",
        description: `Page '${pageUrl}' is missing an explicit canonical URL tag.`,
        recommendation: `Set canonical_url to 'https://www.xpertwebsolution.com${pageUrl === "/" ? "" : pageUrl}'.`,
      });
    } else if (!page.canonical_url.startsWith("https://www.xpertwebsolution.com")) {
      issues.push({
        pageUrl,
        issueType: "invalid_canonical",
        severity: "critical",
        description: `Canonical URL '${page.canonical_url}' does not point to the verified production domain.`,
        recommendation: "Ensure canonical URL uses 'https://www.xpertwebsolution.com'.",
      });
    } else {
      passedChecks++;
    }

    // Check 4: Inadvertent Noindex Check
    if (page.robots_index === false || (page.robots_index as any) === 0) {
      issues.push({
        pageUrl,
        issueType: "noindex_flag",
        severity: "warning",
        description: `Page '${pageUrl}' has robots_index = false and is blocked from search engine indexing.`,
        recommendation: "Verify whether this page is intended to be excluded from search engines.",
      });
    } else {
      passedChecks++;
    }

    // Check 5: Schema.org Type
    if (!page.schema_type) {
      issues.push({
        pageUrl,
        issueType: "missing_schema_type",
        severity: "recommendation",
        description: `No specific Schema.org type specified for '${pageUrl}'.`,
        recommendation: "Assign a Schema type like 'WebPage', 'Service', or 'SoftwareApplication'.",
      });
    } else {
      passedChecks++;
    }

    // Check 6: Focus Keyword in Title / Description
    if (page.focus_keyword && page.focus_keyword.trim() !== "") {
      const kw = page.focus_keyword.toLowerCase();
      const inTitle = (page.meta_title || "").toLowerCase().includes(kw);
      const inDesc = (page.meta_description || "").toLowerCase().includes(kw);

      if (!inTitle && !inDesc) {
        issues.push({
          pageUrl,
          issueType: "keyword_not_in_snippet",
          severity: "recommendation",
          description: `Focus keyword '${page.focus_keyword}' is missing from both title and description.`,
          recommendation: "Naturally incorporate the primary focus keyword into the title or first sentence of description.",
        });
      } else {
        passedChecks++;
      }
    }
  }

  // --- Cross-Page Duplicate Checks ---
  for (const [titleKey, urlList] of titleMap.entries()) {
    if (urlList.length > 1) {
      const [locale, title] = titleKey.split(":");
      issues.push({
        pageUrl: urlList.join(", "),
        issueType: "duplicate_title",
        severity: "warning",
        description: `Duplicate title tag shared across ${urlList.length} pages (${locale}): "${title}".`,
        recommendation: "Each public page must have a distinct, unique title tag tailored to its content.",
      });
    }
  }

  for (const [descKey, urlList] of descMap.entries()) {
    if (urlList.length > 1) {
      const [locale] = descKey.split(":");
      issues.push({
        pageUrl: urlList.join(", "),
        issueType: "duplicate_description",
        severity: "warning",
        description: `Duplicate meta description shared across ${urlList.length} pages (${locale}).`,
        recommendation: "Ensure each landing page features a unique value proposition in its description.",
      });
    }
  }

  // --- Redirect Rules Health Check ---
  for (const r of redirects) {
    if (r.source_url === r.destination_url) {
      issues.push({
        pageUrl: r.source_url,
        issueType: "redirect_self_loop",
        severity: "critical",
        description: `Infinite redirect loop: '${r.source_url}' points to itself.`,
        recommendation: "Delete or update this redirect rule immediately.",
      });
    } else {
      passedChecks++;
    }
  }

  // --- Severity Counts & Health Score Calculation ---
  let criticalCount = 0;
  let warningsCount = 0;
  let recommendationsCount = 0;

  for (const issue of issues) {
    if (issue.severity === "critical") criticalCount++;
    else if (issue.severity === "warning") warningsCount++;
    else if (issue.severity === "recommendation") recommendationsCount++;
  }

  // Score starts at 100: -12 per critical, -3 per warning, -1 per recommendation
  const rawScore = 100 - criticalCount * 12 - warningsCount * 3 - recommendationsCount * 1;
  const score = Math.max(0, Math.min(100, rawScore));

  const summary = {
    totalPagesChecked: pages.length,
    activeRedirectsChecked: redirects.length,
    activeKeywordsTracked: keywords.length,
    criticalCount,
    warningsCount,
    recommendationsCount,
    passedChecks,
    score,
    timestamp: new Date().toISOString(),
  };

  // 4. Save audit run to seo_audit_runs
  const runResult: any = await executeDb(
    `INSERT INTO seo_audit_runs (total_pages_checked, passed_checks, warnings_count, critical_count, score, audit_summary)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [pages.length, passedChecks, warningsCount, criticalCount, score, JSON.stringify(summary)]
  );

  const runId = runResult.insertId;

  // 5. Save issues to seo_audit_issues
  for (const issue of issues) {
    await executeDb(
      `INSERT INTO seo_audit_issues (run_id, page_url, issue_type, severity, description, recommendation)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [runId, issue.pageUrl, issue.issueType, issue.severity, issue.description, issue.recommendation]
    );
  }

  // Log to audit log
  await logAudit({
    userId: adminUserId,
    userName: adminUserName,
    action: "CREATE",
    module: "SEO_AUDIT",
    recordId: runId,
    details: `Executed technical SEO audit: Score ${score}/100 (${criticalCount} critical, ${warningsCount} warnings)`,
  });

  return {
    runId,
    score,
    totalPagesChecked: pages.length,
    passedChecks,
    warningsCount,
    criticalCount,
    summary,
    issues,
  };
}

/**
 * Retrieve the latest technical SEO audit run.
 */
export async function getLatestAuditRun(): Promise<{ run: SeoAuditRun | null; issues: SeoAuditIssue[] }> {
  try {
    const runs = await queryDb<SeoAuditRun>(
      `SELECT * FROM seo_audit_runs ORDER BY id DESC LIMIT 1`
    );

    if (runs.length === 0) {
      return { run: null, issues: [] };
    }

    const run = runs[0];
    const issues = await queryDb<SeoAuditIssue>(
      `SELECT * FROM seo_audit_issues WHERE run_id = ? ORDER BY FIELD(severity, 'critical', 'warning', 'recommendation', 'passed')`,
      [run.id]
    );

    return { run, issues };
  } catch (error) {
    console.error("[SEO Audit DB] Failed to fetch latest audit run:", error);
    return { run: null, issues: [] };
  }
}

/**
 * Retrieve audit run history.
 */
export async function getAuditHistory(limit: number = 10): Promise<SeoAuditRun[]> {
  try {
    return await queryDb<SeoAuditRun>(
      `SELECT * FROM seo_audit_runs ORDER BY id DESC LIMIT ?`,
      [limit]
    );
  } catch (error) {
    console.error("[SEO Audit DB] Failed to fetch audit history:", error);
    return [];
  }
}
