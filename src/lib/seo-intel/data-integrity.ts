import crypto from "crypto";
import type {
  CollectionMethod,
  ConfidenceLevel,
  DataClassification,
  MissingDataStatus,
  ValidationStatus,
  VerifiedMetric,
  VerifiedMetricInput,
} from "../../types/seo-intel";

// =========================================================================
// CENTRAL DATA INTEGRITY, VALIDATION & SOURCE VERIFICATION ENGINE
// Enforces Sections 20, 21 & 22 across EVERY module, API, AI process,
// background job, dashboard metric, and PDF/Excel/CSV export.
// =========================================================================

export class DataIntegrityError extends Error {
  public readonly code: string;
  public readonly details: Record<string, unknown>;

  constructor(code: string, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "DataIntegrityError";
    this.code = code;
    this.details = details;
  }
}

export const MISSING_DATA_LABELS: Record<MissingDataStatus, string> = {
  DATA_NOT_AVAILABLE: "Data Not Available",
  API_CONNECTION_REQUIRED: "API Connection Required",
  DATA_COLLECTION_PENDING: "Data Collection Pending",
  VERIFICATION_REQUIRED: "Verification Required",
  INSUFFICIENT_DATA: "Insufficient Data",
};

const THIRD_PARTY_ESTIMATOR_PROVIDERS = new Set([
  "semrush",
  "ahrefs",
  "serper",
  "serper_serp",
  "dataforseo",
  "moz",
  "similarweb",
  "third_party_estimator",
]);

const PRIVATE_COMPETITOR_METRICS = new Set([
  "actual_leads",
  "qualified_inquiries",
  "conversion_rate",
  "actual_organic_traffic",
  "ga4_sessions",
  "revenue",
]);

const DEFAULT_SLA_HOURS: Record<CollectionMethod, number> = {
  official_api: 48,
  third_party_api: 360, // 15 days
  public_crawl: 360,    // 15 days
  internal_db: 24,
  formula_calculation: 48,
  manual_entry: 720,
  ai_synthesis: 360,
};

/**
 * Normalize a domain or URL to a canonical lowercase host for deduplication.
 */
export function normalizeWebsiteTarget(target: string): string {
  const trimmed = (target || "").trim().toLowerCase();
  if (!trimmed) return "";
  try {
    const withProto = trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;
    const u = new URL(withProto);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return trimmed.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  }
}

/**
 * Compute deterministic SHA-256 checksum for duplicate & revision detection.
 */
export function computeMetricChecksum(input: {
  target_website: string;
  target_country?: string;
  metric_name: string;
  source_provider: string;
  period_key: string;
  metric_value: unknown;
  is_demo?: boolean;
}): string {
  const canonicalPayload = JSON.stringify({
    website: normalizeWebsiteTarget(input.target_website),
    country: (input.target_country || "GLOBAL").toUpperCase(),
    metric: input.metric_name.trim().toLowerCase(),
    source: input.source_provider.trim().toLowerCase(),
    period: input.period_key,
    value: input.metric_value ?? null,
    demo: Boolean(input.is_demo),
  });
  return crypto.createHash("sha256").update(canonicalPayload).digest("hex");
}

/**
 * Validate timestamp format and freshness against SLA.
 */
export function validateFreshness(
  collectedAt: string,
  slaHours: number,
  now: Date = new Date()
): { validTimestamp: boolean; isFuture: boolean; isStale: boolean; ageHours: number | null; reason: string | null } {
  if (!collectedAt || typeof collectedAt !== "string") {
    return {
      validTimestamp: false,
      isFuture: false,
      isStale: true,
      ageHours: null,
      reason: "Missing collection timestamp",
    };
  }

  const parsed = new Date(collectedAt);
  if (Number.isNaN(parsed.getTime())) {
    return {
      validTimestamp: false,
      isFuture: false,
      isStale: true,
      ageHours: null,
      reason: `Invalid collection timestamp: ${collectedAt}`,
    };
  }

  const diffMs = now.getTime() - parsed.getTime();
  // Allow 5-minute clock skew
  if (diffMs < -5 * 60 * 1000) {
    return {
      validTimestamp: false,
      isFuture: true,
      isStale: false,
      ageHours: null,
      reason: `Collection timestamp is in the future (${collectedAt})`,
    };
  }

  const ageHours = Math.max(0, diffMs / (1000 * 60 * 60));
  const isStale = ageHours > slaHours;
  return {
    validTimestamp: true,
    isFuture: false,
    isStale,
    ageHours: Number(ageHours.toFixed(2)),
    reason: isStale
      ? `Data is ${Math.round(ageHours)}h old (exceeds ${slaHours}h freshness SLA)`
      : null,
  };
}

