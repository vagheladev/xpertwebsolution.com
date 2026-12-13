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

async function migrateDailyPlanner() {
  console.log('=== DAILY ROUTINE PLANNER & AI GROWTH COACH: DB MIGRATION ===');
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
    // 1. daily_planner_entries
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`daily_planner_entries\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`entry_date\` DATE NOT NULL UNIQUE,
        \`calls_received\` INT NOT NULL DEFAULT 0,
        \`calls_notes\` TEXT DEFAULT NULL,
        \`messages_received\` INT NOT NULL DEFAULT 0,
        \`messages_notes\` TEXT DEFAULT NULL,
        \`meetings_count\` INT NOT NULL DEFAULT 0,
        \`coding_hours\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
        \`family_time_hours\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
        \`family_notes\` TEXT DEFAULT NULL,
        \`health_rest_notes\` TEXT DEFAULT NULL,
        \`energy_mood_score\` TINYINT NOT NULL DEFAULT 7,
        \`daily_summary_notes\` TEXT DEFAULT NULL,
        \`ai_review_summary\` TEXT DEFAULT NULL,
        \`ai_income_advice\` TEXT DEFAULT NULL,
        \`ai_work_advice\` TEXT DEFAULT NULL,
        \`ai_one_goal\` VARCHAR(500) DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ Table daily_planner_entries verified.');

    // 2. daily_planner_transactions
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`daily_planner_transactions\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`entry_id\` INT NOT NULL,
        \`type\` ENUM('INCOME', 'EXPENSE') NOT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) NOT NULL,
        \`amount\` DECIMAL(12,2) NOT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_planner_tx_entry\` (\`entry_id\`),
        INDEX \`idx_planner_tx_type\` (\`type\`),
        FOREIGN KEY (\`entry_id\`) REFERENCES \`daily_planner_entries\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ Table daily_planner_transactions verified.');

    // 3. daily_planner_tasks
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`daily_planner_tasks\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`task_date\` DATE NOT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`priority\` ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'Medium',
        \`target_time\` VARCHAR(20) DEFAULT NULL,
        \`status\` ENUM('PENDING', 'CLEARED', 'CARRIED_OVER') NOT NULL DEFAULT 'PENDING',
        \`cleared_at\` DATETIME DEFAULT NULL,
        \`finish_strategy_note\` TEXT DEFAULT NULL,
        \`ai_execution_tips\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_planner_task_date_status\` (\`task_date\`, \`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ Table daily_planner_tasks verified.');

    // 4. planner_settings
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`planner_settings\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`recipient_email\` VARCHAR(255) NOT NULL DEFAULT 'dev@xpertwebsolution.com',
        \`morning_email_time\` VARCHAR(10) NOT NULL DEFAULT '08:00',
        \`evening_email_time\` VARCHAR(10) NOT NULL DEFAULT '21:00',
        \`timezone\` VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
        \`enable_task_clear_emails\` TINYINT(1) NOT NULL DEFAULT 1,
        \`ai_provider\` VARCHAR(30) NOT NULL DEFAULT 'auto',
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ Table planner_settings verified.');

    // Seed default planner settings row id=1 if absent
    await conn.query(`
      INSERT INTO \`planner_settings\` (
        \`id\`, \`recipient_email\`, \`morning_email_time\`, \`evening_email_time\`, \`timezone\`, \`enable_task_clear_emails\`, \`ai_provider\`
      ) VALUES (1, 'dev@xpertwebsolution.com', '08:00', '21:00', 'Asia/Kolkata', 1, 'auto')
      ON DUPLICATE KEY UPDATE \`id\` = \`id\`;
    `);
    console.log('✓ Default planner_settings row verified.');

    // 5. planner_email_logs (with dedup_key for duplicate-send protection)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`planner_email_logs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`email_type\` ENUM('MORNING_PLAN', 'EVENING_REVIEW', 'TASK_CLEARED') NOT NULL,
        \`dedup_key\` VARCHAR(120) NOT NULL UNIQUE,
        \`reference_date\` DATE NOT NULL,
        \`reference_task_id\` INT DEFAULT NULL,
        \`recipient\` VARCHAR(255) NOT NULL,
        \`subject\` VARCHAR(255) NOT NULL,
        \`status\` ENUM('SENT', 'FAILED', 'SKIPPED') NOT NULL DEFAULT 'SENT',
        \`error_message\` TEXT DEFAULT NULL,
        \`sent_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_planner_email_type_date\` (\`email_type\`, \`reference_date\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ Table planner_email_logs verified.');

    console.log('=== DAILY PLANNER MIGRATION COMPLETED SUCCESSFULLY ===');
  } finally {
    conn.release();
    await pool.end();
  }
}

migrateDailyPlanner().catch((err) => {
  console.error('Daily Planner migration failed:', err);
  process.exit(1);
});
