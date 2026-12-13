import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
};

async function migrate() {
  console.log('Connecting to MySQL xwsai_db...');
  const conn = await mysql.createConnection(DB_CONFIG);

  console.log('1. Creating system_settings table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS system_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      setting_key VARCHAR(100) NOT NULL UNIQUE,
      setting_value TEXT NULL,
      setting_group VARCHAR(50) NOT NULL DEFAULT 'general',
      description VARCHAR(255) NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  console.log('2. Seeding default system settings...');
  const defaultSettings = [
    ['admin_email', 'admin@xpertwebsolution.com', 'admin', 'Primary administrative notification email address'],
    ['admin_theme_color', '#2563eb', 'appearance', 'Top menu and accent brand theme color'],
    ['admin_security_key', 'XWS-SECURE-2026', 'security', '2FA Administrative bypass and emergency security key'],
    ['company_name', 'XPERT WEB SOLUTION', 'general', 'Company business entity name'],
    ['company_address', '505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA', 'general', 'Official registered office address'],
    ['company_phone', '+91 94294 65636', 'general', 'Official administrative telephone'],
    ['invoice_bank_account_no', '9192000100012502', 'invoicing', 'Bank account number for invoice remittance'],
    ['invoice_bank_account_name', 'VAGHELA DIPALI DHARMENDRASINH', 'invoicing', 'Bank account beneficiary name'],
    ['invoice_bank_ifsc', 'PUNB0919200', 'invoicing', 'Bank RTGS / NEFT IFSC Code'],
    ['invoice_bank_branch', 'TARSALI', 'invoicing', 'Bank branch location'],
    ['invoice_tax_note', 'Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.', 'invoicing', 'Statutory legal invoice tax disclaimer'],
    ['smtp_host', 'smtp.gmail.com', 'email', 'Outbound SMTP mail server host'],
    ['smtp_port', '587', 'email', 'SMTP port (587 TLS or 465 SSL)'],
    ['smtp_user', 'billing@xpertwebsolution.com', 'email', 'SMTP authentication username'],
    ['smtp_pass', '', 'email', 'SMTP authentication password or app token'],
  ];

  for (const [key, val, grp, desc] of defaultSettings) {
    await conn.query(`
      INSERT INTO system_settings (setting_key, setting_value, setting_group, description)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        setting_group = VALUES(setting_group),
        description = VALUES(description)
    `, [key, val, grp, desc]);
  }

  console.log('3. Creating notifications table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      type ENUM('info', 'success', 'warning', 'urgent') NOT NULL DEFAULT 'info',
      module VARCHAR(50) NOT NULL DEFAULT 'system',
      link VARCHAR(255) NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  console.log('4. Seeding sample notifications...');
  const [existingNotifs] = await conn.query('SELECT COUNT(*) as count FROM notifications');
  if (existingNotifs[0].count === 0) {
    await conn.query(`
      INSERT INTO notifications (title, message, type, module, link, is_read, created_at) VALUES
      ('New Candidate Resume Uploaded', 'Vikram Patel submitted resume (.pdf) for Senior Full Stack Developer opening.', 'info', 'career', '/admin', 0, NOW() - INTERVAL 10 MINUTE),
      ('Monthly Invoice Dispatched', 'Tax Invoice XWS/NOVEMBER/33 generated for Medichem Medibot Pharmacy (CC: admin).', 'success', 'invoices', '/admin', 0, NOW() - INTERVAL 1 HOUR),
      ('Domain Quotation Generated', 'Quotation Ref Q-XWS-8291 generated for clientdomain.com (Standard Cloud Hosting).', 'info', 'domains', '/admin', 0, NOW() - INTERVAL 3 HOUR),
      ('System Health & Backups Active', 'MySQL xwsai_db backup completed. SSL Certificate renewals healthy across all nodes.', 'success', 'system', '/admin', 0, NOW() - INTERVAL 5 HOUR)
    `);
  }

  console.log('Settings and Notifications migration finished successfully!');
  await conn.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
