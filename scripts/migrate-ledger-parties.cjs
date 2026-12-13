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

async function migrateLedgerParties() {
  console.log('=== LEDGER PARTIES & MULTI-PROJECT MIGRATION ===');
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
    // 1. Create ledger_parties directory table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`ledger_parties\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`party_name\` VARCHAR(150) NOT NULL UNIQUE,
        \`linked_project_ids\` TEXT DEFAULT NULL,
        \`default_category\` VARCHAR(100) DEFAULT 'Client Payment',
        \`default_payment_mode\` VARCHAR(50) DEFAULT 'Bank Transfer',
        \`contact_info\` VARCHAR(255) DEFAULT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_party_name\` (\`party_name\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✅ Ensured table: ledger_parties');

    // 2. Safely add project_id and project_name columns on expenses_income
    const [cols] = await conn.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'expenses_income'`
    );
    const existingCols = new Set(cols.map((c) => c.COLUMN_NAME));

    if (!existingCols.has('project_id')) {
      await conn.query(`ALTER TABLE \`expenses_income\` ADD COLUMN \`project_id\` INT NULL AFTER \`party_name\``);
      await conn.query(`ALTER TABLE \`expenses_income\` ADD INDEX \`idx_exp_project\` (\`project_id\`)`);
      console.log('✅ Added column: expenses_income.project_id');
    } else {
      console.log('ℹ️  Column expenses_income.project_id already exists');
    }

    if (!existingCols.has('project_name')) {
      await conn.query(`ALTER TABLE \`expenses_income\` ADD COLUMN \`project_name\` VARCHAR(255) NULL AFTER \`project_id\``);
      console.log('✅ Added column: expenses_income.project_name');
    } else {
      console.log('ℹ️  Column expenses_income.project_name already exists');
    }

    // 3. Backfill distinct party names already present in expenses_income
    const [existingParties] = await conn.query(`
      SELECT DISTINCT TRIM(party_name) AS p_name
      FROM expenses_income
      WHERE party_name IS NOT NULL AND TRIM(party_name) <> ''
    `);

    let seeded = 0;
    for (const row of existingParties) {
      const pName = row.p_name;
      const [res] = await conn.query(
        `INSERT IGNORE INTO ledger_parties (party_name, linked_project_ids, default_category, default_payment_mode)
         VALUES (?, '[]', 'Client Payment', 'Bank Transfer')`,
        [pName]
      );
      if (res.affectedRows > 0) seeded++;
    }

    console.log(`✅ Backfilled ${seeded} distinct party names from existing transactions (found ${existingParties.length} total distinct).`);
  } finally {
    conn.release();
    await pool.end();
  }
}

migrateLedgerParties().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
