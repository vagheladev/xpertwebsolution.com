import { validateMetric } from "@/lib/seo-intel/data-integrity";
import type { VerifiedMetric } from "@/types/seo-intel";

// =========================================================================
// ISOLATED DEMO MODE FIXTURES (SECTION 20.8)
// Never persisted as production data, never mixed with production metrics,
// and blocked from all production PDF/Excel/CSV reports.
// =========================================================================

export function getIsolatedDemoDataset() {
  const now = new Date().toISOString();

  const demoMetrics: VerifiedMetric[] = [
    validateMetric({
      metric_name: "organic_clicks_30d",
      metric_value: 4820,
      unit: "clicks",
      source_provider: "demo_fixture_gsc",
      collected_at: now,
      target_website: "xpertwebsolution.com",
      target_country: "GLOBAL",
      collection_method: "manual_entry",
      data_classification: "UNVERIFIED",
      is_demo: true,
    }),
    validateMetric({
      metric_name: "estimated_competitor_traffic",
      metric_value: 34200,
      unit: "visits/mo",
      source_provider: "demo_fixture_semrush",
      collected_at: now,
      target_website: "example-it-competitor.com",
      target_country: "US",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
      is_competitor: true,
      is_demo: true,
    }),
  ];

  return {
    is_demo_mode: true,
    banner: "DEMO MODE ACTIVE — Sample illustrative data only. Excluded from all production databases and reports.",
    metrics: demoMetrics,
    competitors: [
      {
        id: -1,
        name: "Sample Global IT Leader (Demo)",
        domain: "example-global-it.com",
        competitor_group: "global_it_top10",
        target_country: "GLOBAL",
        organic_visibility_index: 78.4,
        visibility_classification: "ESTIMATED",
        is_demo: true,
      },
      {
        id: -2,
        name: "Sample Direct AI Agency (Demo)",
        domain: "example-ai-agency.com",
        competitor_group: "direct_seo_top10",
        target_country: "US",
        organic_visibility_index: 54.2,
        visibility_classification: "ESTIMATED",
        is_demo: true,
      },
    ],
  };
}
