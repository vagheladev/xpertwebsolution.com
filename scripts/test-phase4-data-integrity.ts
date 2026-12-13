import test from "node:test";
import assert from "node:assert/strict";
import {
  validateMetric,
  validateMetricBatch,
  resolveSnapshotRevision,
  handleApiFailure,
  partitionDemoAndProduction,
  assertExportIntegrity,
  validateAiRecommendationEvidence,
} from "../src/lib/seo-intel/data-integrity";

const FIXED_NOW = new Date("2026-11-28T00:00:00.000Z");

test("1. Valid official API response passes with ACTUAL & HIGH confidence", () => {
  const result = validateMetric(
    {
      metric_name: "organic_clicks",
      metric_value: 1420,
      unit: "clicks",
      source_provider: "google_search_console",
      source_url_or_ref: "https://searchconsole.googleapis.com/v1/sites/xpertwebsolution.com",
      collected_at: "2026-11-27T22:00:00.000Z",
      target_website: "https://xpertwebsolution.com",
      target_country: "US",
      collection_method: "official_api",
      data_classification: "ACTUAL",
      completeness_ratio: 1,
    },
    { now: FIXED_NOW }
  );

  assert.equal(result.validation_status, "VALID");
  assert.equal(result.data_classification, "ACTUAL");
  assert.equal(result.confidence_level, "HIGH");
  assert.equal(result.stale_warning, false);
  assert.equal(result.target_website, "xpertwebsolution.com");
});

test("2. Invalid API response (NaN / future timestamp) is REJECTED", () => {
  const nanResult = validateMetric(
    {
      metric_name: "organic_clicks",
      metric_value: Number.NaN,
      source_provider: "google_search_console",
      collected_at: "2026-11-27T22:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "official_api",
      data_classification: "ACTUAL",
    },
    { now: FIXED_NOW }
  );
  assert.equal(nanResult.validation_status, "REJECTED");

  const futureResult = validateMetric(
    {
      metric_name: "organic_clicks",
      metric_value: 100,
      source_provider: "google_search_console",
      collected_at: "2026-12-01T00:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "official_api",
      data_classification: "ACTUAL",
    },
    { now: FIXED_NOW }
  );
  assert.equal(futureResult.validation_status, "REJECTED");
});

test("3. Missing source information is REJECTED", () => {
  const result = validateMetric(
    {
      metric_name: "backlinks_count",
      metric_value: 500,
      source_provider: "",
      collected_at: "2026-11-27T22:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
    },
    { now: FIXED_NOW }
  );

  assert.equal(result.validation_status, "REJECTED");
  assert.ok(result.validation_errors.some((e) => e.includes("Missing source_provider")));
});

test("4. Missing collection timestamp is REJECTED", () => {
  const result = validateMetric(
    {
      metric_name: "backlinks_count",
      metric_value: 500,
      source_provider: "semrush",
      collected_at: "",
      target_website: "xpertwebsolution.com",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
    },
    { now: FIXED_NOW }
  );

  assert.equal(result.validation_status, "REJECTED");
  assert.ok(result.validation_errors.some((e) => e.includes("Missing collection timestamp")));
});

test("5. Estimated competitor traffic cannot be labeled ACTUAL; valid ESTIMATED passes", () => {
  const mislabeled = validateMetric(
    {
      metric_name: "actual_organic_traffic",
      metric_value: 25000,
      source_provider: "semrush",
      collected_at: "2026-11-27T12:00:00.000Z",
      target_website: "competitor-example.com",
      target_country: "US",
      collection_method: "third_party_api",
      data_classification: "ACTUAL",
      is_competitor: true,
    },
    { now: FIXED_NOW }
  );
  assert.equal(mislabeled.validation_status, "REJECTED");

  const properlyLabeled = validateMetric(
    {
      metric_name: "estimated_organic_traffic",
      metric_value: 25000,
      source_provider: "semrush",
      collected_at: "2026-11-27T12:00:00.000Z",
      target_website: "competitor-example.com",
      target_country: "US",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
      is_competitor: true,
    },
    { now: FIXED_NOW }
  );
  assert.equal(properlyLabeled.validation_status, "VALID");
  assert.equal(properlyLabeled.data_classification, "ESTIMATED");
  assert.equal(properlyLabeled.confidence_level, "MEDIUM");
});

