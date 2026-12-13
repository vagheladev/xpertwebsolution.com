import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { DEFAULT_NAV_MENUS } from "@/data/navigation-menus";
import type { SiteMenuItem } from "@/types/navigation";

export const dynamic = "force-dynamic";

async function ensureMenusTable() {
  await executeDb(`
    CREATE TABLE IF NOT EXISTS site_menus_config (
      id INT NOT NULL PRIMARY KEY,
      menus_json LONGTEXT NOT NULL,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

export async function GET() {
  try {
    await ensureMenusTable();
    const rows = await queryDb<{ menus_json: string; updated_at: string }>(
      "SELECT menus_json, updated_at FROM site_menus_config WHERE id = 1 LIMIT 1"
    );

    if (rows.length > 0 && rows[0].menus_json) {
      const parsed = JSON.parse(rows[0].menus_json) as SiteMenuItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json({
          success: true,
          source: "database",
          menus: parsed,
          updatedAt: rows[0].updated_at,
        });
      }
    }

    // Seed defaults into DB on first run
    await executeDb(
      `INSERT INTO site_menus_config (id, menus_json) VALUES (1, ?)
       ON DUPLICATE KEY UPDATE menus_json = VALUES(menus_json)`,
      [JSON.stringify(DEFAULT_NAV_MENUS)]
    );

    return NextResponse.json({
      success: true,
      source: "database_seeded",
      menus: DEFAULT_NAV_MENUS,
    });
  } catch (error: any) {
    // Graceful fallback when MySQL is unavailable (e.g. static/local dev without DB)
    console.warn("GET /api/menus DB fallback:", error?.message);
    return NextResponse.json({
      success: true,
      source: "fallback",
      menus: DEFAULT_NAV_MENUS,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, menus, actorId, actorName } = body;

    if (action === "reset_defaults") {
      try {
        await ensureMenusTable();
        await executeDb(
          `INSERT INTO site_menus_config (id, menus_json) VALUES (1, ?)
           ON DUPLICATE KEY UPDATE menus_json = VALUES(menus_json)`,
          [JSON.stringify(DEFAULT_NAV_MENUS)]
        );
        await logAudit({
          userId: actorId,
          userName: actorName || "Admin",
          action: "RESET_MENUS",
          module: "navigation_menus",
          details: "Reset website navigation menus and submenus to defaults",
        });
      } catch (dbErr: any) {
        console.warn("POST /api/menus reset DB warning:", dbErr?.message);
      }
      return NextResponse.json({
        success: true,
        menus: DEFAULT_NAV_MENUS,
        message: "Navigation menus reset to defaults.",
      });
    }

    if (!Array.isArray(menus)) {
      return NextResponse.json(
        { success: false, error: "Invalid menus payload" },
        { status: 400 }
      );
    }

    const normalized: SiteMenuItem[] = menus.map((m: SiteMenuItem, idx: number) => ({
      ...m,
      sortOrder: idx + 1,
      submenus: Array.isArray(m.submenus)
        ? m.submenus.map((s, sIdx) => ({ ...s, sortOrder: sIdx + 1 }))
        : [],
    }));

    let persistedToDb = false;
    try {
      await ensureMenusTable();
      await executeDb(
        `INSERT INTO site_menus_config (id, menus_json) VALUES (1, ?)
         ON DUPLICATE KEY UPDATE menus_json = VALUES(menus_json)`,
        [JSON.stringify(normalized)]
      );
      persistedToDb = true;

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "SAVE_NAVIGATION_MENUS",
        module: "navigation_menus",
        details: `Updated ${normalized.length} top-level menus (${normalized.reduce(
          (acc, m) => acc + (m.submenus?.length || 0),
          0
        )} submenus)`,
      });
    } catch (dbErr: any) {
      console.warn("POST /api/menus DB unavailable:", dbErr?.message);
    }

    return NextResponse.json({
      success: true,
      persistedToDb,
      menus: normalized,
      message: persistedToDb
        ? "Menus & SEO configurations saved to database!"
        : "Menus updated in session (database offline fallback).",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save menus" },
      { status: 500 }
    );
  }
}
