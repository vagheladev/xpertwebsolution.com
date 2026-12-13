import { queryDb, executeDb, logAudit } from "@/lib/db";
import {
  SeoPageRecord,
  SeoKeywordRecord,
  SeoRedirectRecord,
  SeoAuditRun,
  SeoAuditIssue,
  SeoIntegrationRecord,
  SeoConversionEvent,
  SeoRobotsConfig,
  SeoSitemapEntry,
} from "@/types/seo";
import { PRODUCT_ITEMS } from "@/data/products";
import { PROJECTS } from "@/data/projects";
import { INSIGHTS } from "@/data/insights";

// =========================================================================
// SEPARATE SEO DATABASE REPOSITORY (PHASE 3 MODULE 1)
// =========================================================================

/**
 * Retrieve SEO metadata for a specific page key and locale.
 */
export async function getSeoPageByKey(pageKey: string, locale: string = "en"): Promise<SeoPageRecord | null> {
  try {
    const rows = await queryDb<SeoPageRecord>(
      `SELECT * FROM seo_pages WHERE page_key = ? AND locale = ? AND is_published = 1 LIMIT 1`,
      [pageKey, locale]
    );
    if (rows.length > 0) return rows[0];

    // Fallback to English if localized entry not found
    if (locale !== "en") {
      const fallback = await queryDb<SeoPageRecord>(
        `SELECT * FROM seo_pages WHERE page_key = ? AND locale = 'en' AND is_published = 1 LIMIT 1`,
        [pageKey]
      );
      if (fallback.length > 0) return fallback[0];
    }
    return null;
  } catch (error) {
    console.error(`[SEO DB] Failed to get page SEO for ${pageKey}:${locale}:`, error);
    return null;
  }
}

/**
 * List all SEO page records for administrative editor.
 */
export async function getAllSeoPages(locale?: string): Promise<SeoPageRecord[]> {
  try {
    if (locale) {
      return await queryDb<SeoPageRecord>(
        `SELECT * FROM seo_pages WHERE locale = ? ORDER BY page_key ASC`,
        [locale]
      );
    }
    return await queryDb<SeoPageRecord>(`SELECT * FROM seo_pages ORDER BY page_key ASC, locale ASC`);
  } catch (error) {
    console.error("[SEO DB] Failed to list all SEO pages:", error);
    return [];
  }
}

/**
 * Insert or update a page SEO record.
 */
export async function upsertSeoPage(page: Partial<SeoPageRecord>, adminUserId?: number, adminUserName?: string): Promise<boolean> {
  try {
    const sql = `
      INSERT INTO seo_pages (
        page_key, locale, path, meta_title, meta_description, canonical_url,
        focus_keyword, secondary_keywords, og_title, og_description, og_image,
        twitter_card, robots_index, robots_follow, schema_type, custom_schema, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        path = VALUES(path),
        meta_title = VALUES(meta_title),
        meta_description = VALUES(meta_description),
        canonical_url = VALUES(canonical_url),
        focus_keyword = VALUES(focus_keyword),
        secondary_keywords = VALUES(secondary_keywords),
        og_title = VALUES(og_title),
        og_description = VALUES(og_description),
        og_image = VALUES(og_image),
        twitter_card = VALUES(twitter_card),
        robots_index = VALUES(robots_index),
        robots_follow = VALUES(robots_follow),
        schema_type = VALUES(schema_type),
        custom_schema = VALUES(custom_schema),
        is_published = VALUES(is_published)
    `;

    const secKeywords = Array.isArray(page.secondary_keywords)
      ? JSON.stringify(page.secondary_keywords)
      : null;
    const custSchema = page.custom_schema ? JSON.stringify(page.custom_schema) : null;

    await executeDb(sql, [
      page.page_key,
      page.locale || "en",
      page.path || "/",
      page.meta_title,
      page.meta_description,
      page.canonical_url || null,
      page.focus_keyword || null,
      secKeywords,
      page.og_title || null,
      page.og_description || null,
      page.og_image || "/og-image.png",
      page.twitter_card || "summary_large_image",
      page.robots_index !== false ? 1 : 0,
      page.robots_follow !== false ? 1 : 0,
      page.schema_type || "WebPage",
      custSchema,
      page.is_published !== false ? 1 : 0,
    ]);

    await logAudit({
      userId: adminUserId,
      userName: adminUserName,
      action: "UPSERT",
      module: "SEO_PAGE",
      recordId: `${page.page_key}:${page.locale}`,
      details: `Updated SEO metadata for page ${page.page_key} (${page.locale})`,
    });

    return true;
  } catch (error) {
    console.error("[SEO DB] Failed to upsert SEO page:", error);
    throw error;
  }
}

