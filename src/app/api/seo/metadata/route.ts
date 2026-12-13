import { NextResponse } from "next/server";
import { getSeoPageByKey, getAllSeoPages, upsertSeoPage } from "@/lib/seo-db";
import { SeoPageSchema } from "@/types/seo";

// GET /api/seo/metadata?pageKey=home&locale=en
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageKey = searchParams.get("pageKey");
    const locale = searchParams.get("locale") || "en";

    if (pageKey) {
      const page = await getSeoPageByKey(pageKey, locale);
      if (!page) {
        return NextResponse.json({ success: false, message: "Page SEO record not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, page });
    }

    const pages = await getAllSeoPages(locale === "all" ? undefined : locale);
    return NextResponse.json({ success: true, pages, count: pages.length });
  } catch (error: any) {
    console.error("[API SEO Metadata] GET Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/seo/metadata (Upsert SEO Page Record)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = SeoPageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await upsertSeoPage(validation.data, body.adminUserId, body.adminUserName);
    return NextResponse.json({ success: true, message: "SEO page metadata successfully saved" });
  } catch (error: any) {
    console.error("[API SEO Metadata] POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
