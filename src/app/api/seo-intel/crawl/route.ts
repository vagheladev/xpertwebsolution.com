import { NextRequest, NextResponse } from "next/server";
import { crawlAndRecordSite } from "@/lib/seo-intel/scheduler";
import { fetchPageSpeedInsights } from "@/lib/seo-intel/providers";

export const dynamic = "force-dynamic";

// POST /api/seo-intel/crawl
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, target_country = "GLOBAL", is_competitor = false, competitor_id, competitor_name, run_pagespeed = false } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json({ success: false, error: "Target URL is required" }, { status: 400 });
    }

    const crawlResult = await crawlAndRecordSite({
      url,
      target_country,
      is_competitor: Boolean(is_competitor),
      competitor_id: competitor_id ? Number(competitor_id) : undefined,
      competitor_name,
    });

    let pagespeedResult = null;
    if (run_pagespeed) {
      pagespeedResult = await fetchPageSpeedInsights(url, "mobile", target_country);
    }

    return NextResponse.json({
      success: crawlResult.success,
      crawl: crawlResult,
      pagespeed: pagespeedResult,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Crawl failed" }, { status: 500 });
  }
}
