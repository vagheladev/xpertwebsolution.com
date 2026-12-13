import test from "node:test";
import assert from "node:assert/strict";
import { isPathAllowedByRobotsTxt, parseHtmlForSeoAndSignals } from "../src/lib/seo-intel/crawler";
import { calculateSeoAndSmoScore } from "../src/lib/seo-intel/scoring";
import { buildVerifiedMetricsCsv, buildExcelWorkbookXml } from "../src/lib/seo-intel/reports";
import { validateMetric } from "../src/lib/seo-intel/data-integrity";

test("1. Robots.txt evaluator blocks disallowed paths and respects Allow overrides", () => {
  const robots = `
User-agent: *
Disallow: /admin/
Disallow: /private
Allow: /private/public-page
`;
  assert.equal(isPathAllowedByRobotsTxt(robots, "/services/agentic-ai"), true);
  assert.equal(isPathAllowedByRobotsTxt(robots, "/admin/dashboard"), false);
  assert.equal(isPathAllowedByRobotsTxt(robots, "/private/secret"), false);
  assert.equal(isPathAllowedByRobotsTxt(robots, "/private/public-page"), true);
});

test("2. HTML crawler extracts SEO tags, schema, missing ALT, lead-gen CTAs, and social links", () => {
  const html = `
  <!doctype html>
  <html lang="en">
    <head>
      <title>Xpert Web Solution — Enterprise AI</title>
      <meta name="description" content="Enterprise Agentic AI and Custom Software Engineering for global businesses." />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta property="og:title" content="Xpert Web Solution — Enterprise AI" />
      <link rel="canonical" href="https://xpertwebsolution.com/" />
      <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Xpert Web Solution"}</script>
    </head>
    <body>
      <h1>Autonomous AI & Custom Software</h1>
      <h2>Our Services</h2>
      <p>We build enterprise ERP and RAG systems with ISO certified security, proven case studies and client testimonials.</p>
      <img src="/a.png" alt="Architecture" />
      <img src="/b.png" />
      <a href="/services/agentic-ai">Agentic AI</a>
      <a href="https://wa.me/918488899089">WhatsApp Us</a>
      <a href="tel:+918488899089">Call</a>
      <a href="https://www.linkedin.com/company/xpertwebsolution">LinkedIn</a>
      <a href="https://www.youtube.com/@xpertwebsolution">YouTube</a>
      <form><input type="email" placeholder="Email" /><button>Request a Quote</button></form>
    </body>
  </html>`;

  const parsed = parseHtmlForSeoAndSignals(html, "https://xpertwebsolution.com/services/agentic-ai", ["Enterprise AI"]);
  assert.equal(parsed.meta_title, "Xpert Web Solution — Enterprise AI");
  assert.equal(parsed.h1_tags.length, 1);
  assert.deepEqual(parsed.schema_types, ["Organization"]);
  assert.equal(parsed.images_total, 2);
  assert.equal(parsed.images_missing_alt, 1);
  assert.equal(parsed.accessibility_checks.has_html_lang, true);
  assert.equal(parsed.social_meta_tags.og_title, "Xpert Web Solution — Enterprise AI");
  assert.equal(parsed.keyword_placement[0].in_title, true);
  assert.equal(parsed.lead_gen_signals.has_quote_form, true);
  assert.equal(parsed.lead_gen_signals.has_whatsapp_cta, true);
  assert.equal(parsed.lead_gen_signals.has_phone_cta, true);
  assert.equal(parsed.lead_gen_signals.has_case_studies, true);
  assert.equal(parsed.lead_gen_signals.has_testimonials, true);
  assert.equal(parsed.lead_gen_signals.has_trust_signals, true);
  assert.equal(parsed.social_links.linkedin, "https://www.linkedin.com/company/xpertwebsolution");
  assert.equal(parsed.social_links.youtube, "https://www.youtube.com/@xpertwebsolution");
});

test("3. Scoring engine marks unavailable components honestly and never invents missing scores", () => {
  const breakdown = calculateSeoAndSmoScore({
    technical: {
      has_https: true,
      has_robots_txt: true,
      has_sitemap_ref: true,
      has_viewport_meta: true,
      response_time_ms: 450,
      broken_links_count: 0,
    },
    on_page: {
      has_meta_title: true,
      title_length_optimal: true,
      has_meta_description: true,
      desc_length_optimal: true,
      has_single_h1: true,
      has_canonical: true,
      has_schema: true,
      images_missing_alt_ratio: 0,
    },
    content: null,
    off_page: null,
    keywords: null,
    conversion: null,
    smo: null,
  });

  assert.equal(breakdown.technical_seo.score, 20);
  assert.equal(breakdown.on_page_seo.score, 20);
  assert.equal(breakdown.off_page_seo.unavailable, true);
  assert.equal(breakdown.off_page_seo.score, null);
  assert.equal(breakdown.keyword_visibility.unavailable, true);
  assert.equal(breakdown.smo_score.unavailable, true);
  assert.equal(breakdown.coverage_ratio, 0.4);
  assert.equal(breakdown.confidence_level, "LOW");
  assert.ok(breakdown.unavailable_components.length >= 4);
});

test("4. CSV & Excel exports include provenance headers and reject demo records in production exports", () => {
  const validProd = validateMetric({
    metric_name: "page_response_time_ms",
    metric_value: 320,
    unit: "ms",
    source_provider: "public_crawler",
    collected_at: new Date().toISOString(),
    target_website: "xpertwebsolution.com",
    collection_method: "public_crawl",
    data_classification: "OBSERVED",
    is_demo: false,
  });

  const demoRec = validateMetric({
    metric_name: "page_response_time_ms",
    metric_value: 111,
    source_provider: "demo_fixture",
    collected_at: new Date().toISOString(),
    target_website: "xpertwebsolution.com",
    collection_method: "manual_entry",
    data_classification: "UNVERIFIED",
    is_demo: true,
  });

  const csvOk = buildVerifiedMetricsCsv([validProd], { isProductionReport: true });
  assert.equal(csvOk.ok, true);
  assert.ok(csvOk.csv.includes("Data Classification"));
  assert.ok(csvOk.csv.includes("OBSERVED"));

  const csvBlocked = buildVerifiedMetricsCsv([validProd, demoRec], { isProductionReport: true });
  assert.equal(csvBlocked.ok, false);

  const xlsOk = buildExcelWorkbookXml({
    title: "Test Report",
    metrics: [validProd],
    isProductionReport: true,
  });
  assert.equal(xlsOk.ok, true);
  assert.ok(xlsOk.xml.includes("Workbook"));
  assert.ok(xlsOk.xml.includes("OBSERVED"));
});