test("6. Actual Google Search Console data preserves ACTUAL classification and source URL", () => {
  const gsc = validateMetric(
    {
      metric_name: "gsc_impressions",
      metric_value: 18450,
      source_provider: "google_search_console",
      source_url_or_ref: "https://xpertwebsolution.com/",
      collected_at: "2026-11-27T20:00:00.000Z",
      target_website: "xpertwebsolution.com",
      target_country: "IN",
      collection_method: "official_api",
      data_classification: "ACTUAL",
    },
    { now: FIXED_NOW }
  );

  assert.equal(gsc.validation_status, "VALID");
  assert.equal(gsc.data_classification, "ACTUAL");
  assert.equal(gsc.confidence_level, "HIGH");
});

test("7. Outdated information triggers STALE warning and lowers confidence", () => {
  const stale = validateMetric(
    {
      metric_name: "organic_clicks",
      metric_value: 1200,
      source_provider: "google_search_console",
      collected_at: "2026-11-20T00:00:00.000Z", // 8 days old > 48h SLA
      target_website: "xpertwebsolution.com",
      collection_method: "official_api",
      data_classification: "ACTUAL",
      freshness_sla_hours: 48,
    },
    { now: FIXED_NOW }
  );

  assert.equal(stale.validation_status, "STALE");
  assert.equal(stale.stale_warning, true);
  assert.ok(stale.stale_reason?.includes("exceeds 48h"));
  assert.equal(stale.confidence_level, "MEDIUM");
});

test("8. API failure preserves last known metric with stale warning and NEVER fabricates replacement", () => {
  const lastGood = validateMetric(
    {
      metric_name: "lcp_ms",
      metric_value: 1950,
      source_provider: "google_pagespeed",
      collected_at: "2026-11-26T10:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "official_api",
      data_classification: "ACTUAL",
    },
    { now: FIXED_NOW }
  );

  const failureWithHistory = handleApiFailure({
    provider: "google_pagespeed",
    metric_name: "lcp_ms",
    target_website: "xpertwebsolution.com",
    errorMessage: "HTTP 429 Quota Exceeded",
    lastKnownMetric: lastGood,
    retryAttempt: 1,
    maxRetries: 3,
  });

  assert.equal(failureWithHistory.metric.metric_value, 1950);
  assert.equal(failureWithHistory.metric.collected_at, "2026-11-26T10:00:00.000Z");
  assert.equal(failureWithHistory.metric.stale_warning, true);
  assert.equal(failureWithHistory.shouldRetry, true);
  assert.equal(failureWithHistory.notifyAdmin, false);

  const failureNoHistory = handleApiFailure({
    provider: "semrush",
    metric_name: "domain_authority",
    target_website: "xpertwebsolution.com",
    errorMessage: "API Key Not Configured",
    lastKnownMetric: null,
    retryAttempt: 3,
    maxRetries: 3,
  });

  assert.equal(failureNoHistory.metric.metric_value, null);
  assert.equal(failureNoHistory.metric.missing_status, "API_CONNECTION_REQUIRED");
  assert.equal(failureNoHistory.metric.validation_status, "MISSING");
  assert.equal(failureNoHistory.shouldRetry, false);
  assert.equal(failureNoHistory.notifyAdmin, true);
});

test("9. Duplicate records are detected via deterministic checksum", () => {
  const m1 = validateMetric(
    {
      metric_name: "keyword_position",
      metric_value: 6,
      source_provider: "google_search_console",
      collected_at: "2026-11-27T10:00:00.000Z",
      target_website: "xpertwebsolution.com",
      target_country: "US",
      collection_method: "official_api",
      data_classification: "ACTUAL",
      period_key: "2026-11-27",
    },
    { now: FIXED_NOW }
  );

  const resolution = resolveSnapshotRevision(m1, [{ checksum: m1.checksum, revision_number: 1 }]);
  assert.equal(resolution.action, "skip_duplicate");
});