/**
 * =========================================================================
 * REDIRECT MANAGER DATABASE OPERATIONS (PHASE 3 MODULE 1)
 * =========================================================================
 */

/**
 * List all SEO redirects for the admin management view.
 */
export async function getAllRedirects(): Promise<SeoRedirectRecord[]> {
  try {
    return await queryDb<SeoRedirectRecord>(
      `SELECT * FROM seo_redirects ORDER BY id DESC`
    );
  } catch (error) {
    console.error("[SEO DB] Failed to fetch all redirects:", error);
    return [];
  }
}

/**
 * List all active SEO redirects (used by middleware / routing).
 */
export async function getActiveRedirects(): Promise<SeoRedirectRecord[]> {
  try {
    return await queryDb<SeoRedirectRecord>(
      `SELECT * FROM seo_redirects WHERE is_active = 1 ORDER BY source_url ASC`
    );
  } catch (error) {
    console.error("[SEO DB] Failed to fetch active redirects:", error);
    return [];
  }
}

/**
 * Create a new redirect rule with comprehensive loop and collision guards.
 */
export async function createRedirect(
  data: {
    source_url: string;
    destination_url: string;
    http_status?: number;
    is_active?: boolean;
    notes?: string | null;
  },
  adminUserId?: number,
  adminUserName?: string
): Promise<number> {
  let source = data.source_url.trim();
  let destination = data.destination_url.trim();

  // Normalize source URL
  if (!source.startsWith("/")) {
    source = `/${source}`;
  }
  if (source.length > 1 && source.endsWith("/")) {
    source = source.slice(0, -1);
  }

  // Prevent direct self-redirect loops
  if (source === destination || source === destination.replace(/\/$/, "")) {
    throw new Error("Source and destination URLs cannot be identical (would cause an infinite redirect loop).");
  }

  // Prevent circular 2-hop chains (e.g. A -> B and B -> A)
  const circularCheck = await queryDb<SeoRedirectRecord>(
    `SELECT * FROM seo_redirects WHERE source_url = ? AND destination_url = ? LIMIT 1`,
    [destination, source]
  );
  if (circularCheck.length > 0) {
    throw new Error(`Circular redirect loop detected: '${destination}' already redirects back to '${source}'.`);
  }

  // Check for duplicate source path
  const duplicateCheck = await queryDb<SeoRedirectRecord>(
    `SELECT * FROM seo_redirects WHERE source_url = ? LIMIT 1`,
    [source]
  );
  if (duplicateCheck.length > 0) {
    throw new Error(`A redirect rule already exists for '${source}' (ID: ${duplicateCheck[0].id}). Update the existing rule instead.`);
  }

  const httpStatus = data.http_status === 302 ? 302 : 301;
  const isActive = data.is_active !== false ? 1 : 0;

  const result: any = await executeDb(
    `INSERT INTO seo_redirects (source_url, destination_url, http_status, is_active, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [source, destination, httpStatus, isActive, data.notes || null]
  );

  await logAudit({
    userId: adminUserId,
    userName: adminUserName,
    action: "CREATE",
    module: "SEO_REDIRECT",
    recordId: result.insertId,
    details: `Created ${httpStatus} redirect: ${source} -> ${destination}`,
  });

  return result.insertId;
}

/**
 * Update an existing redirect rule.
 */
export async function updateRedirect(
  id: number,
  data: Partial<SeoRedirectRecord>,
  adminUserId?: number,
  adminUserName?: string
): Promise<boolean> {
  const current = await queryDb<SeoRedirectRecord>(`SELECT * FROM seo_redirects WHERE id = ? LIMIT 1`, [id]);
  if (current.length === 0) {
    throw new Error("Redirect rule not found");
  }

  const existing = current[0];
  let destination = (data.destination_url !== undefined ? data.destination_url : existing.destination_url).trim();
  const source = existing.source_url;

  if (source === destination || source === destination.replace(/\/$/, "")) {
    throw new Error("Source and destination URLs cannot be identical (would cause an infinite redirect loop).");
  }

  const httpStatus = data.http_status ? (data.http_status === 302 ? 302 : 301) : existing.http_status;
  const isActive = data.is_active !== undefined ? (data.is_active ? 1 : 0) : existing.is_active;
  const notes = data.notes !== undefined ? data.notes : existing.notes;

  await executeDb(
    `UPDATE seo_redirects
     SET destination_url = ?, http_status = ?, is_active = ?, notes = ?
     WHERE id = ?`,
    [destination, httpStatus, isActive, notes, id]
  );

  await logAudit({
    userId: adminUserId,
    userName: adminUserName,
    action: "UPDATE",
    module: "SEO_REDIRECT",
    recordId: id,
    details: `Updated redirect ID ${id}: ${source} -> ${destination} (${httpStatus})`,
  });

  return true;
}

/**
 * Delete a redirect rule.
 */
export async function deleteRedirect(id: number, adminUserId?: number, adminUserName?: string): Promise<boolean> {
  const current = await queryDb<SeoRedirectRecord>(`SELECT * FROM seo_redirects WHERE id = ? LIMIT 1`, [id]);
  if (current.length === 0) return false;

  await executeDb(`DELETE FROM seo_redirects WHERE id = ?`, [id]);

  await logAudit({
    userId: adminUserId,
    userName: adminUserName,
    action: "DELETE",
    module: "SEO_REDIRECT",
    recordId: id,
    details: `Deleted redirect ID ${id} (${current[0].source_url} -> ${current[0].destination_url})`,
  });

  return true;
}

/**
 * Record a hit on a redirect rule asynchronously.
 */
export async function incrementRedirectHit(id: number): Promise<void> {
  try {
    await executeDb(`UPDATE seo_redirects SET hit_count = hit_count + 1 WHERE id = ?`, [id]);
  } catch {
    // Non-blocking telemetry
  }
}

/**
 * Keyword Manager Database Operations
 */
export async function getAllKeywords(): Promise<SeoKeywordRecord[]> {
  try {
    return await queryDb<SeoKeywordRecord>(`SELECT * FROM seo_keywords ORDER BY priority DESC, keyword ASC`);
  } catch (error) {
    console.error("[SEO DB] Failed to fetch keywords:", error);
    return [];
  }
}

export async function addKeyword(data: Partial<SeoKeywordRecord>, adminUserId?: number, adminUserName?: string): Promise<number> {
  const result: any = await executeDb(
    `INSERT INTO seo_keywords (keyword, search_intent, target_country, target_language, target_page, priority, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.keyword,
      data.search_intent || "commercial",
      data.target_country || "IN",
      data.target_language || "en",
      data.target_page || null,
      data.priority || 1,
      data.status || "active",
      data.notes || null,
    ]
  );

  await logAudit({
    userId: adminUserId,
    userName: adminUserName,
    action: "CREATE",
    module: "SEO_KEYWORD",
    recordId: result.insertId,
    details: `Added new target keyword: "${data.keyword}"`,
  });

  return result.insertId;
}

