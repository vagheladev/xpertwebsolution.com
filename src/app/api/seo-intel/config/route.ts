import { NextRequest, NextResponse } from "next/server";
import { executeDb } from "@/lib/db";
import {
  getMonitoredWebsites,
  upsertMonitoredWebsite,
  getTargetCountries,
  addTargetCountry,
  getApiProviders,
  saveApiProviderConfig,
  getSchedules,
} from "@/lib/seo-intel/db";
import { WebsiteConfigSchema, CountryCreateSchema } from "@/types/seo-intel";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [websites, countries, providers, schedules] = await Promise.all([
      getMonitoredWebsites(),
      getTargetCountries(),
      getApiProviders(),
      getSchedules(),
    ]);
    return NextResponse.json({ success: true, websites, countries, providers, schedules });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "upsert_website") {
      const parsed = WebsiteConfigSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
      }
      const id = await upsertMonitoredWebsite({ ...parsed.data, actorName: body.actorName });
      return NextResponse.json({ success: true, id, message: "Website configuration saved." });
    }

    if (action === "add_country") {
      const parsed = CountryCreateSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
      }
      const id = await addTargetCountry(parsed.data);
      return NextResponse.json({ success: true, id, message: "Target country added." });
    }

    if (action === "toggle_country") {
      await executeDb(`UPDATE seo_intel_countries SET is_active = ? WHERE id = ?`, [
        body.is_active ? 1 : 0,
        Number(body.id),
      ]);
      return NextResponse.json({ success: true });
    }

    if (action === "configure_provider") {
      if (!body.provider_key) {
        return NextResponse.json({ success: false, error: "provider_key is required" }, { status: 400 });
      }
      await saveApiProviderConfig({
        provider_key: body.provider_key,
        apiKey: body.apiKey,
        apiSecret: body.apiSecret,
        config: body.config,
        actorName: body.actorName,
      });
      return NextResponse.json({ success: true, message: `Saved configuration for ${body.provider_key}.` });
    }

    if (action === "update_schedule") {
      await executeDb(
        `UPDATE seo_intel_schedules
         SET frequency = ?, interval_days = ?, is_enabled = ?, next_run_at = DATE_ADD(NOW(), INTERVAL ? DAY)
         WHERE job_key = ?`,
        [
          body.frequency,
          Number(body.interval_days),
          body.is_enabled ? 1 : 0,
          Number(body.interval_days),
          body.job_key,
        ]
      );
      return NextResponse.json({ success: true, message: "Monitoring schedule updated." });
    }

    return NextResponse.json({ success: false, error: "Unknown config action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}
