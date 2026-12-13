import { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/seo-db";

export const revalidate = 3600; // Cache dynamic sitemap for 1 hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const entries = await getSitemapEntries();
    return entries.map((entry) => ({
      url: entry.url,
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: entry.alternates,
    }));
  } catch (error) {
    console.error("[Sitemap Generation Error]:", error);
    // Fallback to essential indexable root
    return [
      {
        url: "https://www.xpertwebsolution.com",
        lastModified: new Date("2026-12-03"),
        changeFrequency: "daily",
        priority: 1.0,
      },
    ];
  }
}