/**
 * Record an organic conversion event.
 */
export async function recordConversionEvent(event: Partial<SeoConversionEvent>): Promise<void> {
  try {
    await executeDb(
      `INSERT INTO seo_conversion_events (event_name, page_path, traffic_source, utm_source, utm_medium, utm_campaign, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        event.event_name,
        event.page_path || "/",
        event.traffic_source || "organic",
        event.utm_source || null,
        event.utm_medium || null,
        event.utm_campaign || null,
        event.payload ? JSON.stringify(event.payload) : null,
      ]
    );
  } catch (error) {
    console.error("[SEO DB] Failed to log conversion event:", error);
  }
}

/**
 * =========================================================================
 * SITEMAP GENERATION ENGINE (PHASE 3 MODULE 1)
 * =========================================================================
 * Generates dynamic sitemap entries from seo_pages with actual modification
 * timestamps and localized alternates. Only includes published, indexable pages.
 */
export async function getSitemapEntries(): Promise<SeoSitemapEntry[]> {
  const baseUrl = "https://www.xpertwebsolution.com";
  const entries: SeoSitemapEntry[] = [];
  const handledPaths = new Set<string>();

  try {
    // 1. Fetch published, indexable pages from seo_pages
    const pages = await queryDb<SeoPageRecord>(
      `SELECT * FROM seo_pages WHERE is_published = 1 AND robots_index = 1 ORDER BY page_key ASC, locale ASC`
    );

    // Group records by page_key
    const pageKeyGroups: Record<string, SeoPageRecord[]> = {};
    for (const p of pages) {
      if (!pageKeyGroups[p.page_key]) pageKeyGroups[p.page_key] = [];
      pageKeyGroups[p.page_key].push(p);
    }

    for (const [key, group] of Object.entries(pageKeyGroups)) {
      const enPage = group.find((p) => p.locale === "en") || group[0];
      const normPath = enPage.path.startsWith("/") ? enPage.path : `/${enPage.path}`;
      const primaryUrl = normPath === "/" ? baseUrl : `${baseUrl}${normPath}`;

      // Build hreflang alternates for Google
      const languages: Record<string, string> = {
        "x-default": primaryUrl,
      };
      for (const p of group) {
        let rawPath = p.path.startsWith("/") ? p.path : `/${p.path}`;
        let langPath = rawPath;
        if (p.locale !== "en") {
          if (!langPath.startsWith(`/${p.locale}`)) {
            langPath = `/${p.locale}${langPath === "/" ? "" : langPath}`;
          }
        } else if (langPath === "/") {
          langPath = "";
        }
        languages[p.locale] = `${baseUrl}${langPath}`;
      }

      // Semantic priorities & change frequencies
      let priority = 0.8;
      let changeFrequency: SeoSitemapEntry["changeFrequency"] = "weekly";
      if (key === "home") {
        priority = 1.0;
        changeFrequency = "daily";
      } else if (key === "services" || key === "ai_solutions" || key.startsWith("service_")) {
        priority = 0.9;
        changeFrequency = "weekly";
      } else if (key === "products" || key === "projects" || key === "insights") {
        priority = 0.85;
        changeFrequency = "weekly";
      } else if (key === "about" || key === "contact") {
        priority = 0.75;
        changeFrequency = "monthly";
      }

      const lastMod = enPage.updated_at ? new Date(enPage.updated_at) : new Date("2026-11-26");

      entries.push({
        url: primaryUrl,
        lastModified: lastMod,
        changeFrequency,
        priority,
        alternates: {
          languages,
        },
      });
      handledPaths.add(normPath);
    }
  } catch (error) {
    console.error("[SEO DB] Failed to query seo_pages for sitemap:", error);
  }

  // 2. Add published Products (from PRODUCT_ITEMS)
  for (const prod of PRODUCT_ITEMS) {
    const prodPath = `/products/${prod.id}`;
    if (!handledPaths.has(prodPath)) {
      entries.push({
        url: `${baseUrl}${prodPath}`,
        lastModified: new Date("2026-11-20"),
        changeFrequency: "weekly",
        priority: 0.85,
      });
      handledPaths.add(prodPath);
    }
  }

  // 3. Add published Projects
  for (const proj of PROJECTS) {
    const projPath = `/projects#${proj.slug}`;
    if (!handledPaths.has(projPath)) {
      entries.push({
        url: `${baseUrl}/projects`,
        lastModified: new Date("2026-11-20"),
        changeFrequency: "weekly",
        priority: 0.8,
      });
      break;
    }
  }

  // 4. Add dynamic published Insights / Tech Articles from database
  try {
    const liveArticles = await queryDb<any>(
      "SELECT slug, published_at, updated_at FROM articles WHERE status = 'published' ORDER BY published_at DESC"
    );
    for (const art of liveArticles) {
      const artPath = `/insights/${art.slug}`;
      if (!handledPaths.has(artPath)) {
        entries.push({
          url: `${baseUrl}${artPath}`,
          lastModified: art.updated_at ? new Date(art.updated_at) : (art.published_at ? new Date(art.published_at) : new Date("2026-11-26")),
          changeFrequency: "weekly",
          priority: 0.85,
          alternates: {
            languages: {
              "x-default": `${baseUrl}${artPath}`,
              "en": `${baseUrl}${artPath}`,
              "hi": `${baseUrl}/insights/${art.slug}?lang=hi`,
              "gu": `${baseUrl}/insights/${art.slug}?lang=gu`,
            },
          },
        });
        handledPaths.add(artPath);
      }
    }
  } catch (err) {
    console.error("[SEO DB] Failed to load dynamic articles for sitemap:", err);
  }

  // Also ensure /insights index is present
  if (!handledPaths.has("/insights")) {
    entries.push({
      url: `${baseUrl}/insights`,
      lastModified: new Date("2026-11-26"),
      changeFrequency: "weekly",
      priority: 0.85,
    });
    handledPaths.add("/insights");
  }

  // 4B. Add Country-wise Core Service Landing Pages (Phase 4 Section 7)
  const countryLandingPaths = [
    "/us/software-development",
    "/uk/web-development",
    "/ca/it-outsourcing",
    "/au/mobile-app-development",
    "/in/php-development",
  ];
  for (const cPath of countryLandingPaths) {
    if (!handledPaths.has(cPath)) {
      entries.push({
        url: `${baseUrl}${cPath}`,
        lastModified: new Date("2026-11-28"),
        changeFrequency: "weekly",
        priority: 0.85,
      });
      handledPaths.add(cPath);
    }
  }

  // 4C. Add Dedicated AI Solutions Submenu Pages
  const aiSolutionPaths = [
    "/ai-solutions/autonomous-ai-agents",
    "/ai-solutions/multi-agent-systems",
    "/ai-solutions/ai-business-assistants",
    "/ai-solutions/context-aware-ai-chatbots",
    "/ai-solutions/enterprise-rag-applications",
    "/ai-solutions/ai-document-processing",
    "/ai-solutions/intelligent-workflow-automation",
    "/ai-solutions/custom-ai-llm-integrations",
  ];
  for (const aiPath of aiSolutionPaths) {
    if (!handledPaths.has(aiPath)) {
      entries.push({
        url: `${baseUrl}${aiPath}`,
        lastModified: new Date("2026-12-04"),
        changeFrequency: "weekly",
        priority: 0.9,
      });
      handledPaths.add(aiPath);
    }
  }

  // 5. Fallback safety guarantee
  if (entries.length === 0) {
    const coreDefaults = [
      { path: "", priority: 1.0, freq: "daily" as const },
      { path: "/ai-solutions", priority: 0.9, freq: "weekly" as const },
      { path: "/services", priority: 0.9, freq: "weekly" as const },
      { path: "/products", priority: 0.85, freq: "weekly" as const },
      { path: "/projects", priority: 0.8, freq: "weekly" as const },
      { path: "/insights", priority: 0.8, freq: "weekly" as const },
      { path: "/about", priority: 0.75, freq: "monthly" as const },
      { path: "/contact", priority: 0.75, freq: "monthly" as const },
    ];
    for (const c of coreDefaults) {
      entries.push({
        url: `${baseUrl}${c.path}`,
        lastModified: new Date("2026-11-26"),
        changeFrequency: c.freq,
        priority: c.priority,
      });
    }
  }

  return entries;
}

/**
 * =========================================================================
 * ROBOTS.TXT CONFIGURATION ENGINE (PHASE 3 MODULE 1)
 * =========================================================================
 */
export async function getRobotsConfig(): Promise<SeoRobotsConfig> {
  const defaultRules: SeoRobotsConfig = {
    allow: ["/", "/favicon.ico", "/logo.png", "/_next/static/"],
    disallow: ["/admin", "/admin/", "/api/", "/dashboard", "/login"],
    sitemapUrl: "https://www.xpertwebsolution.com/sitemap.xml",
    crawlDelay: undefined,
    customRules: "",
    isStaging: process.env.NODE_ENV !== "production" && process.env.APP_ENV === "staging",
  };

  try {
    const rows = await queryDb<{ setting_value: string }>(
      `SELECT setting_value FROM system_settings WHERE setting_key = 'seo_robots_config' LIMIT 1`
    );
    if (rows.length > 0 && rows[0].setting_value) {
      const parsed = JSON.parse(rows[0].setting_value);
      return {
        ...defaultRules,
        ...parsed,
      };
    }
  } catch (error) {
    console.error("[SEO DB] Failed to load robots config:", error);
  }

  return defaultRules;
}

export async function updateRobotsConfig(
  config: Partial<SeoRobotsConfig>,
  adminUserId?: number,
  adminUserName?: string
): Promise<boolean> {
  try {
    // Safety check: ensure admin cannot accidentally disallow "/" in production
    const disallow = (config.disallow || []).filter((path) => path.trim() !== "/" && path.trim() !== "/*");
    const safeConfig: SeoRobotsConfig = {
      allow: config.allow || ["/"],
      disallow,
      crawlDelay: config.crawlDelay,
      sitemapUrl: config.sitemapUrl || "https://www.xpertwebsolution.com/sitemap.xml",
      customRules: config.customRules || "",
      isStaging: !!config.isStaging,
    };

    const json = JSON.stringify(safeConfig);
    await executeDb(
      `INSERT INTO system_settings (setting_key, setting_value, setting_group)
       VALUES ('seo_robots_config', ?, 'seo')
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [json]
    );

    await logAudit({
      userId: adminUserId,
      userName: adminUserName,
      action: "UPDATE",
      module: "SEO_ROBOTS",
      recordId: "seo_robots_config",
      details: "Updated robots.txt configuration",
    });

    return true;
  } catch (error) {
    console.error("[SEO DB] Failed to update robots config:", error);
    throw error;
  }
}
