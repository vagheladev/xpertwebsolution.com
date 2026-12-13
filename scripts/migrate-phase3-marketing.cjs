const mysql = require('mysql2/promise');

async function migrateMarketing() {
  console.log("=== STARTING PHASE 3 MODULE 2 DATABASE MIGRATION ===");
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
    multipleStatements: true,
  });

  // 1. marketing_settings
  console.log("Creating table [marketing_settings]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_settings\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`company_name\` VARCHAR(255) NOT NULL DEFAULT 'XPERT WEB SOLUTION',
      \`website_url\` VARCHAR(255) NOT NULL DEFAULT 'https://xpertwebsolution.com/',
      \`contact_phone\` VARCHAR(100) NOT NULL DEFAULT '+91 8488899089',
      \`contact_email\` VARCHAR(150) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
      \`logo_url\` VARCHAR(255) NOT NULL DEFAULT '/logo.png',
      \`primary_color\` VARCHAR(20) NOT NULL DEFAULT '#0B132B',
      \`accent_color\` VARCHAR(20) NOT NULL DEFAULT '#0284C7',
      \`font_family\` VARCHAR(100) NOT NULL DEFAULT 'Inter, sans-serif',
      \`default_cta\` VARCHAR(255) NOT NULL DEFAULT 'Get in Touch with our AI Engineering Experts',
      \`cta_url\` VARCHAR(255) NOT NULL DEFAULT 'https://xpertwebsolution.com/contact',
      \`social_linkedin\` VARCHAR(255) NULL,
      \`social_facebook\` VARCHAR(255) NULL,
      \`social_instagram\` VARCHAR(255) NULL,
      \`social_gmb\` VARCHAR(255) NULL,
      \`watermark_enabled\` TINYINT(1) NOT NULL DEFAULT 1,
      \`watermark_position\` ENUM('top-left', 'top-right', 'bottom-left', 'bottom-right') NOT NULL DEFAULT 'bottom-right',
      \`watermark_opacity\` DECIMAL(3, 2) NOT NULL DEFAULT 0.90,
      \`preferred_image_ratio\` ENUM('square', 'landscape', 'both') NOT NULL DEFAULT 'both',
      \`morning_slot_time\` VARCHAR(10) NOT NULL DEFAULT '09:00',
      \`evening_slot_time\` VARCHAR(10) NOT NULL DEFAULT '21:00',
      \`timezone\` VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
      \`auto_generate_daily\` TINYINT(1) NOT NULL DEFAULT 1,
      \`require_approval\` TINYINT(1) NOT NULL DEFAULT 1,
      \`ai_provider\` VARCHAR(50) NOT NULL DEFAULT 'builtin',
      \`ai_model\` VARCHAR(50) NOT NULL DEFAULT 'gpt-4o',
      \`monthly_generation_limit\` INT NOT NULL DEFAULT 120,
      \`generations_used_this_month\` INT NOT NULL DEFAULT 0,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. marketing_topics
  console.log("Creating table [marketing_topics]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_topics\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`category\` VARCHAR(100) NOT NULL,
      \`topic\` VARCHAR(255) NOT NULL,
      \`suggested_heading\` VARCHAR(255) NOT NULL,
      \`target_audience\` VARCHAR(255) NOT NULL,
      \`search_intent\` ENUM('informational', 'commercial', 'transactional', 'navigational') NOT NULL DEFAULT 'informational',
      \`why_it_matters\` TEXT NOT NULL,
      \`suggested_cta\` VARCHAR(255) NOT NULL,
      \`relevant_service_slug\` VARCHAR(150) NULL,
      \`suggested_slot\` ENUM('morning', 'evening') NOT NULL DEFAULT 'morning',
      \`suggested_date\` DATE NOT NULL,
      \`sources_and_references\` JSON NULL,
      \`status\` ENUM('suggested', 'approved', 'rejected', 'used') NOT NULL DEFAULT 'suggested',
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_topic_category\` (\`category\`),
      INDEX \`idx_topic_status\` (\`status\`),
      INDEX \`idx_topic_date\` (\`suggested_date\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 3. marketing_content
  console.log("Creating table [marketing_content]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_content\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`topic_id\` INT NULL,
      \`content_type\` ENUM(
        'educational', 'promotional', 'technical_tips', 'project_showcase',
        'case_study', 'industry_insights', 'product_promotion', 'technology_news'
      ) NOT NULL DEFAULT 'educational',
      \`main_heading\` VARCHAR(255) NOT NULL,
      \`secondary_heading\` VARCHAR(255) NULL,
      \`short_description\` TEXT NOT NULL,
      \`full_caption\` TEXT NOT NULL,
      \`caption_linkedin\` TEXT NOT NULL,
      \`caption_facebook\` TEXT NOT NULL,
      \`caption_instagram\` TEXT NOT NULL,
      \`caption_gmb\` TEXT NOT NULL,
      \`hashtags\` JSON NOT NULL,
      \`call_to_action\` VARCHAR(255) NOT NULL,
      \`target_url\` VARCHAR(255) NOT NULL,
      \`utm_source\` VARCHAR(50) NOT NULL DEFAULT 'social_ai',
      \`utm_medium\` VARCHAR(50) NOT NULL DEFAULT 'organic_social',
      \`utm_campaign\` VARCHAR(100) NOT NULL DEFAULT 'daily_ai_marketing',
      \`status\` ENUM(
        'draft', 'ai_generated', 'pending_approval', 'approved',
        'scheduled', 'publishing', 'published', 'failed', 'rejected'
      ) NOT NULL DEFAULT 'ai_generated',
      \`rejection_reason\` VARCHAR(255) NULL,
      \`created_by\` VARCHAR(100) NULL,
      \`approved_by\` VARCHAR(100) NULL,
      \`approved_at\` DATETIME NULL,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_content_status\` (\`status\`),
      INDEX \`idx_content_type\` (\`content_type\`),
      INDEX \`idx_content_topic\` (\`topic_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 4. marketing_content_translations
  console.log("Creating table [marketing_content_translations]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_content_translations\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`content_id\` INT NOT NULL,
      \`locale\` ENUM('en', 'hi', 'gu') NOT NULL DEFAULT 'en',
      \`main_heading\` VARCHAR(255) NOT NULL,
      \`short_description\` TEXT NOT NULL,
      \`full_caption\` TEXT NOT NULL,
      \`hashtags\` JSON NOT NULL,
      \`call_to_action\` VARCHAR(255) NOT NULL,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY \`uniq_content_locale\` (\`content_id\`, \`locale\`),
      INDEX \`idx_trans_content\` (\`content_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 5. marketing_images
  console.log("Creating table [marketing_images]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_images\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`content_id\` INT NULL,
      \`title\` VARCHAR(255) NOT NULL,
      \`prompt\` TEXT NULL,
      \`aspect_ratio\` ENUM('1:1', '16:9') NOT NULL DEFAULT '1:1',
      \`width\` INT NOT NULL DEFAULT 1080,
      \`height\` INT NOT NULL DEFAULT 1080,
      \`file_path\` VARCHAR(255) NOT NULL,
      \`thumbnail_url\` VARCHAR(255) NULL,
      \`has_watermark\` TINYINT(1) NOT NULL DEFAULT 1,
      \`has_brand_overlay\` TINYINT(1) NOT NULL DEFAULT 1,
      \`file_size_bytes\` BIGINT NOT NULL DEFAULT 0,
      \`mime_type\` VARCHAR(50) NOT NULL DEFAULT 'image/png',
      \`is_approved\` TINYINT(1) NOT NULL DEFAULT 0,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_image_content\` (\`content_id\`),
      INDEX \`idx_image_ratio\` (\`aspect_ratio\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 6. marketing_platform_accounts
  console.log("Creating table [marketing_platform_accounts]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_platform_accounts\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`platform\` ENUM('linkedin', 'facebook', 'instagram', 'google_business') NOT NULL,
      \`account_name\` VARCHAR(255) NOT NULL,
      \`account_id\` VARCHAR(255) NOT NULL,
      \`page_or_entity_id\` VARCHAR(255) NOT NULL,
      \`access_token_encrypted\` TEXT NOT NULL,
      \`refresh_token_encrypted\` TEXT NULL,
      \`token_expires_at\` DATETIME NULL,
      \`permissions_json\` JSON NULL,
      \`connection_status\` ENUM('connected', 'expired', 'error', 'disconnected') NOT NULL DEFAULT 'connected',
      \`last_error_message\` TEXT NULL,
      \`last_verified_at\` DATETIME NULL,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY \`uniq_platform_account\` (\`platform\`, \`account_id\`),
      INDEX \`idx_platform_status\` (\`platform\`, \`connection_status\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 7. marketing_scheduled_posts
  console.log("Creating table [marketing_scheduled_posts]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_scheduled_posts\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`content_id\` INT NOT NULL,
      \`image_id\` INT NULL,
      \`slot\` ENUM('morning', 'evening', 'custom') NOT NULL DEFAULT 'morning',
      \`scheduled_at\` DATETIME NOT NULL,
      \`platforms\` JSON NOT NULL,
      \`status\` ENUM('scheduled', 'publishing', 'published', 'failed', 'cancelled') NOT NULL DEFAULT 'scheduled',
      \`attempts\` INT NOT NULL DEFAULT 0,
      \`max_retries\` INT NOT NULL DEFAULT 3,
      \`last_attempt_at\` DATETIME NULL,
      \`error_message\` TEXT NULL,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_schedule_status_time\` (\`status\`, \`scheduled_at\`),
      INDEX \`idx_schedule_content\` (\`content_id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 8. marketing_publish_logs
  console.log("Creating table [marketing_publish_logs]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_publish_logs\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`scheduled_post_id\` INT NULL,
      \`content_id\` INT NOT NULL,
      \`platform\` ENUM('linkedin', 'facebook', 'instagram', 'google_business') NOT NULL,
      \`status\` ENUM('success', 'failed', 'warning') NOT NULL,
      \`remote_post_id\` VARCHAR(255) NULL,
      \`remote_post_url\` VARCHAR(500) NULL,
      \`response_status_code\` INT NULL,
      \`raw_response\` TEXT NULL,
      \`error_message\` TEXT NULL,
      \`published_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_log_content\` (\`content_id\`),
      INDEX \`idx_log_platform\` (\`platform\`),
      INDEX \`idx_log_status\` (\`status\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 9. marketing_analytics
  console.log("Creating table [marketing_analytics]...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`marketing_analytics\` (
      \`id\` INT PRIMARY KEY AUTO_INCREMENT,
      \`content_id\` INT NOT NULL,
      \`platform\` ENUM('linkedin', 'facebook', 'instagram', 'google_business') NOT NULL,
      \`remote_post_id\` VARCHAR(255) NULL,
      \`impressions\` INT NOT NULL DEFAULT 0,
      \`reach\` INT NOT NULL DEFAULT 0,
      \`clicks\` INT NOT NULL DEFAULT 0,
      \`likes\` INT NOT NULL DEFAULT 0,
      \`comments\` INT NOT NULL DEFAULT 0,
      \`shares\` INT NOT NULL DEFAULT 0,
      \`engagement_rate\` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
      \`utm_campaign\` VARCHAR(100) NULL,
      \`last_synced_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY \`uniq_content_platform_post\` (\`content_id\`, \`platform\`, \`remote_post_id\`),
      INDEX \`idx_analytics_platform\` (\`platform\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Seed marketing_settings default row if not exists
  console.log("Seeding default row into [marketing_settings]...");
  await pool.query(`
    INSERT INTO \`marketing_settings\` (
      \`id\`, \`company_name\`, \`website_url\`, \`contact_phone\`, \`contact_email\`,
      \`logo_url\`, \`primary_color\`, \`accent_color\`, \`font_family\`, \`default_cta\`,
      \`cta_url\`, \`social_linkedin\`, \`social_facebook\`, \`social_instagram\`, \`social_gmb\`,
      \`watermark_enabled\`, \`watermark_position\`, \`watermark_opacity\`, \`preferred_image_ratio\`,
      \`morning_slot_time\`, \`evening_slot_time\`, \`timezone\`, \`auto_generate_daily\`,
      \`require_approval\`, \`ai_provider\`, \`ai_model\`, \`monthly_generation_limit\`
    ) VALUES (
      1, 'XPERT WEB SOLUTION', 'https://xpertwebsolution.com/', '+91 8488899089', 'dev@xpertwebsolution.com',
      '/logo.png', '#0B132B', '#0284C7', 'Inter, sans-serif', 'Get in Touch with our AI Engineering Experts',
      'https://xpertwebsolution.com/contact',
      'https://www.linkedin.com/company/xpertwebsolution',
      'https://www.facebook.com/xpertwebsolution',
      'https://www.instagram.com/xpertwebsolution',
      NULL,
      1, 'bottom-right', 0.90, 'both',
      '09:00', '21:00', 'Asia/Kolkata', 1,
      1, 'builtin', 'gpt-4o', 120
    ) ON DUPLICATE KEY UPDATE \`id\` = 1;
  `);

  // Verify created tables
  const [tables] = await pool.query("SHOW TABLES LIKE 'marketing_%'");
  console.log("\nVERIFIED MARKETING TABLES IN DATABASE:");
  console.log(tables.map(t => Object.values(t)[0]));

  await pool.end();
  console.log("\n=== MIGRATION COMPLETED SUCCESSFULLY ===");
}

migrateMarketing().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
