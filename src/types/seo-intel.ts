import { z } from "zod";

// =========================================================================
// PHASE 4: AI-POWERED SEO, SMO & COMPETITOR INTELLIGENCE SYSTEM
// Core Types, Data Integrity Standards & Validation Schemas
// =========================================================================

// --- SECTION 20 & 21: DATA INTEGRITY CLASSIFICATIONS & STATUSES ---

export type DataClassification =
  | "ACTUAL"      // Directly collected from authorised sources (GSC, GA4, own DB leads)
  | "ESTIMATED"   // Competitor traffic/metrics estimated by third-party providers
  | "OBSERVED"    // Publicly visible information from public crawling / social profiles
  | "CALCULATED"  // Derived from validated inputs using documented formulas
  | "UNVERIFIED"; // Cannot be independently confirmed

export type ConfidenceLevel = "HIGH" | "MEDIUM" | "LOW" | "UNVERIFIED";

export type MissingDataStatus =
  | "DATA_NOT_AVAILABLE"
  | "API_CONNECTION_REQUIRED"
  | "DATA_COLLECTION_PENDING"
  | "VERIFICATION_REQUIRED"
  | "INSUFFICIENT_DATA";

export type ValidationStatus = "VALID" | "STALE" | "REJECTED" | "MISSING";

export type CollectionMethod =
  | "official_api"
  | "third_party_api"
  | "public_crawl"
  | "internal_db"
  | "formula_calculation"
  | "manual_entry"
  | "ai_synthesis";

export interface VerifiedMetricInput {
  metric_name: string;
  metric_value: number | string | boolean | Record<string, unknown> | null;
  unit?: string | null;
  missing_status?: MissingDataStatus | null;
  source_provider: string;
  source_url_or_ref?: string | null;
  collected_at: string;
  last_updated_at?: string;
  target_website: string;
  target_country?: string;
  collection_method: CollectionMethod;
  data_classification: DataClassification;
  calculation_formula?: string | null;
  input_metric_refs?: string[];
  freshness_sla_hours?: number;
  completeness_ratio?: number; // 0..1
  is_demo?: boolean;
  is_competitor?: boolean;
  period_key?: string;
}

export interface VerifiedMetric extends VerifiedMetricInput {
  id?: number;
  last_updated_at: string;
  target_country: string;
  confidence_level: ConfidenceLevel;
  confidence_reason: string;
  validation_status: ValidationStatus;
  validation_errors: string[];
  stale_warning: boolean;
  stale_reason: string | null;
  is_demo: boolean;
  revision_number: number;
  checksum: string;
}

// --- WEBSITE & COUNTRY CONFIGURATION ---

export type MonitoringFrequency = "daily" | "7_days" | "15_days" | "30_days" | "60_days" | "90_days" | "custom";

