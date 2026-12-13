import type { ConfidenceLevel, SeoScoreBreakdown } from "../../types/seo-intel";

// =========================================================================
// TRANSPARENT SEO (100-PT) & SEPARATE SMO SCORING SYSTEM (SECTION 11)
// Never fabricates scores from missing inputs; explicitly tracks
// unavailable_components and coverage_ratio.
// =========================================================================

export interface ScoringInputs {
  // Technical SEO (20 pts)
  technical?: {
    has_https: boolean;
    has_robots_txt: boolean;
    has_sitemap_ref: boolean;
    has_viewport_meta: boolean;
    response_time_ms: number | null;
    lcp_ms?: number | null;
    broken_links_count?: number;
  } | null;

  // On-Page SEO (20 pts)
  on_page?: {
    has_meta_title: boolean;
    title_length_optimal: boolean;
    has_meta_description: boolean;
    desc_length_optimal: boolean;
    has_single_h1: boolean;
    has_canonical: boolean;
    has_schema: boolean;
    images_missing_alt_ratio: number; // 0..1
  } | null;

  // Content Quality (20 pts)
  content?: {
    word_count: number;
    has_h2_h3_hierarchy: boolean;
    internal_links_count: number;
    has_faqs_or_case_studies: boolean;
  } | null;

  // Off-Page SEO (15 pts)
  off_page?: {
    referring_domains: number | null;
    total_backlinks: number | null;
    lost_backlinks?: number | null;
  } | null;

  // Keyword Visibility (15 pts)
  keywords?: {
    total_ranking: number;
    top_3_count: number;
    top_10_count: number;
  } | null;

  // Conversion Optimisation (10 pts)
  conversion?: {
    has_contact_form: boolean;
    has_quote_form: boolean;
    has_whatsapp_or_phone_cta: boolean;
    has_trust_signals: boolean;
    cta_count: number;
  } | null;

  // Separate SMO Inputs (100 pts)
  smo?: {
    platforms_detected: number; // out of 5
    avg_posts_per_month: number | null;
    video_content_present: boolean | null;
    avg_engagement_rate: number | null;
  } | null;
}

