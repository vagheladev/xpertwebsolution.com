import { NextResponse } from "next/server";
import { getArticles } from "@/lib/insights-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = "https://xpertwebsolution.com";
  let articles: any[] = [];

  try {
    const res = await getArticles({ status: "published", limit: 30 });
    articles = res.articles || [];
  } catch (err) {
    console.error("RSS Feed Generation Error:", err);
  }

  const escapeXml = (unsafe: string) =>
    unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");

  const buildDate = new Date().toUTCString();

  const itemsXml = articles
    .map((art) => {
      const pubDate = art.published_at ? new Date(art.published_at).toUTCString() : buildDate;
      const articleUrl = `${baseUrl}/insights/${art.slug}`;

      return `
    <item>
      <title>${escapeXml(art.title)}</title>
      <link>${articleUrl}</link>
      <guid isPermaLink="true">${articleUrl}</guid>
      <description>${escapeXml(art.summary)}</description>
      <category>${escapeXml(art.category)}</category>
      <pubDate>${pubDate}</pubDate>
      <author>dev@xpertwebsolution.com (${escapeXml(art.reviewed_by || "Devsinh Vaghela")})</author>
    </item>`;
    })
    .join("");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Xpert Web Solution - Technology Insights &amp; Technical Research</title>
    <link>${baseUrl}/insights</link>
    <description>Authoritative technical guides, Agentic AI architectures, and cloud enterprise engineering blueprints.</description>
    <language>en-us</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${baseUrl}/insights/feed.xml" rel="self" type="application/rss+xml"/>
${itemsXml}
  </channel>
</rss>`.trim();

  return new NextResponse(rssXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
