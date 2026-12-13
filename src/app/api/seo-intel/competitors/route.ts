import { NextRequest, NextResponse } from "next/server";
import {
  getCompetitors,
  addOrUpdateCompetitor,
  removeCompetitor,
  getIntelKeywords,
  getMonitoredWebsites,
} from "@/lib/seo-intel/db";
import { discoverCompetitorsViaSerp } from "@/lib/seo-intel/providers";
import { CompetitorCreateSchema } from "@/types/seo-intel";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const group = searchParams.get("group") || undefined;
    const country = searchParams.get("country") || undefined;
    const competitors = await getCompetitors({
      competitor_group: group,
      target_country: country,
    });
    return NextResponse.json({ success: true, competitors });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "discover") {
      const countryCode = (body.country_code || "US").toUpperCase();
      const group = body.competitor_group || "direct_seo_top10";
      const websites = await getMonitoredWebsites();
      const primary = websites.find((w) => w.is_primary) || websites[0];
      const keywords = await getIntelKeywords();
      const kwStrings =
        keywords.length > 0
          ? keywords.map((k) => k.keyword)
          : ["Agentic AI Development", "Custom Software Development Company", "Enterprise ERP Software"];

      const res = await discoverCompetitorsViaSerp({
        keywords: kwStrings,
        countryCode,
        searchDomain: "google.com",
        ownDomain: primary?.domain || "xpertwebsolution.com",
      });

      if (res.success && res.discovered.length > 0) {
        const limit = group === "country_top5" ? 5 : 10;
        for (const d of res.discovered.slice(0, limit)) {
          await addOrUpdateCompetitor({
            website_id: primary?.id || 1,
            name: d.name,
            url: d.url,
            competitor_group: group,
            target_country: group === "global_it_top10" ? "GLOBAL" : countryCode,
            discovery_source: "serp_overlap",
            keyword_overlap_score: d.keyword_overlap_score,
            organic_visibility_index: Math.max(10, 100 - d.avg_position * 5),
            visibility_classification: "ESTIMATED",
            visibility_source: d.source_provider,
            is_manual: false,
          });
        }
      }

      return NextResponse.json(res);
    }

    const parsed = CompetitorCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
    }

    const id = await addOrUpdateCompetitor({
      ...parsed.data,
      discovery_source: "manual",
      is_manual: true,
    });
    return NextResponse.json({ success: true, id, message: "Competitor added successfully." });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ success: false, error: "Valid competitor id required" }, { status: 400 });
    }
    await removeCompetitor(id);
    return NextResponse.json({ success: true, message: "Competitor removed." });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}