test("10. Historical data preservation creates a new revision instead of overwriting", () => {
  const original = validateMetric(
    {
      metric_name: "estimated_organic_traffic",
      metric_value: 15000,
      source_provider: "semrush",
      collected_at: "2026-11-27T10:00:00.000Z",
      target_website: "competitor.com",
      target_country: "US",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
      period_key: "2026-11-27",
      is_competitor: true,
    },
    { now: FIXED_NOW }
  );

  const revised = validateMetric(
    {
      metric_name: "estimated_organic_traffic",
      metric_value: 15800,
      source_provider: "semrush",
      collected_at: "2026-11-27T18:00:00.000Z",
      target_website: "competitor.com",
      target_country: "US",
      collection_method: "third_party_api",
      data_classification: "ESTIMATED",
      period_key: "2026-11-27",
      is_competitor: true,
    },
    { now: FIXED_NOW }
  );

  const resolution = resolveSnapshotRevision(revised, [
    { checksum: original.checksum, revision_number: 1 },
  ]);
  assert.equal(resolution.action, "insert_revision");
  assert.equal(resolution.revisionNumber, 2);
});

test("11. AI-generated unsupported claims, ranking guarantees, and false SMO causation are blocked", () => {
  const unsupported = validateAiRecommendationEvidence({
    title: "Add more keywords",
    description: "Just add keywords to homepage.",
    expected_benefit: "More clicks.",
    supporting_metric: "",
    source_reference: "",
    evidence_date: "",
    confidence_level: null,
  });
  assert.equal(unsupported.valid, false);
  assert.equal(unsupported.insufficientEvidence, true);

  const guarantee = validateAiRecommendationEvidence({
    title: "Update H1",
    description: "Change H1 tag",
    expected_benefit: "This will guarantee #1 ranking on Google in 7 days.",
    supporting_metric: "H1 missing on /services",
    source_reference: "public_crawler",
    evidence_date: "2026-11-27T10:00:00.000Z",
    confidence_level: "HIGH",
  });
  assert.equal(guarantee.valid, false);
  assert.ok(guarantee.violations.some((v) => v.includes("guarantee")));

  const falseSmoClaim = validateAiRecommendationEvidence({
    title: "Post more on Instagram",
    description: "Social media engagement directly causes Google ranking boost.",
    expected_benefit: "Higher SERP position.",
    supporting_metric: "2 posts/month",
    source_reference: "public_crawler",
    evidence_date: "2026-11-27T10:00:00.000Z",
    confidence_level: "MEDIUM",
  });
  assert.equal(falseSmoClaim.valid, false);
  assert.ok(falseSmoClaim.violations.some((v) => v.includes("social media engagement")));
});

test("12. Demo mode is strictly isolated from production and export integrity checks pass", () => {
  const prodMetric = validateMetric(
    {
      metric_name: "technical_score",
      metric_value: 88,
      source_provider: "internal_calculator",
      collected_at: "2026-11-27T23:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "formula_calculation",
      data_classification: "CALCULATED",
      calculation_formula: "weighted_sum(technical_checks)",
      is_demo: false,
    },
    { now: FIXED_NOW }
  );

  const demoMetric = validateMetric(
    {
      metric_name: "technical_score",
      metric_value: 99,
      source_provider: "demo_fixture",
      collected_at: "2026-11-27T23:00:00.000Z",
      target_website: "xpertwebsolution.com",
      collection_method: "manual_entry",
      data_classification: "UNVERIFIED",
      is_demo: true,
    },
    { now: FIXED_NOW }
  );

  const partitioned = partitionDemoAndProduction([prodMetric, demoMetric], false);
  assert.equal(partitioned.production.length, 1);
  assert.equal(partitioned.demo.length, 1);
  assert.equal(partitioned.activeView[0].metric_value, 88);

  const blockedExport = assertExportIntegrity([prodMetric, demoMetric], { isProductionReport: true });
  assert.equal(blockedExport.valid, false);
  assert.ok(blockedExport.errors[0].includes("Demo metric"));

  const cleanExport = assertExportIntegrity([prodMetric], { isProductionReport: true });
  assert.equal(cleanExport.valid, true);
  assert.equal(cleanExport.sanitizedMetrics.length, 1);

  const batch = validateMetricBatch([prodMetric, demoMetric], { now: FIXED_NOW });
  assert.equal(batch.accepted.length, 2);
  assert.equal(batch.rejected.length, 0);
});
