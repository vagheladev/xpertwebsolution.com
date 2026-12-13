import { z } from "zod";

// =========================================================================
// PHASE 3 - MODULE 2: DAILY AI MARKETING AUTOMATION DATA TYPES & SCHEMAS
// =========================================================================

export type TopicCategory =
  | "artificial_intelligence"
  | "agentic_ai"
  | "ai_business_automation"
  | "custom_software_development"
  | "erp_software"
  | "pharmacy_erp"
  | "web_application_development"
  | "cloud_and_devops"
  | "business_technology"
  | "software_industry_trends";

export type TopicSearchIntent = "informational" | "commercial" | "transactional" | "navigational";

export type TopicStatus = "suggested" | "approved" | "rejected" | "used";

export type ContentType =
  | "educational"
  | "promotional"
  | "technical_tips"
  | "project_showcase"
  | "case_study"
  | "industry_insights"
  | "product_promotion"
  | "technology_news";

export type ContentApprovalStatus =
  | "draft"
  | "ai_generated"
  | "pending_approval"
  | "approved"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed"
  | "rejected";

export type SocialPlatform = "linkedin" | "facebook" | "instagram" | "google_business";

export type PlatformConnectionStatus = "connected" | "expired" | "error" | "disconnected";

export type ScheduleSlot = "morning" | "evening" | "custom";

export type PublishStatus = "scheduled" | "publishing" | "published" | "failed" | "cancelled";

export type ImageAspectRatio = "1:1" | "16:9";

