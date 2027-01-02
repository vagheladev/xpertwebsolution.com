import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  ensureCmsPagesSchema,
  getMenuCategoriesAndSubcategories,
  safeJsonParse,
} from "@/lib/cms-db";

function normalizeSlug(input: string): string {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(req: NextRequest) {
  try {
    await ensureCmsPagesSchema();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id") || 0);
    const category = String(searchParams.get("category") || "").trim();
    const subcategory = String(searchParams.get("subcategory") || "").trim();
    const status = String(searchParams.get("status") || "").trim();
    const search = String(searchParams.get("search") || "").trim().toLowerCase();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const { categories, subcategories } = await getMenuCategoriesAndSubcategories();

    if (id) {
      const rows: any[] = await queryDb(`SELECT * FROM cms_pages WHERE id = ? LIMIT 1`, [id]);
      if (!rows.length) {
        return NextResponse.json({ success: false, message: "CMS Page not found." }, { status: 404 });
      }
      const r = rows[0];
      return NextResponse.json({
        success: true,
        page: {
          ...r,
          sections: safeJsonParse(r.sections_json, []),
          faqs: safeJsonParse(r.faqs_json, []),
        },
        categories,
        subcategories,
      });
    }

    const where: string[] = ["1=1"];
    const params: any[] = [];

    if (category && category !== "all") {
      where.push("main_category = ?");
      params.push(category);
    }
    if (subcategory && subcategory !== "all") {
      where.push("subcategory_id = ?");
      params.push(subcategory);
    }
    if (status && status !== "all") {
      where.push("status = ?");
      params.push(status);
    }
    if (search) {
      where.push("(LOWER(title) LIKE ? OR LOWER(slug) LIKE ? OR LOWER(subcategory_label) LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereSql = where.join(" AND ");
    const countRows: any[] = await queryDb(`SELECT COUNT(*) AS cnt FROM cms_pages WHERE ${whereSql}`, params);
    const total = Number(countRows[0]?.cnt || 0);
    const offset = (page - 1) * limit;

    const rows: any[] = await queryDb(
      `SELECT * FROM cms_pages WHERE ${whereSql} ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const pages = rows.map((r) => ({
      ...r,
      sections: safeJsonParse(r.sections_json, []),
      faqs: safeJsonParse(r.faqs_json, []),
    }));

    return NextResponse.json({
      success: true,
      pages,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories,
      subcategories,
    });
  } catch (err: any) {
    console.error("[CMS Pages GET] Error:", err);
    return NextResponse.json({ success: false, message: err.message || "Failed to load CMS pages." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureCmsPagesSchema();
    const body = await req.json();
    const { action, actorName = "Admin" } = body;

    if (action === "create" || action === "update") {
      const id = Number(body.id || 0);
      const mainCategory = body.main_category === "products" ? "products" : "ai-solutions";
      const subcategoryId = String(body.subcategory_id || "").trim();
      const subcategoryLabel = String(body.subcategory_label || subcategoryId).trim();
      const title = String(body.title || "").trim();
      const slug = normalizeSlug(body.slug || title);
      const status = ["draft", "published", "unpublished", "scheduled"].includes(body.status)
        ? body.status
        : "draft";

      if (!title || !slug || !subcategoryId) {
        return NextResponse.json(
          { success: false, message: "Main Category, Subcategory, Page Title, and URL Slug are required." },
          { status: 400 }
        );
      }

      // Unique slug validation within main_category
      const dupSlug: any[] = await queryDb(
        `SELECT id FROM cms_pages WHERE main_category = ? AND slug = ? AND id != ? LIMIT 1`,
        [mainCategory, slug, id]
      );
      if (dupSlug.length > 0) {
        return NextResponse.json(
          { success: false, message: `Slug "${slug}" already exists under ${mainCategory}. Please use a unique slug.` },
          { status: 409 }
        );
      }

      const sectionsJson = JSON.stringify(Array.isArray(body.sections) ? body.sections : []);
      const faqsJson = JSON.stringify(Array.isArray(body.faqs) ? body.faqs : []);
      const scheduledAt = status === "scheduled" && body.scheduled_at ? String(body.scheduled_at).slice(0, 19).replace("T", " ") : null;

      if (action === "create") {
        const ins: any = await executeDb(
          `INSERT INTO cms_pages
            (main_category, subcategory_id, subcategory_label, title, subtitle, slug, short_description,
             featured_image, hero_badge, rich_content, sections_json, faqs_json,
             cta_title, cta_description, cta_button_label, cta_button_url,
             meta_title, meta_description, focus_keyword, seo_keywords, canonical_url,
             og_title, og_description, og_image, status, scheduled_at, created_by, updated_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            mainCategory,
            subcategoryId,
            subcategoryLabel,
            title,
            body.subtitle || null,
            slug,
            body.short_description || null,
            body.featured_image || null,
            body.hero_badge || null,
            body.rich_content || null,
            sectionsJson,
            faqsJson,
            body.cta_title || null,
            body.cta_description || null,
            body.cta_button_label || null,
            body.cta_button_url || null,
            body.meta_title || title,
            body.meta_description || body.short_description || null,
            body.focus_keyword || null,
            body.seo_keywords || null,
            body.canonical_url || null,
            body.og_title || body.meta_title || title,
            body.og_description || body.meta_description || body.short_description || null,
            body.og_image || body.featured_image || null,
            status,
            scheduledAt,
            actorName,
            actorName,
          ]
        );
        await logAudit({
          userName: actorName,
          action: "CMS_PAGE_CREATED",
          module: "cms_pages",
          recordId: Number(ins.insertId),
          details: `Created CMS page "${title}" (${mainCategory}/${slug}) [${status}]`,
        });
        return NextResponse.json({ success: true, id: Number(ins.insertId), message: "CMS Page created successfully." });
      } else {
        if (!id) {
          return NextResponse.json({ success: false, message: "Missing page ID for update." }, { status: 400 });
        }
        await executeDb(
          `UPDATE cms_pages SET
            main_category = ?, subcategory_id = ?, subcategory_label = ?, title = ?, subtitle = ?, slug = ?,
            short_description = ?, featured_image = ?, hero_badge = ?, rich_content = ?, sections_json = ?, faqs_json = ?,
            cta_title = ?, cta_description = ?, cta_button_label = ?, cta_button_url = ?,
            meta_title = ?, meta_description = ?, focus_keyword = ?, seo_keywords = ?, canonical_url = ?,
            og_title = ?, og_description = ?, og_image = ?, status = ?, scheduled_at = ?, updated_by = ?
           WHERE id = ?`,
          [
            mainCategory,
            subcategoryId,
            subcategoryLabel,
            title,
            body.subtitle || null,
            slug,
            body.short_description || null,
            body.featured_image || null,
            body.hero_badge || null,
            body.rich_content || null,
            sectionsJson,
            faqsJson,
            body.cta_title || null,
            body.cta_description || null,
            body.cta_button_label || null,
            body.cta_button_url || null,
            body.meta_title || title,
            body.meta_description || body.short_description || null,
            body.focus_keyword || null,
            body.seo_keywords || null,
            body.canonical_url || null,
            body.og_title || body.meta_title || title,
            body.og_description || body.meta_description || body.short_description || null,
            body.og_image || body.featured_image || null,
            status,
            scheduledAt,
            actorName,
            id,
          ]
        );
        await logAudit({
          userName: actorName,
          action: "CMS_PAGE_UPDATED",
          module: "cms_pages",
          recordId: id,
          details: `Updated CMS page "${title}" (${mainCategory}/${slug}) [${status}]`,
        });
        return NextResponse.json({ success: true, id, message: "CMS Page updated successfully." });
      }
    }

    if (action === "duplicate") {
      const id = Number(body.id || 0);
      const rows: any[] = await queryDb(`SELECT * FROM cms_pages WHERE id = ? LIMIT 1`, [id]);
      if (!rows.length) {
        return NextResponse.json({ success: false, message: "Source page not found." }, { status: 404 });
      }
      const src = rows[0];
      const newSlug = `${src.slug}-copy-${Date.now().toString().slice(-4)}`;
      const ins: any = await executeDb(
        `INSERT INTO cms_pages
          (main_category, subcategory_id, subcategory_label, title, subtitle, slug, short_description,
           featured_image, hero_badge, rich_content, sections_json, faqs_json,
           cta_title, cta_description, cta_button_label, cta_button_url,
           meta_title, meta_description, focus_keyword, seo_keywords, canonical_url,
           og_title, og_description, og_image, status, created_by, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`,
        [
          src.main_category,
          src.subcategory_id,
          src.subcategory_label,
          `${src.title} (Copy)`,
          src.subtitle,
          newSlug,
          src.short_description,
          src.featured_image,
          src.hero_badge,
          src.rich_content,
          src.sections_json,
          src.faqs_json,
          src.cta_title,
          src.cta_description,
          src.cta_button_label,
          src.cta_button_url,
          src.meta_title,
          src.meta_description,
          src.focus_keyword,
          src.seo_keywords,
          src.canonical_url,
          src.og_title,
          src.og_description,
          src.og_image,
          actorName,
          actorName,
        ]
      );
      return NextResponse.json({ success: true, id: Number(ins.insertId), message: "CMS Page duplicated as Draft." });
    }

    if (action === "update_status") {
      const id = Number(body.id || 0);
      const status = ["draft", "published", "unpublished", "scheduled"].includes(body.status)
        ? body.status
        : "draft";
      await executeDb(`UPDATE cms_pages SET status = ?, updated_by = ? WHERE id = ?`, [status, actorName, id]);
      return NextResponse.json({ success: true, message: `Page status changed to ${status}.` });
    }

    if (action === "delete") {
      const id = Number(body.id || 0);
      await executeDb(`DELETE FROM cms_pages WHERE id = ?`, [id]);
      await logAudit({
        userName: actorName,
        action: "CMS_PAGE_DELETED",
        module: "cms_pages",
        recordId: id,
        details: `Deleted CMS page ID ${id}`,
      });
      return NextResponse.json({ success: true, message: "CMS Page deleted." });
    }

    return NextResponse.json({ success: false, message: "Unknown action." }, { status: 400 });
  } catch (err: any) {
    console.error("[CMS Pages POST] Error:", err);
    return NextResponse.json({ success: false, message: err.message || "CMS operation failed." }, { status: 500 });
  }
}
