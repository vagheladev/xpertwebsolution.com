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

async function migrateLedgerMasters() {
  console.log('=== LEDGER PAYMENT MODES & CATEGORIES MIGRATION ===');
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
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`ledger_payment_modes\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`mode_name\` VARCHAR(100) NOT NULL UNIQUE,
        \`account_type\` VARCHAR(50) DEFAULT 'Bank Account',
        \`bank_details\` VARCHAR(255) DEFAULT NULL,
        \`opening_balance\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_mode_name\` (\`mode_name\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✅ Ensured table: ledger_payment_modes');

    const [modeCntRows] = await conn.query(`SELECT COUNT(*) AS cnt FROM ledger_payment_modes`);
    if (Number(modeCntRows[0]?.cnt || 0) === 0) {
      const defaults = [
        ['Bank Transfer', 'Bank Account', 'NEFT / RTGS / IMPS Primary Bank'],
        ['UPI', 'UPI', 'Business UPI / QR Collection'],
        ['Credit Card', 'Card', 'Corporate Credit / Debit Card'],
        ['Cash', 'Cash', 'Petty Cash Counter'],
        ['Cheque', 'Bank Account', 'Cheque Clearing'],
      ];
      for (const [name, accType, details] of defaults) {
        await conn.query(
          `INSERT IGNORE INTO ledger_payment_modes (mode_name, account_type, bank_details, opening_balance) VALUES (?, ?, ?, 0.00)`,
          [name, accType, details]
        );
      }
    }

    const [modeRes] = await conn.query(`
      INSERT IGNORE INTO ledger_payment_modes (mode_name, account_type, opening_balance)
      SELECT DISTINCT TRIM(payment_mode), 'Bank Account', 0.00
      FROM expenses_income
      WHERE payment_mode IS NOT NULL AND TRIM(payment_mode) <> ''
    `);
    console.log(`✅ Synced payment modes from existing ledger (+${modeRes.affectedRows} new)`);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`ledger_categories\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`category_name\` VARCHAR(100) NOT NULL UNIQUE,
        \`default_type\` ENUM('income','expense','both') NOT NULL DEFAULT 'both',
        \`description\` VARCHAR(255) DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_category_name\` (\`category_name\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✅ Ensured table: ledger_categories');

    const [catCntRows] = await conn.query(`SELECT COUNT(*) AS cnt FROM ledger_categories`);
    if (Number(catCntRows[0]?.cnt || 0) === 0) {
      const defaultCats = [
        ['Client Payment', 'income'],
        ['Project Milestone', 'income'],
        ['AMC / Retainer', 'income'],
        ['Hosting / Domain', 'both'],
        ['Server Hosting', 'expense'],
        ['Salary', 'expense'],
        ['Office Rent', 'expense'],
        ['Software License', 'expense'],
        ['Marketing / Ads', 'expense'],
        ['Miscellaneous', 'both'],
      ];
      for (const [catName, defType] of defaultCats) {
        await conn.query(
          `INSERT IGNORE INTO ledger_categories (category_name, default_type) VALUES (?, ?)`,
          [catName, defType]
        );
      }
    }

    const [catRes] = await conn.query(`
      INSERT IGNORE INTO ledger_categories (category_name, default_type)
      SELECT DISTINCT TRIM(category), 'both'
      FROM expenses_income
      WHERE category IS NOT NULL AND TRIM(category) <> ''
    `);
    console.log(`✅ Synced categories from existing ledger (+${catRes.affectedRows} new)`);
  } finally {
    conn.release();
    await pool.end();
  }
}

migrateLedgerMasters().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
