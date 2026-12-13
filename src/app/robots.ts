import { MetadataRoute } from "next";
import { getRobotsConfig } from "@/lib/seo-db";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const config = await getRobotsConfig();

  // If staging environment or disallow flag active, disallow all indexing
  if (config.isStaging) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: ["/"],
        },
      ],
      sitemap: config.sitemapUrl,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: config.allow && config.allow.length > 0 ? config.allow : ["/"],
        disallow:
          config.disallow && config.disallow.length > 0
            ? config.disallow
            : ["/admin", "/admin/", "/api/", "/dashboard", "/login"],
        crawlDelay: config.crawlDelay,
      },
    ],
    sitemap: config.sitemapUrl || "https://www.xpertwebsolution.com/sitemap.xml",
  };
}
