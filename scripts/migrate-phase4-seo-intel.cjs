const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function loadEnv() {
  const envPath = fs.existsSync('/var/www/xpertwebsolution.com/.env')
    ? '/var/www/xpertwebsolution.com/.env'
    : path.resolve(__dirname, '../.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
      const t = line.trim();
      if (t && !t.startsWith('#') && t.includes('=')) {
        const i = t.indexOf('=');
        env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
      }
    });
  }
  return env;
}

async function migratePhase4SeoIntel() {
  console.log('=== PHASE 4: AI-POWERED SEO, SMO & COMPETITOR INTELLIGENCE DB MIGRATION ===');
  const env = loadEnv();

  const pool = mysql.createPool({
    host: process.env.DB_HOST || env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || env.DB_PORT) || 3306,
    user: process.env.DB_USER || env.DB_USER || 'pma_admin',
    password: process.env.DB_PASSWORD || env.DB_PASSWORD || 'MyNewStrongPass123!',
    database: process.env.DB_NAME || env.DB_NAME || 'xwsai_db',
    waitForConnections: true,
    connectionLimit: 5,
  });

  const conn = await pool.getConnection();

  try {
    // 1. Monitored Websites (supports primary + multiple websites)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_websites\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`domain\` VARCHAR(255) NOT NULL UNIQUE,
        \`url\` VARCHAR(500) NOT NULL,
        \`brand_name\` VARCHAR(150) NOT NULL,
        \`is_primary\` TINYINT(1) DEFAULT 0,
        \`business_categories\` JSON DEFAULT NULL,
        \`services\` JSON DEFAULT NULL,
        \`monitoring_frequency\` VARCHAR(30) DEFAULT '15_days',
        \`custom_interval_days\` INT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Target Countries (US, UK, CA, AU, IN + expandable)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_countries\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`country_code\` VARCHAR(10) NOT NULL UNIQUE,
        \`country_name\` VARCHAR(100) NOT NULL,
        \`search_engine_domain\` VARCHAR(100) DEFAULT 'google.com',
        \`language_code\` VARCHAR(10) DEFAULT 'en',
        \`url_prefix\` VARCHAR(20) NOT NULL,
        \`is_initial_core\` TINYINT(1) DEFAULT 0,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 3. Competitors (Global Top 10 IT, Direct SEO Top 10, Country Top 5)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_competitors\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`website_id\` INT NOT NULL DEFAULT 1,
        \`name\` VARCHAR(150) NOT NULL,
        \`domain\` VARCHAR(255) NOT NULL,
        \`url\` VARCHAR(500) NOT NULL,
        \`competitor_group\` ENUM('global_it_top10', 'direct_seo_top10', 'country_top5') NOT NULL,
        \`target_country\` VARCHAR(10) NOT NULL DEFAULT 'GLOBAL',
        \`discovery_source\` ENUM('serp_overlap', 'keyword_overlap', 'service_relevance', 'manual') DEFAULT 'manual',
        \`keyword_overlap_score\` DECIMAL(6,2) DEFAULT NULL,
        \`service_relevance_score\` DECIMAL(6,2) DEFAULT NULL,
        \`organic_visibility_index\` DECIMAL(10,2) DEFAULT NULL,
        \`visibility_classification\` ENUM('ACTUAL', 'ESTIMATED', 'OBSERVED', 'CALCULATED', 'UNVERIFIED') DEFAULT NULL,
        \`visibility_source\` VARCHAR(100) DEFAULT NULL,
        \`is_manual\` TINYINT(1) DEFAULT 0,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`last_crawled_at\` DATETIME DEFAULT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY \`uq_comp_group_country\` (\`website_id\`, \`domain\`, \`competitor_group\`, \`target_country\`),
        INDEX \`idx_group_country\` (\`competitor_group\`, \`target_country\`),
        FOREIGN KEY (\`website_id\`) REFERENCES \`seo_intel_websites\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Central Verified Metrics Ledger (Historical Snapshots - Never Overwrite)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_verified_metrics\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`metric_name\` VARCHAR(120) NOT NULL,
        \`metric_value\` JSON DEFAULT NULL,
        \`unit\` VARCHAR(40) DEFAULT NULL,
        \`missing_status\` VARCHAR(50) DEFAULT NULL,
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`source_url_or_ref\` VARCHAR(500) DEFAULT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`last_updated_at\` DATETIME NOT NULL,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) NOT NULL DEFAULT 'GLOBAL',
        \`collection_method\` VARCHAR(50) NOT NULL,
        \`data_classification\` ENUM('ACTUAL', 'ESTIMATED', 'OBSERVED', 'CALCULATED', 'UNVERIFIED') NOT NULL,
        \`confidence_level\` ENUM('HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED') NOT NULL,
        \`confidence_reason\` TEXT NOT NULL,
        \`validation_status\` ENUM('VALID', 'STALE', 'REJECTED', 'MISSING') NOT NULL,
        \`calculation_formula\` TEXT DEFAULT NULL,
        \`stale_warning\` TINYINT(1) DEFAULT 0,
        \`stale_reason\` VARCHAR(255) DEFAULT NULL,
        \`period_key\` VARCHAR(40) NOT NULL,
        \`revision_number\` INT NOT NULL DEFAULT 1,
        \`checksum\` VARCHAR(64) NOT NULL,
        \`is_demo\` TINYINT(1) NOT NULL DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_metric_lookup\` (\`target_website\`, \`target_country\`, \`metric_name\`, \`is_demo\`, \`collected_at\`),
        INDEX \`idx_checksum\` (\`checksum\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. Data Integrity Audit Logs
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_data_audit_logs\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`metric_name\` VARCHAR(120) NOT NULL,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`source_provider\` VARCHAR(100) DEFAULT NULL,
        \`action\` VARCHAR(50) NOT NULL,
        \`validation_status\` VARCHAR(30) NOT NULL,
        \`details\` TEXT NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_audit_time\` (\`created_at\`, \`validation_status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 6. API Provider Configurations (Encrypted keys & quota tracking)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_api_providers\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`provider_key\` VARCHAR(60) NOT NULL UNIQUE,
        \`display_name\` VARCHAR(120) NOT NULL,
        \`category\` ENUM('google_official', 'seo_third_party', 'social', 'ai_llm', 'crawler') NOT NULL,
        \`api_key_encrypted\` TEXT DEFAULT NULL,
        \`api_secret_encrypted\` TEXT DEFAULT NULL,
        \`config_json\` JSON DEFAULT NULL,
        \`is_configured\` TINYINT(1) DEFAULT 0,
        \`status\` ENUM('connected', 'disconnected', 'error', 'rate_limited') DEFAULT 'disconnected',
        \`last_success_at\` DATETIME DEFAULT NULL,
        \`last_error_at\` DATETIME DEFAULT NULL,
        \`last_error_message\` TEXT DEFAULT NULL,
        \`consecutive_failures\` INT DEFAULT 0,
        \`daily_quota_limit\` INT DEFAULT NULL,
        \`daily_quota_used\` INT DEFAULT 0,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 7. API Usage & Retry Log
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_api_usage_logs\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`provider_key\` VARCHAR(60) NOT NULL,
        \`endpoint\` VARCHAR(255) NOT NULL,
        \`http_status\` INT DEFAULT NULL,
        \`latency_ms\` INT DEFAULT NULL,
        \`success\` TINYINT(1) DEFAULT 1,
        \`retry_attempt\` INT DEFAULT 0,
        \`error_message\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_provider_time\` (\`provider_key\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 8. Page SEO / Technical / Lead-Gen Crawl Snapshots
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_page_audits\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`page_url\` VARCHAR(500) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`is_competitor\` TINYINT(1) DEFAULT 0,
        \`http_status\` INT DEFAULT NULL,
        \`response_time_ms\` INT DEFAULT NULL,
        \`robots_allowed\` TINYINT(1) DEFAULT 1,
        \`meta_title\` VARCHAR(500) DEFAULT NULL,
        \`meta_description\` TEXT DEFAULT NULL,
        \`canonical_url\` VARCHAR(500) DEFAULT NULL,
        \`h1_tags\` JSON DEFAULT NULL,
        \`h2_tags\` JSON DEFAULT NULL,
        \`h3_tags\` JSON DEFAULT NULL,
        \`schema_types\` JSON DEFAULT NULL,
        \`word_count\` INT DEFAULT 0,
        \`images_total\` INT DEFAULT 0,
        \`images_missing_alt\` INT DEFAULT 0,
        \`internal_links_count\` INT DEFAULT 0,
        \`external_links_count\` INT DEFAULT 0,
        \`broken_links_count\` INT DEFAULT 0,
        \`has_https\` TINYINT(1) DEFAULT 0,
        \`has_viewport_meta\` TINYINT(1) DEFAULT 0,
        \`has_sitemap_ref\` TINYINT(1) DEFAULT 0,
        \`has_robots_txt\` TINYINT(1) DEFAULT 0,
        \`duplicate_content_hash\` VARCHAR(64) DEFAULT NULL,
        \`core_web_vitals\` JSON DEFAULT NULL,
        \`missing_elements\` JSON DEFAULT NULL,
        \`lead_gen_signals\` JSON DEFAULT NULL,
        \`social_links\` JSON DEFAULT NULL,
        \`data_classification\` VARCHAR(20) NOT NULL DEFAULT 'OBSERVED',
        \`confidence_level\` VARCHAR(20) NOT NULL DEFAULT 'HIGH',
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_crawl_site\` (\`target_website\`, \`collected_at\`, \`is_demo\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 9. Country-Aware Keywords & Historical Rank Snapshots
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_keywords\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`website_id\` INT NOT NULL DEFAULT 1,
        \`keyword\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) NOT NULL DEFAULT 'US',
        \`service_category\` VARCHAR(100) DEFAULT NULL,
        \`search_intent\` ENUM('informational', 'commercial', 'transactional', 'navigational') DEFAULT 'commercial',
        \`target_url\` VARCHAR(500) DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY \`uq_kw_country\` (\`website_id\`, \`keyword\`, \`target_country\`),
        FOREIGN KEY (\`website_id\`) REFERENCES \`seo_intel_websites\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_rank_snapshots\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`keyword_id\` INT NOT NULL,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) NOT NULL,
        \`is_competitor\` TINYINT(1) DEFAULT 0,
        \`position\` INT DEFAULT NULL,
        \`previous_position\` INT DEFAULT NULL,
        \`position_delta\` INT DEFAULT NULL,
        \`ranking_url\` VARCHAR(500) DEFAULT NULL,
        \`search_volume\` INT DEFAULT NULL,
        \`keyword_difficulty\` INT DEFAULT NULL,
        \`estimated_traffic\` INT DEFAULT NULL,
        \`missing_status\` VARCHAR(50) DEFAULT NULL,
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`data_classification\` VARCHAR(20) NOT NULL,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        INDEX \`idx_rank_lookup\` (\`keyword_id\`, \`target_website\`, \`target_country\`, \`collected_at\`),
        FOREIGN KEY (\`keyword_id\`) REFERENCES \`seo_intel_keywords\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 10. Backlink Snapshots
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_backlink_snapshots\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`is_competitor\` TINYINT(1) DEFAULT 0,
        \`total_backlinks\` INT DEFAULT NULL,
        \`referring_domains\` INT DEFAULT NULL,
        \`new_backlinks\` INT DEFAULT NULL,
        \`lost_backlinks\` INT DEFAULT NULL,
        \`top_anchors\` JSON DEFAULT NULL,
        \`brand_mentions\` INT DEFAULT NULL,
        \`local_citations\` INT DEFAULT NULL,
        \`missing_status\` VARCHAR(50) DEFAULT NULL,
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`data_classification\` VARCHAR(20) NOT NULL,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        INDEX \`idx_backlink_site\` (\`target_website\`, \`collected_at\`, \`is_demo\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 11. SMO Profiles & Snapshots
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_smo_snapshots\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`is_competitor\` TINYINT(1) DEFAULT 0,
        \`platform\` ENUM('facebook', 'instagram', 'linkedin', 'youtube', 'x') NOT NULL,
        \`profile_url\` VARCHAR(500) DEFAULT NULL,
        \`handle\` VARCHAR(150) DEFAULT NULL,
        \`profile_detected\` TINYINT(1) DEFAULT 0,
        \`followers_count\` INT DEFAULT NULL,
        \`posts_per_month\` DECIMAL(6,2) DEFAULT NULL,
        \`engagement_rate\` DECIMAL(6,3) DEFAULT NULL,
        \`video_content_present\` TINYINT(1) DEFAULT NULL,
        \`content_topics\` JSON DEFAULT NULL,
        \`missing_status\` VARCHAR(50) DEFAULT NULL,
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`data_classification\` VARCHAR(20) NOT NULL,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        INDEX \`idx_smo_site\` (\`target_website\`, \`platform\`, \`collected_at\`, \`is_demo\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 12. Score Snapshots (100-pt SEO + Separate SMO Score)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_score_snapshots\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`is_competitor\` TINYINT(1) DEFAULT 0,
        \`total_seo_score\` DECIMAL(5,2) DEFAULT NULL,
        \`technical_score\` DECIMAL(5,2) DEFAULT NULL,
        \`on_page_score\` DECIMAL(5,2) DEFAULT NULL,
        \`content_score\` DECIMAL(5,2) DEFAULT NULL,
        \`off_page_score\` DECIMAL(5,2) DEFAULT NULL,
        \`keyword_score\` DECIMAL(5,2) DEFAULT NULL,
        \`conversion_score\` DECIMAL(5,2) DEFAULT NULL,
        \`smo_score\` DECIMAL(5,2) DEFAULT NULL,
        \`unavailable_components\` JSON DEFAULT NULL,
        \`coverage_ratio\` DECIMAL(4,2) DEFAULT 0.00,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`collected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        INDEX \`idx_score_site\` (\`target_website\`, \`target_country\`, \`collected_at\`, \`is_demo\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 13. Competitor Change Tracker (Section 19B)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_competitor_changes\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`competitor_id\` INT NOT NULL,
        \`competitor_name\` VARCHAR(150) NOT NULL,
        \`website_url\` VARCHAR(500) NOT NULL,
        \`changed_page_url\` VARCHAR(500) NOT NULL,
        \`previous_info\` TEXT DEFAULT NULL,
        \`new_info\` TEXT DEFAULT NULL,
        \`change_category\` VARCHAR(50) NOT NULL,
        \`importance_level\` ENUM('critical', 'high', 'medium', 'low') DEFAULT 'medium',
        \`seo_relevance_evaluated\` TINYINT(1) DEFAULT 1,
        \`possible_seo_impact\` TEXT NOT NULL,
        \`recommended_action\` TEXT NOT NULL,
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`data_classification\` VARCHAR(20) NOT NULL DEFAULT 'OBSERVED',
        \`confidence_level\` VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
        \`detected_at\` DATETIME NOT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        INDEX \`idx_change_comp\` (\`competitor_id\`, \`detected_at\`, \`importance_level\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 14. AI Strategic Comparisons (10 + 12 Questions)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_ai_analyses\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`analysis_type\` ENUM('competitor_intelligence', 'strategic_comparison', 'long_term_learning', 'growth_strategy') NOT NULL,
        \`answers_json\` JSON NOT NULL,
        \`evidence_refs\` JSON NOT NULL,
        \`provider_used\` VARCHAR(80) NOT NULL,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`is_demo\` TINYINT(1) DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 15. AI Recommendations & Change Management (Section 10 & 19D)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_recommendations\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`description\` TEXT NOT NULL,
        \`problem_identified\` TEXT NOT NULL,
        \`reason_for_recommendation\` TEXT NOT NULL,
        \`competitor_evidence\` TEXT DEFAULT NULL,
        \`affected_url\` VARCHAR(500) NOT NULL,
        \`current_issue\` TEXT NOT NULL,
        \`suggested_solution\` TEXT NOT NULL,
        \`expected_benefit\` TEXT NOT NULL,
        \`target_keyword\` VARCHAR(255) DEFAULT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`priority\` ENUM('Critical', 'High', 'Medium', 'Low') DEFAULT 'Medium',
        \`estimated_effort\` VARCHAR(80) NOT NULL,
        \`suggested_deadline\` DATE DEFAULT NULL,
        \`assigned_person\` VARCHAR(100) DEFAULT 'SEO Team',
        \`status\` ENUM('New', 'Pending Approval', 'Approved', 'In Progress', 'Completed', 'Rejected', 'Verified') DEFAULT 'Pending Approval',
        \`execution_category\` ENUM('auto_applicable', 'requires_admin_approval', 'manual_team_work') DEFAULT 'requires_admin_approval',
        \`supporting_metric\` TEXT NOT NULL,
        \`source_reference\` VARCHAR(255) NOT NULL,
        \`evidence_date\` DATETIME NOT NULL,
        \`confidence_level\` ENUM('HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED') NOT NULL,
        \`how_to_measure\` TEXT NOT NULL,
        \`backup_id\` BIGINT DEFAULT NULL,
        \`verified_at\` DATETIME DEFAULT NULL,
        \`is_demo\` TINYINT(1) DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_rec_status\` (\`status\`, \`priority\`, \`target_country\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 16. Change Backups & Rollback Ledger (Section 10)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_change_backups\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`recommendation_id\` BIGINT DEFAULT NULL,
        \`target_table\` VARCHAR(80) NOT NULL,
        \`target_record_key\` VARCHAR(255) NOT NULL,
        \`previous_state\` JSON NOT NULL,
        \`applied_state\` JSON NOT NULL,
        \`applied_by\` VARCHAR(100) NOT NULL,
        \`is_rolled_back\` TINYINT(1) DEFAULT 0,
        \`rolled_back_at\` DATETIME DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 17. SEO Experiments & 15/30/60/90d Results Tracking (Section 19E)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_experiments\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`recommendation_id\` BIGINT DEFAULT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`what_changed\` TEXT NOT NULL,
        \`why_changed\` TEXT NOT NULL,
        \`previous_condition\` TEXT NOT NULL,
        \`new_condition\` TEXT NOT NULL,
        \`implemented_at\` DATETIME NOT NULL,
        \`affected_url\` VARCHAR(500) NOT NULL,
        \`target_keywords\` JSON NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`baseline_metrics\` JSON NOT NULL,
        \`day_15_metrics\` JSON DEFAULT NULL,
        \`day_30_metrics\` JSON DEFAULT NULL,
        \`day_60_metrics\` JSON DEFAULT NULL,
        \`day_90_metrics\` JSON DEFAULT NULL,
        \`confounding_factors_note\` TEXT NOT NULL,
        \`status\` ENUM('active', 'completed', 'inconclusive') DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 18. AI Content Opportunity Engine & Briefs (Section 19F)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_content_opportunities\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`opportunity_type\` VARCHAR(60) NOT NULL,
        \`suggested_title\` VARCHAR(255) NOT NULL,
        \`target_keyword\` VARCHAR(255) NOT NULL,
        \`search_intent\` VARCHAR(40) NOT NULL,
        \`recommended_headings\` JSON NOT NULL,
        \`supporting_keywords\` JSON NOT NULL,
        \`questions_to_answer\` JSON NOT NULL,
        \`suggested_internal_links\` JSON NOT NULL,
        \`recommended_cta\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`evidence_source\` VARCHAR(255) NOT NULL,
        \`confidence_level\` VARCHAR(20) NOT NULL,
        \`status\` ENUM('proposed', 'approved', 'drafted', 'published', 'rejected') DEFAULT 'proposed',
        \`is_demo\` TINYINT(1) DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 19. Automated Scheduler & Job Execution Logs (Section 9 & 19J)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_schedules\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`job_key\` VARCHAR(80) NOT NULL UNIQUE,
        \`label\` VARCHAR(150) NOT NULL,
        \`frequency\` VARCHAR(30) NOT NULL,
        \`interval_days\` INT NOT NULL,
        \`is_enabled\` TINYINT(1) DEFAULT 1,
        \`last_run_at\` DATETIME DEFAULT NULL,
        \`next_run_at\` DATETIME DEFAULT NULL,
        \`retry_max\` INT DEFAULT 3,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_job_runs\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`job_key\` VARCHAR(80) NOT NULL,
        \`trigger_source\` ENUM('cron', 'manual', 'retry') DEFAULT 'cron',
        \`status\` ENUM('running', 'completed', 'failed', 'retrying') NOT NULL,
        \`retry_count\` INT DEFAULT 0,
        \`summary\` JSON DEFAULT NULL,
        \`error_message\` TEXT DEFAULT NULL,
        \`started_at\` DATETIME NOT NULL,
        \`completed_at\` DATETIME DEFAULT NULL,
        INDEX \`idx_job_key_time\` (\`job_key\`, \`started_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 20. Alerts & Threshold Rules (Section 14 & 19G)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_alert_rules\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`rule_key\` VARCHAR(80) NOT NULL UNIQUE,
        \`label\` VARCHAR(150) NOT NULL,
        \`threshold_value\` DECIMAL(10,2) NOT NULL,
        \`threshold_unit\` VARCHAR(30) NOT NULL,
        \`email_enabled\` TINYINT(1) DEFAULT 1,
        \`is_enabled\` TINYINT(1) DEFAULT 1,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_alerts\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`alert_type\` VARCHAR(80) NOT NULL,
        \`severity\` ENUM('critical', 'high', 'medium', 'low') DEFAULT 'medium',
        \`title\` VARCHAR(255) NOT NULL,
        \`message\` TEXT NOT NULL,
        \`affected_website\` VARCHAR(255) NOT NULL,
        \`target_country\` VARCHAR(10) DEFAULT 'GLOBAL',
        \`source_provider\` VARCHAR(100) NOT NULL,
        \`evidence_ref\` VARCHAR(255) DEFAULT NULL,
        \`is_read\` TINYINT(1) DEFAULT 0,
        \`email_sent\` TINYINT(1) DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_alert_read\` (\`is_read\`, \`severity\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 21. Monthly / Periodical Stored Reports (Section 9 & 15 & 19I)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`seo_intel_reports\` (
        \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
        \`report_type\` ENUM('baseline_day1', 'biweekly_15d', 'monthly_30d', 'strategy_60d', 'quarterly_90d', 'custom') NOT NULL,
        \`period_start\` DATE NOT NULL,
        \`period_end\` DATE NOT NULL,
        \`target_website\` VARCHAR(255) NOT NULL,
        \`report_payload\` LONGTEXT NOT NULL,
        \`contains_demo_data\` TINYINT(1) NOT NULL DEFAULT 0,
        \`generated_by\` VARCHAR(100) DEFAULT 'Automated Scheduler',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_report_period\` (\`report_type\`, \`period_end\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // =========================================================================
    // SEED REAL CONFIGURATION ONLY (ZERO FAKE METRICS)
    // =========================================================================

    // Primary Website
    await conn.query(`
      INSERT INTO \`seo_intel_websites\` (
        \`domain\`, \`url\`, \`brand_name\`, \`is_primary\`, \`business_categories\`, \`services\`, \`monitoring_frequency\`
      ) VALUES (
        'xpertwebsolution.com',
        'https://xpertwebsolution.com',
        'Xpert Web Solution',
        1,
        JSON_ARRAY('IT Services', 'Custom Software Development', 'AI & Agentic AI', 'Enterprise ERP', 'Web Engineering'),
        JSON_ARRAY('Agentic AI Development', 'AI Business Automation', 'Custom Software Development', 'Pharmacy ERP Software', 'Custom ERP Development', 'AI Chatbots', 'Dedicated Developers', 'Next.js Web Development'),
        '15_days'
      )
      ON DUPLICATE KEY UPDATE \`url\` = VALUES(\`url\`), \`brand_name\` = VALUES(\`brand_name\`);
    `);

    // 5 Core Target Countries
    const coreCountries = [
      ['US', 'United States', 'google.com', 'en', '/us', 1],
      ['GB', 'United Kingdom', 'google.co.uk', 'en', '/uk', 1],
      ['CA', 'Canada', 'google.ca', 'en', '/ca', 1],
      ['AU', 'Australia', 'google.com.au', 'en', '/au', 1],
      ['IN', 'India', 'google.co.in', 'en', '/in', 1],
    ];
    for (const c of coreCountries) {
      await conn.query(`
        INSERT INTO \`seo_intel_countries\` (
          \`country_code\`, \`country_name\`, \`search_engine_domain\`, \`language_code\`, \`url_prefix\`, \`is_initial_core\`, \`is_active\`
        ) VALUES (?, ?, ?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE \`country_name\` = VALUES(\`country_name\`), \`search_engine_domain\` = VALUES(\`search_engine_domain\`);
      `, c);
    }

    // Default Schedules (Daily, 15d, 30d, 60d, 90d)
    const schedules = [
      ['daily_health', 'Daily Critical Technical Website Health Check', 'daily', 1],
      ['biweekly_competitor_seo', '15-Day Full Competitor & SEO Change Analysis', '15_days', 15],
      ['monthly_growth_report', '30-Day Monthly SEO Growth Report & Action Plan', '30_days', 30],
      ['bimonthly_strategy', '60-Day Overall SEO Strategy Review', '60_days', 60],
      ['quarterly_eval', '90-Day Long-Term Growth & Country Performance Review', '90_days', 90],
    ];
    for (const s of schedules) {
      await conn.query(`
        INSERT INTO \`seo_intel_schedules\` (\`job_key\`, \`label\`, \`frequency\`, \`interval_days\`, \`is_enabled\`, \`next_run_at\`)
        VALUES (?, ?, ?, ?, 1, DATE_ADD(NOW(), INTERVAL ? DAY))
        ON DUPLICATE KEY UPDATE \`label\` = VALUES(\`label\`);
      `, [...s, s[3]]);
    }

    // Default Alert Rules
    const alertRules = [
      ['keyword_rank_drop', 'Keyword Ranking Position Drop', 3, 'positions'],
      ['competitor_overtake', 'Competitor Overtook Our Ranking', 1, 'rank_delta'],
      ['backlink_loss', 'Important Backlinks Lost', 5, 'backlinks'],
      ['critical_seo_error', 'Critical Technical SEO Error Detected', 1, 'errors'],
      ['website_downtime', 'Website HTTP Non-200 / Downtime', 1, 'failures'],
      ['traffic_drop', 'Organic Traffic Significant Drop', 20, 'percent'],
      ['incomplete_approved_task', 'Approved SEO Task Overdue', 7, 'days'],
    ];
    for (const r of alertRules) {
      await conn.query(`
        INSERT INTO \`seo_intel_alert_rules\` (\`rule_key\`, \`label\`, \`threshold_value\`, \`threshold_unit\`)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE \`label\` = VALUES(\`label\`);
      `, r);
    }

    // API Integration Provider Slots (disconnected until configured)
    const providers = [
      ['google_search_console', 'Google Search Console API', 'google_official', 2000],
      ['google_analytics_4', 'Google Analytics 4 Data API', 'google_official', 2000],
      ['google_pagespeed', 'Google PageSpeed Insights API', 'google_official', 400],
      ['google_ads_keywords', 'Google Ads Keyword Planner API', 'google_official', 1000],
      ['semrush', 'Semrush API', 'seo_third_party', 1000],
      ['ahrefs', 'Ahrefs API', 'seo_third_party', 1000],
      ['serper_serp', 'Google SERP Discovery API (Serper/DataForSEO)', 'seo_third_party', 500],
      ['openai_llm', 'OpenAI / Gemini AI Intelligence API', 'ai_llm', 500],
      ['public_crawler', 'Respectful Public HTML & Robots Crawler (Built-in)', 'crawler', 5000],
    ];
    for (const p of providers) {
      const isBuiltin = p[0] === 'public_crawler' ? 1 : 0;
      const status = isBuiltin ? 'connected' : 'disconnected';
      await conn.query(`
        INSERT INTO \`seo_intel_api_providers\` (\`provider_key\`, \`display_name\`, \`category\`, \`is_configured\`, \`status\`, \`daily_quota_limit\`)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE \`display_name\` = VALUES(\`display_name\`);
      `, [p[0], p[1], p[2], isBuiltin, status, p[3]]);
    }

    console.log('✓ All Phase 4 tables and real configuration seeds verified.');
  } finally {
    conn.release();
    await pool.end();
  }
}

migratePhase4SeoIntel().catch((err) => {
  console.error('Phase 4 migration failed:', err);
  process.exit(1);
});
