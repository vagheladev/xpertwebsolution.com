import { NextRequest, NextResponse } from "next/server";
import { getRobotsConfig, updateRobotsConfig } from "@/lib/seo-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await getRobotsConfig();

    // Generate plain-text representation matching Next.js output
    let previewLines = ["User-agent: *"];
    if (config.isStaging) {
      previewLines.push("Disallow: /");
    } else {
      for (const allow of config.allow || []) {
        previewLines.push(`Allow: ${allow}`);
      }
      for (const disallow of config.disallow || []) {
        previewLines.push(`Disallow: ${disallow}`);
      }
      if (config.crawlDelay) {
        previewLines.push(`Crawl-delay: ${config.crawlDelay}`);
      }
    }
    if (config.sitemapUrl) {
      previewLines.push("");
      previewLines.push(`Sitemap: ${config.sitemapUrl}`);
    }

    const previewText = previewLines.join("\n");

    return NextResponse.json({
      success: true,
      config,
      previewText,
    });
  } catch (error: any) {
    console.error("[API SEO Robots] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load robots configuration" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const adminUserId = body.adminUserId ? Number(body.adminUserId) : undefined;
    const adminUserName = body.adminUserName || "SEO Administrator";

    // Prevent blocking root /
    if (Array.isArray(body.disallow)) {
      const dangerousRoot = body.disallow.some((p: string) => p.trim() === "/" || p.trim() === "/*");
      if (dangerousRoot && !body.isStaging) {
        return NextResponse.json(
          {
            success: false,
            error: "Safety block: Disallowing root '/' will de-index the entire public website. If you are on staging, set isStaging = true instead.",
          },
          { status: 400 }
        );
      }
    }

    await updateRobotsConfig(
      {
        allow: Array.isArray(body.allow) ? body.allow : ["/"],
        disallow: Array.isArray(body.disallow) ? body.disallow : ["/admin", "/admin/", "/api/", "/dashboard"],
        crawlDelay: typeof body.crawlDelay === "number" ? body.crawlDelay : undefined,
        sitemapUrl: body.sitemapUrl || "https://xpertwebsolution.com/sitemap.xml",
        customRules: body.customRules || "",
        isStaging: !!body.isStaging,
      },
      adminUserId,
      adminUserName
    );

    return NextResponse.json({
      success: true,
      message: "Robots.txt configuration updated successfully.",
    });
  } catch (error: any) {
    console.error("[API SEO Robots] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update robots configuration" },
      { status: 500 }
    );
  }
}
