import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb } from "@/lib/db";
import { getIntelKeywords, addIntelKeyword } from "@/lib/seo-intel/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country") || undefined;
    const keywords = await getIntelKeywords(country);
    const snapshots = await queryDb<any>(
      `SELECT rs.*, k.keyword, k.search_intent
       FROM seo_intel_rank_snapshots rs
       JOIN seo_intel_keywords k ON rs.keyword_id = k.id
       WHERE rs.is_demo = 0
       ORDER BY rs.collected_at DESC LIMIT 200`
    );
    return NextResponse.json({ success: true, keywords, snapshots });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.keyword || !body.target_country) {
      return NextResponse.json(
        { success: false, error: "keyword and target_country are required" },
        { status: 400 }
      );
    }
    const id = await addIntelKeyword({
      website_id: body.website_id ? Number(body.website_id) : 1,
      keyword: body.keyword,
      target_country: body.target_country,
      service_category: body.service_category || null,
      search_intent: body.search_intent || "commercial",
      target_url: body.target_url || null,
    });
    return NextResponse.json({ success: true, id, message: "Target keyword saved." });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 });
    await executeDb(`UPDATE seo_intel_keywords SET is_active = 0 WHERE id = ?`, [id]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}
