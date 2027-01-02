import { executeDb, queryDb } from "@/lib/db";

export interface CmsSectionItem {
  id: string;
  type: "heading_paragraph" | "features" | "benefits" | "cta" | "faq" | "image_media";
  heading: string;
  headingLevel: "h1" | "h2" | "h3";
  body: string;
  items: string[];
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface CmsFaqItem {
  question: string;
  answer: string;
}

export interface CmsSubcategoryOption {
  id: string;
  label: string;
  url: string;
  slug: string;
  mainCategory: "ai-solutions" | "products";
}

export async function ensureCmsPagesSchema() {
  await executeDb(`
    CREATE TABLE IF NOT EXISTS cms_pages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      main_category VARCHAR(64) NOT NULL,
      subcategory_id VARCHAR(120) NOT NULL,
      subcategory_label VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      subtitle VARCHAR(500) NULL,
      slug VARCHAR(255) NOT NULL,
      short_description TEXT NULL,
      featured_image VARCHAR(500) NULL,
      hero_badge VARCHAR(120) NULL,
      rich_content LONGTEXT NULL,
      sections_json LONGTEXT NULL,
      faqs_json LONGTEXT NULL,
      cta_title VARCHAR(255) NULL,
      cta_description TEXT NULL,
      cta_button_label VARCHAR(120) NULL,
      cta_button_url VARCHAR(500) NULL,
      meta_title VARCHAR(255) NULL,
      meta_description VARCHAR(500) NULL,
      focus_keyword VARCHAR(255) NULL,
      seo_keywords TEXT NULL,
      canonical_url VARCHAR(500) NULL,
      og_title VARCHAR(255) NULL,
      og_description VARCHAR(500) NULL,
      og_image VARCHAR(500) NULL,
      status ENUM('draft','published','unpublished','scheduled') NOT NULL DEFAULT 'draft',
      scheduled_at DATETIME NULL,
      created_by VARCHAR(150) NULL,
      updated_by VARCHAR(150) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_cms_cat_slug (main_category, slug),
      KEY idx_cms_cat_sub (main_category, subcategory_id),
      KEY idx_cms_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

function extractSlugFromUrl(url: string, fallbackId: string): string {
  const clean = String(url || "").trim();
  if (clean.includes("#")) {
    return clean.split("#")[1].trim() || fallbackId;
  }
  const parts = clean.split("/").filter(Boolean);
  return parts[parts.length - 1] || fallbackId;
}

export async function getMenuCategoriesAndSubcategories(): Promise<{
  categories: Array<{ id: "ai-solutions" | "products"; label: string }>;
  subcategories: CmsSubcategoryOption[];
}> {
  const categories: Array<{ id: "ai-solutions" | "products"; label: string }> = [
    { id: "ai-solutions", label: "AI Solutions" },
    { id: "products", label: "Products" },
  ];
  const subcategories: CmsSubcategoryOption[] = [];

  try {
    const rows: any[] = await queryDb(`SELECT menus_json FROM site_menus_config LIMIT 1`);
    if (rows.length > 0 && rows[0].menus_json) {
      const menus = typeof rows[0].menus_json === "string" ? JSON.parse(rows[0].menus_json) : rows[0].menus_json;
      if (Array.isArray(menus)) {
        for (const m of menus) {
          if (m.id === "ai-solutions" || m.id === "products") {
            const subs = Array.isArray(m.submenus) ? m.submenus : [];
            for (const s of subs) {
              subcategories.push({
                id: String(s.id || ""),
                label: String(s.label || s.id || ""),
                url: String(s.url || ""),
                slug: extractSlugFromUrl(String(s.url || ""), String(s.id || "")),
                mainCategory: m.id,
              });
            }
          }
        }
      }
    }
  } catch (err) {
    console.error("[CMS] Failed to load menu subcategories:", err);
  }

  return { categories, subcategories };
}

export async function getCmsPageBySlug(
  mainCategory: "ai-solutions" | "products",
  slug: string
): Promise<any | null> {
  try {
    await ensureCmsPagesSchema();
    const rows: any[] = await queryDb(
      `SELECT * FROM cms_pages WHERE main_category = ? AND slug = ? LIMIT 1`,
      [mainCategory, slug]
    );
    if (!rows.length) return null;
    const row = rows[0];
    return {
      ...row,
      sections: safeJsonParse(row.sections_json, []),
      faqs: safeJsonParse(row.faqs_json, []),
    };
  } catch {
    return null;
  }
}

export function safeJsonParse<T>(val: any, fallback: T): T {
  if (!val) return fallback;
  if (typeof val !== "string") return val as T;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}
