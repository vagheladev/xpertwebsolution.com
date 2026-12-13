import { executeDb, queryDb } from "@/lib/db";

let tablesEnsured = false;

export const REPORT_MODULE_KEYS = [
  "full_keyword_market_rank",
  "competitor_market_analysis",
  "keyword_research",
  "google_ranking_monitoring",
  "seo_performance",
  "backlink_analysis",
  "seo_recommendations",
] as const;

export type ReportModuleKey = (typeof REPORT_MODULE_KEYS)[number];

export const REPORT_MODULE_LABELS: Record<ReportModuleKey, string> = {
  full_keyword_market_rank: "Full Keyword Market Rank Analysis",
  competitor_market_analysis: "Competitor Market Analysis",
  keyword_research: "Keyword Research",
  google_ranking_monitoring: "Google Ranking Monitoring",
  seo_performance: "SEO Performance",
  backlink_analysis: "Backlink Analysis",
  seo_recommendations: "SEO Recommendations",
};

export async function ensureKeywordMarketTables() {
  if (tablesEnsured) return;

  // 1. seo_projects (Tenant-isolated client SEO projects)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      owner_user_id INT NULL,
      project_name VARCHAR(200) NOT NULL,
      domain VARCHAR(255) NOT NULL,
      base_url VARCHAR(500) NOT NULL,
      default_country VARCHAR(10) DEFAULT 'IN',
      default_location VARCHAR(120) DEFAULT 'India',
      competitor_limit INT DEFAULT 5,
      client_email VARCHAR(255) NULL,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_seo_proj_owner (owner_user_id),
      INDEX idx_seo_proj_domain (domain)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 2. Ensure seo_keywords exists (reuse Phase 3 table if present)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_keywords (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NULL,
      keyword VARCHAR(255) NOT NULL,
      target_url VARCHAR(500) NULL,
      country VARCHAR(10) DEFAULT 'IN',
      location VARCHAR(120) DEFAULT 'India',
      device ENUM('desktop','mobile') DEFAULT 'desktop',
      intent VARCHAR(40) DEFAULT 'commercial',
      current_rank INT NULL,
      previous_rank INT NULL,
      search_volume INT NULL,
      difficulty INT NULL,
      cpc DECIMAL(10,2) NULL,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_kw_proj (project_id),
      INDEX idx_kw_text (keyword)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Add project_id/device/intent columns if legacy seo_keywords lacks them
  for (const col of [
    { name: "project_id", ddl: "INT NULL" },
    { name: "target_url", ddl: "VARCHAR(500) NULL" },
    { name: "country", ddl: "VARCHAR(10) DEFAULT 'IN'" },
    { name: "location", ddl: "VARCHAR(120) DEFAULT 'India'" },
    { name: "device", ddl: "VARCHAR(20) DEFAULT 'desktop'" },
    { name: "intent", ddl: "VARCHAR(40) DEFAULT 'commercial'" },
    { name: "current_rank", ddl: "INT NULL" },
    { name: "previous_rank", ddl: "INT NULL" },
    { name: "search_volume", ddl: "INT NULL" },
    { name: "difficulty", ddl: "INT NULL" },
    { name: "cpc", ddl: "DECIMAL(10,2) NULL" },
    { name: "is_active", ddl: "TINYINT(1) DEFAULT 1" },
  ]) {
    try {
      const exists: any[] = await queryDb(`SHOW COLUMNS FROM seo_keywords LIKE ?`, [col.name]);
      if (exists.length === 0) {
        await executeDb(`ALTER TABLE seo_keywords ADD COLUMN ${col.name} ${col.ddl}`);
      }
    } catch {}
  }

  // 3. seo_keyword_rankings (Historical rank snapshots with Data Integrity metadata)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_keyword_rankings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      keyword_id INT NOT NULL,
      keyword VARCHAR(255) NOT NULL,
      position INT NULL,
      previous_position INT NULL,
      position_delta INT DEFAULT 0,
      ranked_url VARCHAR(500) NULL,
      device ENUM('desktop','mobile') DEFAULT 'desktop',
      country VARCHAR(10) DEFAULT 'IN',
      location VARCHAR(120) DEFAULT 'India',
      search_engine VARCHAR(40) DEFAULT 'google',
      serp_features_json TEXT NULL,
      data_source VARCHAR(80) NOT NULL,
      data_classification ENUM('actual','estimated') NOT NULL DEFAULT 'estimated',
      confidence_indicator ENUM('high','medium','low','unavailable') NOT NULL DEFAULT 'medium',
      collected_at DATETIME NOT NULL,
      period_key VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_kr_proj_period (project_id, period_key),
      INDEX idx_kr_kw (keyword_id, collected_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 4. seo_keyword_metrics (Search volume, KD, CPC, Intent)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_keyword_metrics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      keyword_id INT NOT NULL,
      keyword VARCHAR(255) NOT NULL,
      search_volume INT NULL,
      keyword_difficulty INT NULL,
      cpc DECIMAL(10,2) NULL,
      competition_level VARCHAR(30) NULL,
      search_intent VARCHAR(40) NULL,
      country VARCHAR(10) DEFAULT 'IN',
      data_source VARCHAR(80) NOT NULL,
      data_classification ENUM('actual','estimated') NOT NULL DEFAULT 'estimated',
      confidence_indicator ENUM('high','medium','low','unavailable') NOT NULL DEFAULT 'medium',
      collected_at DATETIME NOT NULL,
      INDEX idx_km_proj (project_id, keyword_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 5. seo_competitors & seo_competitor_rankings & seo_keyword_gaps
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_competitors (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      competitor_name VARCHAR(200) NOT NULL,
      competitor_domain VARCHAR(255) NOT NULL,
      visibility_score DECIMAL(6,2) DEFAULT 0,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_comp_proj (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_competitor_rankings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      competitor_id INT NOT NULL,
      keyword VARCHAR(255) NOT NULL,
      position INT NULL,
      ranked_url VARCHAR(500) NULL,
      device ENUM('desktop','mobile') DEFAULT 'desktop',
      country VARCHAR(10) DEFAULT 'IN',
      data_source VARCHAR(80) NOT NULL,
      data_classification ENUM('actual','estimated') DEFAULT 'estimated',
      confidence_indicator ENUM('high','medium','low','unavailable') DEFAULT 'medium',
      collected_at DATETIME NOT NULL,
      INDEX idx_cr_proj (project_id, competitor_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_keyword_gaps (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      keyword VARCHAR(255) NOT NULL,
      our_position INT NULL,
      competitor_domain VARCHAR(255) NOT NULL,
      competitor_position INT NULL,
      search_volume INT NULL,
      keyword_difficulty INT NULL,
      opportunity_score INT DEFAULT 0,
      data_source VARCHAR(80) NOT NULL,
      collected_at DATETIME NOT NULL,
      INDEX idx_gap_proj (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 6. Client-Specific ON/OFF Report Settings & Modules
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_client_report_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL UNIQUE,
      email_report_enabled TINYINT(1) DEFAULT 1,
      pdf_report_enabled TINYINT(1) DEFAULT 1,
      reporting_frequency ENUM('daily','weekly','every_15_days','monthly') DEFAULT 'daily',
      recipient_email VARCHAR(255) NULL,
      timezone VARCHAR(64) DEFAULT 'Asia/Kolkata',
      last_sent_at DATETIME NULL,
      updated_by INT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_report_modules (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      module_key VARCHAR(80) NOT NULL,
      is_enabled TINYINT(1) DEFAULT 1,
      UNIQUE KEY uk_proj_mod (project_id, module_key)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 7. Report History & Delivery Logs (Deduplication)
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_report_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      period_key VARCHAR(40) NOT NULL,
      frequency VARCHAR(30) NOT NULL,
      included_modules_json TEXT NOT NULL,
      summary_json LONGTEXT NULL,
      pdf_generated TINYINT(1) DEFAULT 0,
      email_sent TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_rep_dedup (project_id, period_key, frequency)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_report_delivery_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      report_history_id INT NULL,
      channel ENUM('email','pdf') NOT NULL,
      recipient VARCHAR(255) NULL,
      status ENUM('sent','skipped','failed') NOT NULL,
      reason VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_deliv_proj (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 8. API Usage & Expenditure, Collection Logs, AI Recommendations
  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_api_usage (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NULL,
      provider VARCHAR(60) NOT NULL,
      endpoint VARCHAR(150) NOT NULL,
      http_status INT NULL,
      cost_usd DECIMAL(10,5) DEFAULT 0,
      latency_ms INT DEFAULT 0,
      success TINYINT(1) DEFAULT 1,
      error_message VARCHAR(300) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_usage_proj (project_id, provider)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_collection_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      job_type VARCHAR(80) NOT NULL,
      status ENUM('success','partial','failed','skipped') NOT NULL,
      records_saved INT DEFAULT 0,
      message VARCHAR(500) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_coll_proj (project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS seo_recommendations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      priority ENUM('Critical','High','Medium','Low') DEFAULT 'Medium',
      what_happened VARCHAR(300) NOT NULL,
      why_it_matters VARCHAR(500) NOT NULL,
      affected_target VARCHAR(300) NOT NULL,
      next_action TEXT NOT NULL,
      expected_outcome VARCHAR(300) NOT NULL,
      data_source VARCHAR(80) NOT NULL,
      is_resolved TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_rec_proj (project_id, priority)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Seed default Xpert Web Solution project if empty
  const existingProjects: any[] = await queryDb(`SELECT id FROM seo_projects LIMIT 1`);
  if (existingProjects.length === 0) {
    const res: any = await executeDb(
      `INSERT INTO seo_projects (owner_user_id, project_name, domain, base_url, default_country, default_location, competitor_limit, client_email)
       VALUES (1, 'Xpert Web Solution', 'xpertwebsolution.com', 'https://www.xpertwebsolution.com', 'IN', 'India', 5, 'vagheladevr@gmail.com')`
    );
    const pid = res.insertId;
    await executeDb(
      `INSERT INTO seo_client_report_settings (project_id, email_report_enabled, pdf_report_enabled, reporting_frequency, recipient_email, timezone)
       VALUES (?, 1, 1, 'daily', 'vagheladevr@gmail.com', 'Asia/Kolkata')`,
      [pid]
    );
    for (const mk of REPORT_MODULE_KEYS) {
      await executeDb(
        `INSERT INTO seo_report_modules (project_id, module_key, is_enabled) VALUES (?, ?, 1)`,
        [pid, mk]
      );
    }
  }

  tablesEnsured = true;
}

export async function getClientReportConfig(projectId: number) {
  await ensureKeywordMarketTables();
  const settingsRows: any[] = await queryDb(
    `SELECT * FROM seo_client_report_settings WHERE project_id = ? LIMIT 1`,
    [projectId]
  );
  if (settingsRows.length === 0) {
    await executeDb(
      `INSERT IGNORE INTO seo_client_report_settings (project_id, email_report_enabled, pdf_report_enabled, reporting_frequency, recipient_email, timezone)
       VALUES (?, 1, 1, 'daily', 'vagheladevr@gmail.com', 'Asia/Kolkata')`,
      [projectId]
    );
  }
  const settings = (
    await queryDb(`SELECT * FROM seo_client_report_settings WHERE project_id = ? LIMIT 1`, [projectId])
  )[0];

  const modRows: any[] = await queryDb(
    `SELECT module_key, is_enabled FROM seo_report_modules WHERE project_id = ?`,
    [projectId]
  );
  const modules: Record<string, boolean> = {};
  for (const mk of REPORT_MODULE_KEYS) {
    const found = modRows.find((r) => r.module_key === mk);
    modules[mk] = found ? Boolean(found.is_enabled) : true;
  }

  return { settings, modules };
}