/**
 * Deterministic confidence level calculation based on source reliability,
 * classification, freshness, and completeness — never randomly assigned.
 */
export function calculateConfidence(params: {
  data_classification: DataClassification;
  collection_method: CollectionMethod;
  isStale: boolean;
  completeness_ratio?: number;
  hasValue: boolean;
}): { level: ConfidenceLevel; reason: string } {
  if (!params.hasValue || params.data_classification === "UNVERIFIED") {
    return {
      level: "UNVERIFIED",
      reason: params.hasValue
        ? "Source could not be independently verified."
        : "Metric value is unavailable; no verified measurement collected.",
    };
  }

  let points = 0;
  const reasons: string[] = [];

  // 1. Source & collection method reliability
  if (params.collection_method === "official_api" || params.collection_method === "internal_db") {
    points += 4;
    reasons.push("authorized primary source");
  } else if (params.collection_method === "public_crawl" || params.collection_method === "formula_calculation") {
    points += 3;
    reasons.push(params.collection_method === "public_crawl" ? "direct public crawl" : "documented formula");
  } else if (params.collection_method === "third_party_api") {
    points += 2;
    reasons.push("third-party provider estimate");
  } else {
    points += 1;
    reasons.push("manual or AI-synthesized input");
  }

  // 2. Classification weight
  if (params.data_classification === "ACTUAL") {
    points += 3;
  } else if (params.data_classification === "OBSERVED" || params.data_classification === "CALCULATED") {
    points += 2;
  } else if (params.data_classification === "ESTIMATED") {
    points += 1;
  }

  // 3. Freshness penalty
  if (!params.isStale) {
    points += 2;
    reasons.push("within freshness SLA");
  } else {
    points -= 2;
    reasons.push("stale beyond SLA");
  }

  // 4. Completeness ratio
  const completeness = params.completeness_ratio ?? 1;
  if (completeness >= 0.85) {
    points += 1;
  } else if (completeness < 0.5) {
    points -= 2;
    reasons.push(`low completeness (${Math.round(completeness * 100)}%)`);
  }

  let level: ConfidenceLevel;
  if (points >= 8) {
    level = "HIGH";
  } else if (points >= 5) {
    level = "MEDIUM";
  } else if (points >= 2) {
    level = "LOW";
  } else {
    level = "UNVERIFIED";
  }

  return {
    level,
    reason: `Confidence ${level} (${reasons.join(", ")})`,
  };
}

/**
 * Core Central Validation Gate.
 * Every metric must pass through validateMetric() before DB storage,
 * dashboard rendering, AI usage, or report export.
 */