export interface MonitoredWebsite {
  id: number;
  domain: string;
  url: string;
  brand_name: string;
  is_primary: boolean;
  business_categories: string[];
  services: string[];
  monitoring_frequency: MonitoringFrequency;
  custom_interval_days: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TargetCountry {
  id: number;
  country_code: string; // US, GB, CA, AU, IN
  country_name: string;
  search_engine_domain: string; // google.com, google.co.uk, google.ca, google.com.au, google.co.in
  language_code: string;
  url_prefix: string; // /us, /uk, /ca, /au, /in
  is_initial_core: boolean;
  is_active: boolean;
  created_at: string;
}

// --- COMPETITOR GROUPS ---

export type CompetitorGroup = "global_it_top10" | "direct_seo_top10" | "country_top5";

export type DiscoverySource = "serp_overlap" | "keyword_overlap" | "service_relevance" | "manual";

export interface CompetitorRecord {
  id: number;
  website_id: number;
  name: string;
  domain: string;
  url: string;
  competitor_group: CompetitorGroup;
  target_country: string; // 'GLOBAL' or ISO code like 'US', 'IN'
  discovery_source: DiscoverySource;
  keyword_overlap_score: number | null;
  service_relevance_score: number | null;
  organic_visibility_index: number | null;
  visibility_classification: DataClassification | null;
  visibility_source: string | null;
  is_manual: boolean;
  is_active: boolean;
  last_crawled_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// --- SEO AUDITS (ON-PAGE, TECHNICAL, OFF-PAGE) ---

export type AuditDomain = "on_page" | "technical" | "off_page" | "lead_gen";

export interface PageAuditSnapshot {
  id: number;
  target_website: string;
  page_url: string;
  target_country: string;
  is_competitor: boolean;
  http_status: number | null;
  response_time_ms: number | null;
  robots_allowed: boolean;
  meta_title: string | null;
  meta_title_length: number;
  meta_description: string | null;
  meta_description_length: number;
  h1_tags: string[];
  h2_tags: string[];
  h3_tags: string[];
  canonical_url: string | null;
  schema_types: string[];
  word_count: number;
  images_total: number;
  images_missing_alt: number;
  internal_links_count: number;
  external_links_count: number;
  broken_links_count: number;
  has_https: boolean;
  has_viewport_meta: boolean;
  has_sitemap_ref: boolean;
  has_robots_txt: boolean;
  duplicate_content_hash: string | null;
  core_web_vitals: {
    lcp_ms: number | null;
    cls: number | null;
    inp_ms: number | null;
    performance_score: number | null;
    source_provider: string | null;
    classification: DataClassification | null;
  };
  missing_elements: string[];
  lead_gen_signals: {
    has_contact_form: boolean;
    has_quote_form: boolean;
    has_free_consultation_cta: boolean;
    has_whatsapp_cta: boolean;
    has_phone_cta: boolean;
    has_email_cta: boolean;
    has_case_studies: boolean;
    has_testimonials: boolean;
    cta_count: number;
    inquiry_page_likelihood: "HIGH" | "MEDIUM" | "LOW";
  };
  data_classification: DataClassification;
  confidence_level: ConfidenceLevel;
  source_provider: string;
  collected_at: string;
  is_demo: boolean;
}

// --- KEYWORD & RANK TRACKING ---

export type SearchIntentType = "informational" | "commercial" | "transactional" | "navigational";

export interface IntelKeyword {
  id: number;
  website_id: number;
  keyword: string;
  target_country: string;
  service_category: string | null;
  search_intent: SearchIntentType;
  target_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface KeywordRankSnapshot {
  id: number;
  keyword_id: number;
  keyword: string;
  target_website: string;
  target_country: string;
  is_competitor: boolean;
  position: number | null;
  previous_position: number | null;
  position_delta: number | null;
  ranking_url: string | null;
  search_volume: number | null;
  keyword_difficulty: number | null;
  estimated_traffic: number | null;
  missing_status: MissingDataStatus | null;
  source_provider: string;
  data_classification: DataClassification;
  confidence_level: ConfidenceLevel;
  collected_at: string;
  is_demo: boolean;
}

// --- BACKLINKS / OFF-PAGE ---

export interface BacklinkSnapshot {
  id: number;
  target_website: string;
  target_country: string;
  is_competitor: boolean;
  total_backlinks: number | null;
  referring_domains: number | null;
  new_backlinks: number | null;
  lost_backlinks: number | null;
  top_anchors: Array<{ anchor: string; count: number }>;
  brand_mentions: number | null;
  local_citations: number | null;
  missing_status: MissingDataStatus | null;
  source_provider: string;
  data_classification: DataClassification;
  confidence_level: ConfidenceLevel;
  collected_at: string;
  is_demo: boolean;
}

// --- SMO ANALYSIS ---

export type SmoPlatform = "facebook" | "instagram" | "linkedin" | "youtube" | "x";

export interface SmoProfileSnapshot {
  id: number;
  target_website: string;
  is_competitor: boolean;
  platform: SmoPlatform;
  profile_url: string | null;
  handle: string | null;
  profile_detected: boolean;
  followers_count: number | null;
  posts_per_month: number | null;
  engagement_rate: number | null;
  video_content_present: boolean | null;
  content_topics: string[];
  missing_status: MissingDataStatus | null;
  source_provider: string;
  data_classification: DataClassification;
  confidence_level: ConfidenceLevel;
  collected_at: string;
  is_demo: boolean;
}

// --- SCORING SYSTEM (SECTION 11) ---

export interface SeoScoreBreakdown {
  total_score: number | null; // out of 100, null if insufficient inputs
  technical_seo: { score: number | null; max: 20; unavailable: boolean };
  on_page_seo: { score: number | null; max: 20; unavailable: boolean };
  content_quality: { score: number | null; max: 20; unavailable: boolean };
  off_page_seo: { score: number | null; max: 15; unavailable: boolean };
  keyword_visibility: { score: number | null; max: 15; unavailable: boolean };
  conversion_optimisation: { score: number | null; max: 10; unavailable: boolean };
  smo_score: { score: number | null; max: 100; unavailable: boolean }; // Separate SMO score
  unavailable_components: string[];
  coverage_ratio: number; // 0..1
  data_classification: "CALCULATED";
  confidence_level: ConfidenceLevel;
  benchmark_disclaimer: string;
  calculated_at: string;
}

// --- COMPETITOR CHANGE TRACKER (SECTION 19B) ---

export type ChangeCategory =
  | "new_service_page"
  | "new_blog_post"
  | "new_country_page"
  | "title_description_change"
  | "ranking_shift"
  | "backlink_change"
  | "speed_change"
  | "conversion_cta_change"
  | "social_activity_change"
  | "new_competitor_entry";

export type ImportanceLevel = "critical" | "high" | "medium" | "low";

export interface CompetitorChangeEvent {
  id: number;
  competitor_id: number;
  competitor_name: string;
  website_url: string;
  changed_page_url: string;
  previous_info: string | null;
  new_info: string | null;
  change_category: ChangeCategory;
  importance_level: ImportanceLevel;
  seo_relevance_evaluated: boolean;
  possible_seo_impact: string;
  recommended_action: string;
  source_provider: string;
  data_classification: DataClassification;
  confidence_level: ConfidenceLevel;
  detected_at: string;
  is_demo: boolean;
}

// --- RECOMMENDATIONS & ACTION PLAN (SECTION 10 & 19D) ---

export type RecommendationCategory =
  | "auto_applicable"
  | "requires_admin_approval"
  | "manual_team_work";

export type RecommendationStatus =
  | "New"
  | "Pending Approval"
  | "Approved"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Verified";

export interface AiRecommendationRecord {
  id: number;
  title: string;
  description: string;
  problem_identified: string;
  reason_for_recommendation: string;
  competitor_evidence: string | null;
  affected_url: string;
  current_issue: string;
  suggested_solution: string;
  expected_benefit: string;
  target_keyword: string | null;
  target_country: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  estimated_effort: string;
  suggested_deadline: string | null;
  assigned_person: string;
  status: RecommendationStatus;
  execution_category: RecommendationCategory;
  supporting_metric: string;
  source_reference: string;
  evidence_date: string;
  confidence_level: ConfidenceLevel;
  how_to_measure: string;
  backup_id: number | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  is_demo: boolean;
}

// --- SEO EXPERIMENTS (SECTION 19E) ---

export interface SeoExperimentRecord {
  id: number;
  recommendation_id: number | null;
  title: string;
  what_changed: string;
  why_changed: string;
  previous_condition: string;
  new_condition: string;
  implemented_at: string;
  affected_url: string;
  target_keywords: string[];
  target_country: string;
  baseline_metrics: Record<string, any>;
  day_15_metrics: Record<string, any> | null;
  day_30_metrics: Record<string, any> | null;
  day_60_metrics: Record<string, any> | null;
  day_90_metrics: Record<string, any> | null;
  confounding_factors_note: string; // Seasonality, algorithm updates, simultaneous edits
  status: "active" | "completed" | "inconclusive";
  created_at: string;
}

// --- CONTENT OPPORTUNITIES (SECTION 19F) ---

export type ContentOpportunityType =
  | "missing_service_page"
  | "missing_country_page"
  | "missing_industry_page"
  | "blog_opportunity"
  | "technical_guide"
  | "comparison_article"
  | "case_study"
  | "faq_expansion";

export interface ContentBriefRecord {
  id: number;
  opportunity_type: ContentOpportunityType;
  suggested_title: string;
  target_keyword: string;
  search_intent: SearchIntentType;
  recommended_headings: string[];
  supporting_keywords: string[];
  questions_to_answer: string[];
  suggested_internal_links: string[];
  recommended_cta: string;
  target_country: string;
  evidence_source: string;
  confidence_level: ConfidenceLevel;
  status: "proposed" | "approved" | "drafted" | "published" | "rejected";
  created_at: string;
}

// --- SCHEDULER, ALERTS & REPORTS ---

export interface ScheduleConfig {
  id: number;
  job_key: string; // daily_health, biweekly_competitor_seo, monthly_growth_report, bimonthly_strategy, quarterly_eval
  label: string;
  frequency: MonitoringFrequency;
  interval_days: number;
  is_enabled: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  retry_max: number;
}

export interface AlertRecord {
  id: number;
  alert_type: string;
  severity: ImportanceLevel;
  title: string;
  message: string;
  affected_website: string;
  target_country: string;
  source_provider: string;
  evidence_ref: string | null;
  is_read: boolean;
  email_sent: boolean;
  created_at: string;
}

// --- ZOD SCHEMAS FOR API INPUTS ---

export const WebsiteConfigSchema = z.object({
  url: z.string().url("Valid website URL is required"),
  brand_name: z.string().min(2).max(120),
  is_primary: z.boolean().default(false),
  business_categories: z.array(z.string()).default([]),
  services: z.array(z.string()).default([]),
  monitoring_frequency: z.enum(["daily", "7_days", "15_days", "30_days", "60_days", "90_days", "custom"]).default("15_days"),
  custom_interval_days: z.number().int().min(1).max(365).nullable().optional(),
});

export const CompetitorCreateSchema = z.object({
  website_id: z.number().int().positive().default(1),
  name: z.string().min(2).max(150),
  url: z.string().url("Valid competitor URL is required"),
  competitor_group: z.enum(["global_it_top10", "direct_seo_top10", "country_top5"]),
  target_country: z.string().min(2).max(10).default("GLOBAL"),
  notes: z.string().max(1000).optional().nullable(),
});

export const CountryCreateSchema = z.object({
  country_code: z.string().min(2).max(5).toUpperCase(),
  country_name: z.string().min(2).max(100),
  search_engine_domain: z.string().min(4).max(100).default("google.com"),
  language_code: z.string().min(2).max(10).default("en"),
  url_prefix: z.string().regex(/^\/[a-z]{2,5}$/, "URL prefix must look like /us or /de"),
});

export const RecommendationStatusSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["New", "Pending Approval", "Approved", "In Progress", "Completed", "Rejected", "Verified"]),
  assigned_person: z.string().max(100).optional(),
});

export const ExperimentCreateSchema = z.object({
  recommendation_id: z.number().int().positive().nullable().optional(),
  title: z.string().min(3).max(255),
  what_changed: z.string().min(3),
  why_changed: z.string().min(3),
  previous_condition: z.string().min(1),
  new_condition: z.string().min(1),
  affected_url: z.string().min(1),
  target_keywords: z.array(z.string()).default([]),
  target_country: z.string().default("GLOBAL"),
  confounding_factors_note: z.string().default("Monitor for seasonality, Google core updates, and concurrent site edits."),
});
