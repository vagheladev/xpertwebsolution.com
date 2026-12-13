import { NextResponse } from "next/server";
import { getSitemapEntries } from "@/lib/seo-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const entries = await getSitemapEntries();

    let corePagesCount = 0;
    let productPagesCount = 0;
    let servicePagesCount = 0;
    let multilingualAlternatesCount = 0;

    for (const entry of entries) {
      if (entry.url.includes("/products/")) {
        productPagesCount++;
      } else if (entry.url.includes("/services/")) {
        servicePagesCount++;
      } else {
        corePagesCount++;
      }

      if (entry.alternates?.languages) {
        multilingualAlternatesCount += Object.keys(entry.alternates.languages).length;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalUrls: entries.length,
        corePagesCount,
        productPagesCount,
        servicePagesCount,
        multilingualAlternatesCount,
        sitemapUrl: "https://xpertwebsolution.com/sitemap.xml",
        lastGenerated: new Date().toISOString(),
      },
      entries,
    });
  } catch (error: any) {
    console.error("[API SEO Sitemap] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load sitemap entries" },
      { status: 500 }
    );
  }
}
