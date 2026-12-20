import { executeDb, queryDb } from "@/lib/db";

let ensured = false;

export async function ensureDomainRenewalTables(): Promise<void> {
  if (ensured) return;

  const extraCols: Array<{ name: string; ddl: string }> = [
    { name: "renewal_price", ddl: "DECIMAL(12,2) NOT NULL DEFAULT 3500.00" },
    { name: "tax_percent", ddl: "DECIMAL(5,2) NOT NULL DEFAULT 18.00" },
    { name: "reminder_7d", ddl: "TINYINT(1) NOT NULL DEFAULT 1" },
    { name: "reminder_2d", ddl: "TINYINT(1) NOT NULL DEFAULT 1" },
    { name: "reminder_1d", ddl: "TINYINT(1) NOT NULL DEFAULT 1" },
    { name: "reminder_0d", ddl: "TINYINT(1) NOT NULL DEFAULT 1" },
    { name: "email_reminders_enabled", ddl: "TINYINT(1) NOT NULL DEFAULT 1" },
    { name: "expired_renewal_policy", ddl: "ENUM('from_expiry','from_today') NOT NULL DEFAULT 'from_expiry'" },
  ];

  for (const col of extraCols) {
    try {
      const existing: any[] = await queryDb(`SHOW COLUMNS FROM domains_quotations LIKE ?`, [col.name]);
      if (existing.length === 0) {
        await executeDb(`ALTER TABLE domains_quotations ADD COLUMN ${col.name} ${col.ddl}`);
      }
    } catch {}
  }

  // Ensure status ENUM supports 'inactive' in addition to existing values
  try {
    await executeDb(
      `ALTER TABLE domains_quotations MODIFY COLUMN status ENUM('active','inactive','expiring_soon','expired','quoted') NOT NULL DEFAULT 'active'`
    );
  } catch {}

  await executeDb(`
    CREATE TABLE IF NOT EXISTS domain_renewals (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      domain_id INT NOT NULL,
      domain_name VARCHAR(255) NOT NULL,
      client_name VARCHAR(255) NOT NULL,
      client_email VARCHAR(255) NOT NULL,
      previous_expiry_date DATE NOT NULL,
      new_expiry_date DATE NOT NULL,
      duration_years TINYINT NOT NULL DEFAULT 1,
      renewal_scope ENUM('domain','hosting','both') NOT NULL DEFAULT 'domain',
      hosting_plan_name VARCHAR(200) NULL,
      base_amount DECIMAL(12,2) NOT NULL,
      tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      total_amount DECIMAL(12,2) NOT NULL,
      invoice_number VARCHAR(64) NOT NULL UNIQUE,
      receipt_number VARCHAR(64) NULL UNIQUE,
      payment_status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
      renewal_status ENUM('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
      confirmation_email_sent TINYINT(1) NOT NULL DEFAULT 0,
      confirmation_email_error TEXT NULL,
      created_by VARCHAR(120) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME NULL,
      INDEX idx_dr_domain (domain_id),
      INDEX idx_dr_status (payment_status, renewal_status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS domain_payments (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      renewal_id BIGINT NOT NULL UNIQUE,
      domain_id INT NOT NULL,
      client_name VARCHAR(255) NOT NULL,
      domain_name VARCHAR(255) NOT NULL,
      duration_years TINYINT NOT NULL,
      payment_amount DECIMAL(12,2) NOT NULL,
      payment_date DATE NOT NULL,
      payment_type ENUM('Cash','PhonePe','Google Pay (GPay)','Bank Transfer','Other') NOT NULL,
      transaction_number VARCHAR(150) NULL,
      payment_notes TEXT NULL,
      verification_status ENUM('verified','pending','rejected') NOT NULL DEFAULT 'verified',
      receipt_number VARCHAR(64) NOT NULL UNIQUE,
      recorded_by VARCHAR(120) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_dp_domain (domain_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS domain_reminder_emails (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      domain_id INT NOT NULL,
      domain_name VARCHAR(255) NOT NULL,
      client_email VARCHAR(255) NOT NULL,
      reminder_type ENUM('7_days','2_days','1_day','on_expiry','manual','payment_confirmation') NOT NULL,
      reminder_date DATE NOT NULL,
      auto_flag TINYINT(1) NULL DEFAULT 1,
      status ENUM('sent','failed') NOT NULL,
      subject VARCHAR(255) NOT NULL,
      error_message TEXT NULL,
      retry_count INT NOT NULL DEFAULT 0,
      sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_auto_domain_rem (domain_id, reminder_type, reminder_date, auto_flag),
      INDEX idx_dre_domain (domain_id, sent_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const drExtraCols: Array<{ name: string; ddl: string }> = [
    { name: "renewal_scope", ddl: "ENUM('domain','hosting','both') NOT NULL DEFAULT 'domain'" },
    { name: "hosting_plan_name", ddl: "VARCHAR(200) NULL" },
  ];
  for (const col of drExtraCols) {
    try {
      const ex: any[] = await queryDb(`SHOW COLUMNS FROM domain_renewals LIKE ?`, [col.name]);
      if (ex.length === 0) {
        await executeDb(`ALTER TABLE domain_renewals ADD COLUMN ${col.name} ${col.ddl}`);
      }
    } catch {}
  }

  ensured = true;
}