export function calculateSeoAndSmoScore(inputs: ScoringInputs): SeoScoreBreakdown {
  const unavailable: string[] = [];
  let availableWeight = 0;
  let earnedWeightedPoints = 0;

  // 1. Technical SEO (max 20)
  let techScore: number | null = null;
  if (inputs.technical) {
    let pts = 0;
    if (inputs.technical.has_https) pts += 4;
    if (inputs.technical.has_robots_txt) pts += 3;
    if (inputs.technical.has_sitemap_ref) pts += 3;
    if (inputs.technical.has_viewport_meta) pts += 3;
    if (inputs.technical.response_time_ms !== null) {
      if (inputs.technical.response_time_ms <= 800) pts += 4;
      else if (inputs.technical.response_time_ms <= 1800) pts += 2.5;
      else pts += 1;
    }
    if ((inputs.technical.broken_links_count ?? 0) === 0) pts += 3;
    techScore = Number(Math.min(20, pts).toFixed(2));
    availableWeight += 20;
    earnedWeightedPoints += techScore;
  } else {
    unavailable.push("Technical SEO (crawl or PageSpeed data required)");
  }

  // 2. On-Page SEO (max 20)
  let onPageScore: number | null = null;
  if (inputs.on_page) {
    let pts = 0;
    if (inputs.on_page.has_meta_title) pts += 3;
    if (inputs.on_page.title_length_optimal) pts += 2;
    if (inputs.on_page.has_meta_description) pts += 3;
    if (inputs.on_page.desc_length_optimal) pts += 2;
    if (inputs.on_page.has_single_h1) pts += 3;
    if (inputs.on_page.has_canonical) pts += 2.5;
    if (inputs.on_page.has_schema) pts += 2.5;
    pts += Math.max(0, 2 * (1 - Math.min(1, inputs.on_page.images_missing_alt_ratio)));
    onPageScore = Number(Math.min(20, pts).toFixed(2));
    availableWeight += 20;
    earnedWeightedPoints += onPageScore;
  } else {
    unavailable.push("On-page SEO (public page crawl required)");
  }

  // 3. Content Quality (max 20)
  let contentScore: number | null = null;
  if (inputs.content) {
    let pts = 0;
    if (inputs.content.word_count >= 1200) pts += 8;
    else if (inputs.content.word_count >= 600) pts += 6;
    else if (inputs.content.word_count >= 300) pts += 3.5;
    else if (inputs.content.word_count > 0) pts += 1;

    if (inputs.content.has_h2_h3_hierarchy) pts += 4;
    if (inputs.content.internal_links_count >= 10) pts += 4;
    else if (inputs.content.internal_links_count >= 3) pts += 2.5;
    if (inputs.content.has_faqs_or_case_studies) pts += 4;
    contentScore = Number(Math.min(20, pts).toFixed(2));
    availableWeight += 20;
    earnedWeightedPoints += contentScore;
  } else {
    unavailable.push("Content quality (crawl data required)");
  }

  // 4. Off-Page SEO (max 15) — ONLY scored if verified backlink provider data exists
  let offPageScore: number | null = null;
  if (inputs.off_page && inputs.off_page.referring_domains !== null) {
    const rd = inputs.off_page.referring_domains;
    let pts = 0;
    if (rd >= 200) pts += 12;
    else if (rd >= 50) pts += 9;
    else if (rd >= 15) pts += 6;
    else if (rd >= 1) pts += 3;
    if ((inputs.off_page.lost_backlinks ?? 0) <= 2) pts += 3;
    offPageScore = Number(Math.min(15, pts).toFixed(2));
    availableWeight += 15;
    earnedWeightedPoints += offPageScore;
  } else {
    unavailable.push("Off-page SEO (Backlink API connection required)");
  }

  // 5. Keyword Visibility (max 15) — ONLY scored if rank tracking / GSC data exists
  let keywordScore: number | null = null;
  if (inputs.keywords && inputs.keywords.total_ranking > 0) {
    const { total_ranking, top_3_count, top_10_count } = inputs.keywords;
    const pts = Math.min(
      15,
      Math.min(5, total_ranking * 0.25) + Math.min(5, top_10_count * 0.8) + Math.min(5, top_3_count * 1.5)
    );
    keywordScore = Number(pts.toFixed(2));
    availableWeight += 15;
    earnedWeightedPoints += keywordScore;
  } else {
    unavailable.push("Keyword visibility (Search Console / SERP tracking required)");
  }

  // 6. Conversion Optimisation (max 10)
  let conversionScore: number | null = null;
  if (inputs.conversion) {
    let pts = 0;
    if (inputs.conversion.has_contact_form) pts += 2.5;
    if (inputs.conversion.has_quote_form) pts += 2.5;
    if (inputs.conversion.has_whatsapp_or_phone_cta) pts += 2;
    if (inputs.conversion.has_trust_signals) pts += 1.5;
    if (inputs.conversion.cta_count >= 2) pts += 1.5;
    conversionScore = Number(Math.min(10, pts).toFixed(2));
    availableWeight += 10;
    earnedWeightedPoints += conversionScore;
  } else {
    unavailable.push("Conversion optimisation (lead-gen crawl required)");
  }

  // Normalized total ONLY across available components (never invent missing points!)
  const coverageRatio = Number((availableWeight / 100).toFixed(2));
  const totalScore =
    availableWeight > 0 ? Number(((earnedWeightedPoints / availableWeight) * 100).toFixed(2)) : null;

  // Separate SMO Score (out of 100)
  let smoScore: number | null = null;
  if (inputs.smo) {
    let sPts = Math.min(40, inputs.smo.platforms_detected * 8);
    let maxSmoAvailable = 40;
    if (inputs.smo.avg_posts_per_month !== null) {
      maxSmoAvailable += 25;
      sPts += Math.min(25, inputs.smo.avg_posts_per_month * 2);
    }
    if (inputs.smo.video_content_present !== null) {
      maxSmoAvailable += 15;
      if (inputs.smo.video_content_present) sPts += 15;
    }
    if (inputs.smo.avg_engagement_rate !== null) {
      maxSmoAvailable += 20;
      sPts += Math.min(20, inputs.smo.avg_engagement_rate * 5);
    }
    smoScore = Number(((sPts / maxSmoAvailable) * 100).toFixed(2));
  } else {
    unavailable.push("SMO score (social profile observation required)");
  }

  const confidence: ConfidenceLevel =
    coverageRatio >= 0.85 ? "HIGH" : coverageRatio >= 0.5 ? "MEDIUM" : coverageRatio > 0 ? "LOW" : "UNVERIFIED";

  return {
    total_score: totalScore,
    technical_seo: { score: techScore, max: 20, unavailable: techScore === null },
    on_page_seo: { score: onPageScore, max: 20, unavailable: onPageScore === null },
    content_quality: { score: contentScore, max: 20, unavailable: contentScore === null },
    off_page_seo: { score: offPageScore, max: 15, unavailable: offPageScore === null },
    keyword_visibility: { score: keywordScore, max: 15, unavailable: keywordScore === null },
    conversion_optimisation: { score: conversionScore, max: 10, unavailable: conversionScore === null },
    smo_score: { score: smoScore, max: 100, unavailable: smoScore === null },
    unavailable_components: unavailable,
    coverage_ratio: coverageRatio,
    data_classification: "CALCULATED",
    confidence_level: confidence,
    benchmark_disclaimer:
      "Internal benchmarking score calculated from verified available components; not Google's official ranking score.",
    calculated_at: new Date().toISOString(),
  };
}