export function validateMetric(
  input: VerifiedMetricInput,
  options: { now?: Date } = {}
): VerifiedMetric {
  const now = options.now || new Date();
  const validationErrors: string[] = [];

  const metricName = (input.metric_name || "").trim();
  const sourceProvider = (input.source_provider || "").trim();
  const targetWebsite = normalizeWebsiteTarget(input.target_website || "");
  const targetCountry = (input.target_country || "GLOBAL").trim().toUpperCase();
  const isDemo = Boolean(input.is_demo);

  if (!metricName) validationErrors.push("Missing metric_name");
  if (!sourceProvider) validationErrors.push("Missing source_provider");
  if (!targetWebsite) validationErrors.push("Missing target_website");
  if (!input.collection_method) validationErrors.push("Missing collection_method");
  if (!input.data_classification) validationErrors.push("Missing data_classification");

  // Enforce classification honesty: third-party SEO estimators cannot emit ACTUAL
  let effectiveClassification: DataClassification = input.data_classification || "UNVERIFIED";
  const normalizedProvider = sourceProvider.toLowerCase();

  if (
    effectiveClassification === "ACTUAL" &&
    (THIRD_PARTY_ESTIMATOR_PROVIDERS.has(normalizedProvider) || input.collection_method === "third_party_api")
  ) {
    validationErrors.push(
      `Source '${sourceProvider}' is a third-party provider and cannot be classified as ACTUAL; must be ESTIMATED.`
    );
    effectiveClassification = "ESTIMATED";
  }

  // Competitor private metrics cannot be ACTUAL
  if (input.is_competitor && PRIVATE_COMPETITOR_METRICS.has(metricName.toLowerCase()) && effectiveClassification === "ACTUAL") {
    validationErrors.push(
      `Competitor metric '${metricName}' cannot be presented as ACTUAL verified data.`
    );
    effectiveClassification = "UNVERIFIED";
  }

  // Calculated metrics must document formula
  if (effectiveClassification === "CALCULATED" && (!input.calculation_formula || !input.calculation_formula.trim())) {
    validationErrors.push("CALCULATED metric requires a documented calculation_formula.");
  }

  // Timestamp & freshness check
  const slaHours = input.freshness_sla_hours ?? DEFAULT_SLA_HOURS[input.collection_method] ?? 48;
  const freshness = validateFreshness(input.collected_at, slaHours, now);
  if (!freshness.validTimestamp && freshness.reason) {
    validationErrors.push(freshness.reason);
  }

  // Numeric sanity checks (no NaN / Infinity)
  let sanitizedValue = input.metric_value;
  if (typeof sanitizedValue === "number" && !Number.isFinite(sanitizedValue)) {
    sanitizedValue = null;
    validationErrors.push("Numeric metric_value is NaN or Infinity.");
  }

  const hasValue = sanitizedValue !== null && sanitizedValue !== undefined && sanitizedValue !== "";
  const missingStatus: MissingDataStatus | null = hasValue
    ? null
    : input.missing_status || "DATA_NOT_AVAILABLE";

  // Determine ValidationStatus
  let validationStatus: ValidationStatus;
  const hardRejectionErrors = validationErrors.filter(
    (e) =>
      e.startsWith("Missing ") ||
      e.startsWith("Invalid collection timestamp") ||
      e.startsWith("Collection timestamp is in the future") ||
      e.includes("cannot be classified as ACTUAL") ||
      e.includes("cannot be presented as ACTUAL") ||
      e.includes("requires a documented calculation_formula") ||
      e.includes("NaN")
  );

  if (hardRejectionErrors.length > 0) {
    validationStatus = "REJECTED";
  } else if (!hasValue) {
    validationStatus = "MISSING";
  } else if (freshness.isStale) {
    validationStatus = "STALE";
  } else {
    validationStatus = "VALID";
  }

  const confidence = calculateConfidence({
    data_classification: effectiveClassification,
    collection_method: input.collection_method,
    isStale: freshness.isStale,
    completeness_ratio: input.completeness_ratio,
    hasValue,
  });

  const periodKey =
    input.period_key ||
    (freshness.validTimestamp ? input.collected_at.slice(0, 10) : now.toISOString().slice(0, 10));

  const checksum = computeMetricChecksum({
    target_website: targetWebsite,
    target_country: targetCountry,
    metric_name: metricName,
    source_provider: sourceProvider,
    period_key: periodKey,
    metric_value: sanitizedValue,
    is_demo: isDemo,
  });

  return {
    ...input,
    metric_name: metricName,
    metric_value: sanitizedValue,
    missing_status: missingStatus,
    source_provider: sourceProvider,
    target_website: targetWebsite,
    target_country: targetCountry,
    last_updated_at: input.last_updated_at || now.toISOString(),
    data_classification: effectiveClassification,
    confidence_level: validationStatus === "REJECTED" ? "UNVERIFIED" : confidence.level,
    confidence_reason:
      validationStatus === "REJECTED"
        ? `Rejected by Central Data Integrity Engine: ${hardRejectionErrors.join("; ")}`
        : confidence.reason,
    validation_status: validationStatus,
    validation_errors: validationErrors,
    stale_warning: freshness.isStale,
    stale_reason: freshness.reason,
    is_demo: isDemo,
    revision_number: 1,
    checksum,
    period_key: periodKey,
  };
}

/**
 * Validate a batch of metrics and partition into accepted vs rejected.
 */
