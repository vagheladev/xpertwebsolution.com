import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { queryDb, executeDb, logAudit } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "true";

    const sql = all
      ? "SELECT * FROM hosting_plans ORDER BY display_order ASC, id ASC"
      : "SELECT * FROM hosting_plans WHERE is_active = 1 ORDER BY display_order ASC, id ASC";

    const rows: any[] = await queryDb(sql);

    const plans = rows.map((p) => {
      let parsedFeatures: string[] = [];
      if (p.features) {
        try {
          parsedFeatures = typeof p.features === "string" ? JSON.parse(p.features) : p.features;
        } catch (e) {
          parsedFeatures = [String(p.features)];
        }
      }

      return {
        id: p.plan_id || String(p.id),
        dbId: p.id,
        plan_id: p.plan_id,
        name: p.name,
        tagline: p.tagline || "",
        priceAnnual: Number(p.price_annual || 14999),
        originalPriceAnnual: p.original_price_annual ? Number(p.original_price_annual) : undefined,
        badge: p.badge || "",
        popular: Boolean(p.popular),
        domainInclusion: p.domain_inclusion || "Domain Registration Available",
        sslCdnFeature: p.ssl_cdn_feature || "Cloudflare CDN & Free SSL Certificate",
        storage: p.storage || "5 GB High-Speed NVMe SSD",
        bandwidth: p.bandwidth || "High-Bandwidth 1 Gbps Port",
        emailAccounts: p.email_accounts || "3 Custom Business Emails",
        databases: p.databases_count || "5 MySQL Databases",
        ssl: p.ssl_certificate || "Free Wildcard SSL Certificate",
        backup: p.backup_frequency || "Weekly Automated Cloud Backups",
        support: p.support_level || "Priority 24-Hour Resolution Support",
        uptime: p.uptime_sla || "99.95% High-Availability Uptime",
        features: parsedFeatures,
        image: p.image || "/img/hosting/standard-hosting.jpg",
        display_order: p.display_order || 1,
        is_active: Boolean(p.is_active),
        created_at: p.created_at,
      };
    });

    return NextResponse.json({ success: true, plans });
  } catch (error: any) {
    console.error("GET /api/hosting-plans error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, actorId, actorName = "Admin" } = body;

    // 1. CREATE PLAN FROM BACKEND
    if (action === "create") {
      const {
        plan_id,
        name,
        tagline,
        price_annual,
        original_price_annual,
        badge,
        popular,
        domain_inclusion,
        ssl_cdn_feature,
        storage,
        bandwidth,
        email_accounts,
        databases_count,
        ssl_certificate,
        backup_frequency,
        support_level,
        uptime_sla,
        features,
        image,
        display_order,
      } = body;

      if (!name) {
        return NextResponse.json({ success: false, error: "Plan name is required." }, { status: 400 });
      }

      // Generate slug plan_id if not supplied
      const cleanSlug = (
        plan_id ||
        name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      ).trim();

      // Check unique slug
      const existing = await queryDb("SELECT id FROM hosting_plans WHERE plan_id = ?", [cleanSlug]);
      if (existing.length > 0) {
        return NextResponse.json(
          { success: false, error: `Plan identifier "${cleanSlug}" already exists. Please choose a unique identifier.` },
          { status: 400 }
        );
      }

      // Features list formatting
      let featuresArr: string[] = [];
      if (Array.isArray(features)) {
        featuresArr = features;
      } else if (typeof features === "string") {
        featuresArr = features
          .split("\n")
          .map((f: string) => f.trim())
          .filter(Boolean);
      }
      if (featuresArr.length === 0) {
        featuresArr = [
          domain_inclusion || "Domain Registration & DNS Management",
          ssl_cdn_feature || "Cloudflare CDN & Free SSL Certificate",
          name,
          storage || "5 GB High-Speed NVMe SSD",
          email_accounts || "Custom Corporate Webmail",
        ];
      }

      const res: any = await executeDb(
        `INSERT INTO hosting_plans (
          plan_id, name, tagline, price_annual, original_price_annual, badge, popular,
          domain_inclusion, ssl_cdn_feature, storage, bandwidth, email_accounts, databases_count,
          ssl_certificate, backup_frequency, support_level, uptime_sla, features, image, display_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          cleanSlug,
          name.trim(),
          tagline || "",
          Number(price_annual) || 14999.00,
          original_price_annual ? Number(original_price_annual) : null,
          badge || "",
          popular ? 1 : 0,
          domain_inclusion || "Domain Registration Available (₹3,500/yr)",
          ssl_cdn_feature || "Cloudflare CDN & Free SSL Certificate",
          storage || "5 GB High-Speed NVMe SSD",
          bandwidth || "High-Bandwidth 1 Gbps Port",
          email_accounts || "3 Custom Business Emails",
          databases_count || "5 MySQL Databases",
          ssl_certificate || "Free Wildcard SSL Certificate",
          backup_frequency || "Weekly Automated Cloud Backups",
          support_level || "Priority 24-Hour Resolution Support",
          uptime_sla || "99.95% High-Availability Uptime",
          JSON.stringify(featuresArr),
          image || "/img/hosting/standard-hosting.jpg",
          Number(display_order) || 1,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: "CREATE_HOSTING_PLAN",
        module: "hosting_plans",
        recordId: res.insertId,
        details: `Created new hosting plan "${name}" (ID: ${cleanSlug}, Price: ₹${price_annual}/yr) with Domain and Cloudflare CDN & Free SSL Certificate`,
      });

      revalidatePath("/pricing");
      revalidatePath("/hosting");
      revalidatePath("/");

      return NextResponse.json({
        success: true,
        message: `Hosting plan "${name}" added to backend database!`,
        id: res.insertId,
      });
    }

    // 2. UPDATE PLAN FROM BACKEND
    if (action === "update") {
      const {
        id,
        plan_id,
        name,
        tagline,
        price_annual,
        original_price_annual,
        badge,
        popular,
        domain_inclusion,
        ssl_cdn_feature,
        storage,
        bandwidth,
        email_accounts,
        databases_count,
        ssl_certificate,
        backup_frequency,
        support_level,
        uptime_sla,
        features,
        image,
        display_order,
      } = body;

      if (!id || !name) {
        return NextResponse.json({ success: false, error: "Plan ID and Name are required for update." }, { status: 400 });
      }

      const [existingPlan]: any = await queryDb(
        "SELECT id, plan_id FROM hosting_plans WHERE id = ? OR plan_id = ? LIMIT 1",
        [id, String(id)]
      );
      if (!existingPlan) {
        return NextResponse.json({ success: false, error: "Hosting plan not found in database." }, { status: 404 });
      }
      const targetDbId = existingPlan.id;

      let featuresArr: string[] = [];
      if (Array.isArray(features)) {
        featuresArr = features;
      } else if (typeof features === "string") {
        featuresArr = features
          .split("\n")
          .map((f: string) => f.trim())
          .filter(Boolean);
      }

      const nextSlug = plan_id
        ? String(plan_id).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "")
        : existingPlan.plan_id;

      await executeDb(
        `UPDATE hosting_plans SET
          plan_id = ?, name = ?, tagline = ?, price_annual = ?, original_price_annual = ?, badge = ?, popular = ?,
          domain_inclusion = ?, ssl_cdn_feature = ?, storage = ?, bandwidth = ?, email_accounts = ?, databases_count = ?,
          ssl_certificate = ?, backup_frequency = ?, support_level = ?, uptime_sla = ?, features = ?, image = ?, display_order = ?
        WHERE id = ?`,
        [
          nextSlug,
          name.trim(),
          tagline || "",
          Number(price_annual) || 14999.00,
          original_price_annual ? Number(original_price_annual) : null,
          badge || "",
          popular ? 1 : 0,
          domain_inclusion || "Domain Registration Available",
          ssl_cdn_feature || "Cloudflare CDN & Free SSL Certificate",
          storage || "5 GB High-Speed NVMe SSD",
          bandwidth || "High-Bandwidth 1 Gbps Port",
          email_accounts || "3 Custom Business Emails",
          databases_count || "5 MySQL Databases",
          ssl_certificate || "Free Wildcard SSL Certificate",
          backup_frequency || "Weekly Automated Cloud Backups",
          support_level || "Priority 24-Hour Resolution Support",
          uptime_sla || "99.95% High-Availability Uptime",
          JSON.stringify(featuresArr),
          image || "/img/hosting/standard-hosting.jpg",
          Number(display_order) || 1,
          targetDbId,
        ]
      );

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: "UPDATE_HOSTING_PLAN",
        module: "hosting_plans",
        recordId: targetDbId,
        details: `Updated hosting plan "${name}" details, pricing, and specifications in backend`,
      });

      revalidatePath("/pricing");
      revalidatePath("/hosting");
      revalidatePath("/");

      return NextResponse.json({
        success: true,
        message: `Hosting plan "${name}" updated successfully!`,
      });
    }

    // 3. TOGGLE ACTIVE STATUS
    if (action === "toggle") {
      const { id } = body;
      const [current]: any = await queryDb(
        "SELECT id, name, is_active FROM hosting_plans WHERE id = ? OR plan_id = ? LIMIT 1",
        [id, String(id)]
      );
      if (!current) {
        return NextResponse.json({ success: false, error: "Plan not found." }, { status: 404 });
      }

      const nextStatus = current.is_active ? 0 : 1;
      await executeDb("UPDATE hosting_plans SET is_active = ? WHERE id = ?", [nextStatus, current.id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: "TOGGLE_HOSTING_PLAN",
        module: "hosting_plans",
        recordId: current.id,
        details: `${nextStatus ? "Activated" : "Deactivated"} hosting plan "${current.name}"`,
      });

      revalidatePath("/pricing");
      revalidatePath("/hosting");
      revalidatePath("/");

      return NextResponse.json({
        success: true,
        message: `Plan "${current.name}" is now ${nextStatus ? "Active & Visible" : "Hidden from site"}.`,
        isActive: Boolean(nextStatus),
      });
    }

    // 4. DELETE PLAN
    if (action === "delete") {
      const { id } = body;
      const [current]: any = await queryDb(
        "SELECT id, name FROM hosting_plans WHERE id = ? OR plan_id = ? LIMIT 1",
        [id, String(id)]
      );
      if (!current) {
        return NextResponse.json({ success: false, error: "Hosting plan not found." }, { status: 404 });
      }
      await executeDb("DELETE FROM hosting_plans WHERE id = ?", [current.id]);

      await logAudit({
        userId: actorId,
        userName: actorName,
        action: "DELETE_HOSTING_PLAN",
        module: "hosting_plans",
        recordId: current.id,
        details: `Deleted hosting plan "${current.name}" from database`,
      });

      revalidatePath("/pricing");
      revalidatePath("/hosting");
      revalidatePath("/");

      return NextResponse.json({
        success: true,
        message: `Hosting plan "${current.name}" removed from backend database.`,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/hosting-plans error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