export const WORKFLOW_STATES: { id: ContentApprovalStatus; label: string; color: string }[] = [
  { id: "draft", label: "Draft", color: "text-slate-400 bg-slate-800" },
  { id: "ai_generated", label: "AI Generated", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
  { id: "pending_approval", label: "Pending Approval", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { id: "approved", label: "Approved", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { id: "scheduled", label: "Scheduled", color: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
  { id: "publishing", label: "Publishing", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { id: "published", label: "Published", color: "text-teal-400 bg-teal-500/10 border-teal-500/20" },
  { id: "failed", label: "Failed", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" },
  { id: "rejected", label: "Rejected", color: "text-red-400 bg-red-500/10 border-red-500/20" },
];

// =========================================================================
// 1. BRAND & AUTOMATION SETTINGS
// =========================================================================

export interface MarketingSettings {
  id: number;
  company_name: string;
  website_url: string;
  contact_phone: string;
  contact_email: string;
  logo_url: string;
  primary_color: string;
  accent_color: string;
  font_family: string;
  default_cta: string;
  cta_url: string;
  social_linkedin: string | null;
  social_facebook: string | null;
  social_instagram: string | null;
  social_gmb: string | null;
  watermark_enabled: boolean;
  watermark_position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  watermark_opacity: number;
  preferred_image_ratio: "square" | "landscape" | "both";
  morning_slot_time: string;
  evening_slot_time: string;
  timezone: string;
  auto_generate_daily: boolean;
  require_approval: boolean;
  ai_provider: string;
  ai_model: string;
  monthly_generation_limit: number;
  generations_used_this_month: number;
  updated_at: string;
}

export const MarketingSettingsSchema = z.object({
  company_name: z.string().min(2, "Company name is required"),
  website_url: z.string().url("Valid URL required"),
  contact_phone: z.string().min(8, "Phone number is required"),
  contact_email: z.string().email("Valid email required"),
  logo_url: z.string().min(1, "Logo path is required"),
  primary_color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Valid hex color required"),
  accent_color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Valid hex color required"),
  font_family: z.string().default("Inter, sans-serif"),
  default_cta: z.string().min(5, "Default CTA is required"),
  cta_url: z.string().url("Valid URL required"),
  social_linkedin: z.string().optional().nullable(),
  social_facebook: z.string().optional().nullable(),
  social_instagram: z.string().optional().nullable(),
  social_gmb: z.string().optional().nullable(),
  watermark_enabled: z.boolean().default(true),
  watermark_position: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]).default("bottom-right"),
  watermark_opacity: z.number().min(0.1).max(1.0).default(0.9),
  preferred_image_ratio: z.enum(["square", "landscape", "both"]).default("both"),
  morning_slot_time: z.string().default("09:00"),
  evening_slot_time: z.string().default("21:00"),
  timezone: z.string().default("Asia/Kolkata"),
  auto_generate_daily: z.boolean().default(true),
  require_approval: z.boolean().default(true),
  ai_provider: z.string().default("builtin"),
  ai_model: z.string().default("gpt-4o"),
  monthly_generation_limit: z.number().default(120),
});

// =========================================================================
// 2. MARKETING TOPICS
// =========================================================================

export interface MarketingTopic {
  id: number;
  category: TopicCategory;
  topic: string;
  suggested_heading: string;
  target_audience: string;
  search_intent: TopicSearchIntent;
  why_it_matters: string;
  suggested_cta: string;
  relevant_service_slug: string | null;
  suggested_slot: "morning" | "evening";
  suggested_date: string;
  sources_and_references: string[] | null;
  status: TopicStatus;
  created_at: string;
  updated_at: string;
}

export const MarketingTopicSchema = z.object({
  category: z.string(),
  topic: z.string().min(5, "Topic must be at least 5 characters"),
  suggested_heading: z.string().min(5, "Heading is required"),
  target_audience: z.string().min(3, "Target audience is required"),
  search_intent: z.enum(["informational", "commercial", "transactional", "navigational"]).default("informational"),
  why_it_matters: z.string().min(10, "Explanation why it matters is required"),
  suggested_cta: z.string().min(5, "Suggested CTA is required"),
  relevant_service_slug: z.string().optional().nullable(),
  suggested_slot: z.enum(["morning", "evening"]).default("morning"),
  suggested_date: z.string(),
  sources_and_references: z.array(z.string()).optional().nullable(),
  status: z.enum(["suggested", "approved", "rejected", "used"]).default("suggested"),
});

// =========================================================================
// 3. MARKETING CONTENT
// =========================================================================

export interface MarketingContent {
  id: number;
  topic_id: number | null;
  content_type: ContentType;
  main_heading: string;
  secondary_heading: string | null;
  short_description: string;
  full_caption: string;
  caption_linkedin: string;
  caption_facebook: string;
  caption_instagram: string;
  caption_gmb: string;
  hashtags: string[];
  call_to_action: string;
  target_url: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  status: ContentApprovalStatus;
  rejection_reason: string | null;
  created_by: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export const MarketingContentSchema = z.object({
  topic_id: z.number().optional().nullable(),
  content_type: z.enum([
    "educational",
    "promotional",
    "technical_tips",
    "project_showcase",
    "case_study",
    "industry_insights",
    "product_promotion",
    "technology_news",
  ]),
  main_heading: z.string().min(5, "Main heading required"),
  secondary_heading: z.string().optional().nullable(),
  short_description: z.string().min(10, "Short description required"),
  full_caption: z.string().min(20, "Full caption required"),
  caption_linkedin: z.string().min(10, "LinkedIn caption required"),
  caption_facebook: z.string().min(10, "Facebook caption required"),
  caption_instagram: z.string().min(10, "Instagram caption required"),
  caption_gmb: z.string().min(10, "Google Business caption required"),
  hashtags: z.array(z.string()),
  call_to_action: z.string().min(3, "Call to action required"),
  target_url: z.string().url("Valid URL required"),
  utm_source: z.string().default("social_ai"),
  utm_medium: z.string().default("organic_social"),
  utm_campaign: z.string().default("daily_ai_marketing"),
  status: z.enum([
    "draft",
    "ai_generated",
    "pending_approval",
    "approved",
    "scheduled",
    "publishing",
    "published",
    "failed",
    "rejected",
  ]).default("ai_generated"),
  rejection_reason: z.string().optional().nullable(),
});

// =========================================================================
// 4. CONTENT TRANSLATIONS
// =========================================================================

export interface MarketingContentTranslation {
  id: number;
  content_id: number;
  locale: "en" | "hi" | "gu";
  main_heading: string;
  short_description: string;
  full_caption: string;
  hashtags: string[];
  call_to_action: string;
  created_at: string;
  updated_at: string;
}

// =========================================================================
// 5. MARKETING IMAGES
// =========================================================================

export interface MarketingImage {
  id: number;
  content_id: number | null;
  title: string;
  prompt: string | null;
  aspect_ratio: ImageAspectRatio;
  width: number;
  height: number;
  file_path: string;
  thumbnail_url: string | null;
  has_watermark: boolean;
  has_brand_overlay: boolean;
  file_size_bytes: number;
  mime_type: string;
  is_approved: boolean;
  created_at: string;
}

export const MarketingImageSchema = z.object({
  content_id: z.number().optional().nullable(),
  title: z.string().min(3, "Title required"),
  prompt: z.string().optional().nullable(),
  aspect_ratio: z.enum(["1:1", "16:9"]).default("1:1"),
  width: z.number().default(1080),
  height: z.number().default(1080),
  file_path: z.string().min(1, "File path required"),
  thumbnail_url: z.string().optional().nullable(),
  has_watermark: z.boolean().default(true),
  has_brand_overlay: z.boolean().default(true),
  file_size_bytes: z.number().default(0),
  mime_type: z.string().default("image/png"),
  is_approved: z.boolean().default(false),
});

// =========================================================================
// 6. SOCIAL MEDIA PLATFORM ACCOUNTS
// =========================================================================

export interface MarketingPlatformAccount {
  id: number;
  platform: SocialPlatform;
  account_name: string;
  account_id: string;
  page_or_entity_id: string;
  access_token_encrypted: string;
  refresh_token_encrypted: string | null;
  token_expires_at: string | null;
  permissions_json: string[] | null;
  connection_status: PlatformConnectionStatus;
  last_error_message: string | null;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

// =========================================================================
// 7. SCHEDULED POSTS
// =========================================================================

export interface MarketingScheduledPost {
  id: number;
  content_id: number;
  image_id: number | null;
  slot: ScheduleSlot;
  scheduled_at: string; // ISO / MySQL datetime in Asia/Kolkata
  platforms: SocialPlatform[];
  status: PublishStatus;
  attempts: number;
  max_retries: number;
  last_attempt_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export const MarketingScheduledPostSchema = z.object({
  content_id: z.number(),
  image_id: z.number().optional().nullable(),
  slot: z.enum(["morning", "evening", "custom"]).default("morning"),
  scheduled_at: z.string(),
  platforms: z.array(z.enum(["linkedin", "facebook", "instagram", "google_business"])),
  status: z.enum(["scheduled", "publishing", "published", "failed", "cancelled"]).default("scheduled"),
  max_retries: z.number().default(3),
});

// =========================================================================
// 8. PUBLISH AUDIT LOGS
// =========================================================================

export interface MarketingPublishLog {
  id: number;
  scheduled_post_id: number | null;
  content_id: number;
  platform: SocialPlatform;
  status: "success" | "failed" | "warning";
  remote_post_id: string | null;
  remote_post_url: string | null;
  response_status_code: number | null;
  raw_response: string | null;
  error_message: string | null;
  published_at: string;
}

// =========================================================================
// 9. MARKETING ANALYTICS
// =========================================================================

export interface MarketingAnalytic {
  id: number;
  content_id: number;
  platform: SocialPlatform;
  remote_post_id: string | null;
  impressions: number;
  reach: number;
  clicks: number;
  likes: number;
  comments: number;
  shares: number;
  engagement_rate: number;
  utm_campaign: string | null;
  last_synced_at: string;
  created_at: string;
}