export function validateMetricBatch(
  inputs: VerifiedMetricInput[],
  options: { now?: Date } = {}
): {
  accepted: VerifiedMetric[];
  rejected: VerifiedMetric[];
  missing: VerifiedMetric[];
  stale: VerifiedMetric[];
} {
  const accepted: VerifiedMetric[] = [];
  const rejected: VerifiedMetric[] = [];
  const missing: VerifiedMetric[] = [];
  const stale: VerifiedMetric[] = [];

  for (const item of inputs) {
    const validated = validateMetric(item, options);
    if (validated.validation_status === "REJECTED") {
      rejected.push(validated);
    } else {
      accepted.push(validated);
      if (validated.validation_status === "MISSING") missing.push(validated);
      if (validated.validation_status === "STALE") stale.push(validated);
    }
  }

  return { accepted, rejected, missing, stale };
}

/**
 * Duplicate & Historical Revision Resolver (Section 20.7 & 21.2).
 * Never overwrites existing period data:
 * - Identical checksum => duplicate (skip insert)
 * - Same metric/site/country/source/period with new value => revision + 1 (preserve prior snapshot)
 */
export function resolveSnapshotRevision(
  candidate: VerifiedMetric,
  existingPeriodSnapshots: Array<{ checksum: string; revision_number: number }>
): { action: "insert_new" | "insert_revision" | "skip_duplicate"; revisionNumber: number } {
  const exactDuplicate = existingPeriodSnapshots.some((s) => s.checksum === candidate.checksum);
  if (exactDuplicate) {
    return { action: "skip_duplicate", revisionNumber: candidate.revision_number };
  }
  if (existingPeriodSnapshots.length > 0) {
    const maxRev = Math.max(...existingPeriodSnapshots.map((s) => s.revision_number || 1));
    return { action: "insert_revision", revisionNumber: maxRev + 1 };
  }
  return { action: "insert_new", revisionNumber: 1 };
}

/**
 * API Failure Fallback Handler (Section 20.5).
 * Preserves the last successfully collected metric with its original collection date
 * and adds a stale-data warning. NEVER generates replacement fake figures.
 */
export function handleApiFailure(params: {
  provider: string;
  metric_name: string;
  target_website: string;
  target_country?: string;
  errorMessage: string;
  lastKnownMetric: VerifiedMetric | null;
  retryAttempt: number;
  maxRetries?: number;
}): {
  metric: VerifiedMetric;
  shouldRetry: boolean;
  nextRetryDelayMs: number;
  notifyAdmin: boolean;
  errorLog: {
    provider: string;
    error: string;
    retryAttempt: number;
    timestamp: string;
  };
} {
  const maxRetries = params.maxRetries ?? 3;
  const shouldRetry = params.retryAttempt < maxRetries;
  const nextRetryDelayMs = Math.min(60000 * Math.pow(2, params.retryAttempt), 900000);
  const notifyAdmin = params.retryAttempt >= maxRetries;
  const nowIso = new Date().toISOString();

  if (params.lastKnownMetric) {
    const preserved: VerifiedMetric = {
      ...params.lastKnownMetric,
      validation_status: "STALE",
      stale_warning: true,
      stale_reason: `API '${params.provider}' failed (${params.errorMessage}). Showing last verified value from ${params.lastKnownMetric.collected_at}.`,
    };
    return {
      metric: preserved,
      shouldRetry,
      nextRetryDelayMs,
      notifyAdmin,
      errorLog: {
        provider: params.provider,
        error: params.errorMessage,
        retryAttempt: params.retryAttempt,
        timestamp: nowIso,
      },
    };
  }

  // No historical value exists: emit explicit MISSING status, NEVER fabricate numbers
  const missingMetric = validateMetric({
    metric_name: params.metric_name,
    metric_value: null,
    missing_status: "API_CONNECTION_REQUIRED",
    source_provider: params.provider,
    collected_at: nowIso,
    target_website: params.target_website,
    target_country: params.target_country || "GLOBAL",
    collection_method: "official_api",
    data_classification: "UNVERIFIED",
  });

  return {
    metric: {
      ...missingMetric,
      stale_warning: true,
      stale_reason: `API '${params.provider}' unavailable: ${params.errorMessage}`,
    },
    shouldRetry,
    nextRetryDelayMs,
    notifyAdmin,
    errorLog: {
      provider: params.provider,
      error: params.errorMessage,
      retryAttempt: params.retryAttempt,
      timestamp: nowIso,
    },
  };
}

/**
 * Demo Mode Separation Guard (Section 20.8).
 * Strictly filters production vs demo records so they NEVER mix.
 */
export function partitionDemoAndProduction<T extends { is_demo?: boolean | number }>(
  records: T[],
  demoModeEnabled: boolean
): { production: T[]; demo: T[]; activeView: T[] } {
  const production = records.filter((r) => !Boolean(r.is_demo));
  const demo = records.filter((r) => Boolean(r.is_demo));
  return {
    production,
    demo,
    activeView: demoModeEnabled ? demo : production,
  };
}

/**
 * Export Integrity Guard (Section 20.8 & 21.2).
 * Must be called before generating any PDF, Excel, or CSV export.
 * - Blocks demo data in production reports.
 * - Verifies every metric row carries source, classification, timestamp, and confidence.
 */
export function assertExportIntegrity(
  metrics: VerifiedMetric[],
  options: { isProductionReport?: boolean } = { isProductionReport: true }
): { valid: boolean; errors: string[]; sanitizedMetrics: VerifiedMetric[] } {
  const errors: string[] = [];
  const isProd = options.isProductionReport !== false;

  for (const m of metrics) {
    if (isProd && m.is_demo) {
      errors.push(`Demo metric '${m.metric_name}' cannot be included in a production export.`);
    }
    if (!m.source_provider) {
      errors.push(`Metric '${m.metric_name}' missing source_provider for export.`);
    }
    if (!m.data_classification) {
      errors.push(`Metric '${m.metric_name}' missing data_classification for export.`);
    }
    if (!m.collected_at) {
      errors.push(`Metric '${m.metric_name}' missing collected_at for export.`);
    }
    if (!m.confidence_level) {
      errors.push(`Metric '${m.metric_name}' missing confidence_level for export.`);
    }
    if (m.validation_status === "REJECTED") {
      errors.push(`Rejected metric '${m.metric_name}' cannot be exported.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitizedMetrics: errors.length === 0 ? metrics : [],
  };
}

/**
 * AI Evidence & Policy Validator (Section 6, 8 & 20.9).
 * Prevents unsupported AI claims, ranking guarantees, or false SMO->SEO causation.
 */
export function validateAiRecommendationEvidence(rec: {
  title: string;
  description: string;
  expected_benefit: string;
  supporting_metric?: string | null;
  source_reference?: string | null;
  evidence_date?: string | null;
  confidence_level?: ConfidenceLevel | null;
}): { valid: boolean; insufficientEvidence: boolean; violations: string[] } {
  const violations: string[] = [];
  let insufficientEvidence = false;

  if (!rec.supporting_metric || !rec.supporting_metric.trim()) {
    insufficientEvidence = true;
    violations.push("Missing supporting_metric evidence.");
  }
  if (!rec.source_reference || !rec.source_reference.trim()) {
    insufficientEvidence = true;
    violations.push("Missing source_reference.");
  }
  if (!rec.evidence_date || Number.isNaN(new Date(rec.evidence_date).getTime())) {
    insufficientEvidence = true;
    violations.push("Missing or invalid evidence_date.");
  }
  if (!rec.confidence_level) {
    insufficientEvidence = true;
    violations.push("Missing confidence_level.");
  }

  const combinedText = `${rec.title} ${rec.description} ${rec.expected_benefit}`.toLowerCase();

  // Never guarantee ranking positions or traffic increases (Section 8)
  const guaranteePatterns = [
    /\bguarantee[ds]?\s+(#1|number\s*1|top\s*\d+|first\s*page|ranking|traffic)/i,
    /\bwill\s+definitely\s+rank\b/i,
    /\b100%\s+ranking\s+increase\b/i,
  ];
  for (const pat of guaranteePatterns) {
    if (pat.test(combinedText)) {
      violations.push("Prohibited ranking or traffic guarantee detected.");
    }
  }

  // Never claim social media engagement directly causes Google rankings (Section 6)
  if (
    /social\s+(media\s+)?(engagement|likes|followers|shares).*(directly\s+causes?|direct\s+ranking\s+factor|boosts?\s+google\s+ranking\s+directly)/i.test(
      combinedText
    )
  ) {
    violations.push("Prohibited claim: social media engagement does not directly cause Google rankings.");
  }

  return {
    valid: violations.length === 0,
    insufficientEvidence,
    violations,
  };
}
