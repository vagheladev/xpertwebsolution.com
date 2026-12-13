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

  console.log('1. Checking and updating projects table columns...');
  const [cols] = await conn.query('DESCRIBE projects');
  const existingCols = new Set(cols.map(c => c.Field));

  if (!existingCols.has('budget_type')) {
    console.log('Adding budget_type column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN budget_type VARCHAR(50) NOT NULL DEFAULT 'full_payment' 
      AFTER budget
    `);
  }

  if (!existingCols.has('monthly_billing_day')) {
    console.log('Adding monthly_billing_day column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN monthly_billing_day INT NOT NULL DEFAULT 1 
      AFTER budget_type
    `);
  }

  if (!existingCols.has('monthly_amount')) {
    console.log('Adding monthly_amount column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN monthly_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 
      AFTER monthly_billing_day
    `);
  }

  if (!existingCols.has('milestones_data')) {
    console.log('Adding milestones_data column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN milestones_data JSON NULL 
      AFTER monthly_amount
    `);
  }

  if (!existingCols.has('client_company')) {
    console.log('Adding client_company column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN client_company VARCHAR(255) NULL 
      AFTER client_name
    `);
  }

  if (!existingCols.has('client_phone')) {
    console.log('Adding client_phone column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN client_phone VARCHAR(50) NULL 
      AFTER client_email
    `);
  }

  if (!existingCols.has('last_invoice_date')) {
    console.log('Adding last_invoice_date column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN last_invoice_date DATE NULL 
      AFTER milestones_data
    `);
  }

  if (!existingCols.has('next_invoice_date')) {
    console.log('Adding next_invoice_date column...');
    await conn.query(`
      ALTER TABLE projects 
      ADD COLUMN next_invoice_date DATE NULL 
      AFTER last_invoice_date
    `);
  }

  console.log('2. Creating project_invoices table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS project_invoices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      invoice_number VARCHAR(100) NOT NULL UNIQUE,
      invoice_date DATE NOT NULL,
      billing_month VARCHAR(50) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      client_name VARCHAR(150) NOT NULL,
      client_company VARCHAR(255) NULL,
      client_email VARCHAR(255) NOT NULL,
      cc_admin_email VARCHAR(255) NOT NULL DEFAULT 'admin@xpertwebsolution.com',
      amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      comments TEXT NULL,
      status ENUM('draft', 'sent', 'paid', 'overdue') NOT NULL DEFAULT 'sent',
      receiver_name VARCHAR(255) NOT NULL DEFAULT 'XPERT WEB SOLUTION',
      receiver_address TEXT NOT NULL,
      bank_account_no VARCHAR(100) NOT NULL DEFAULT '9192000100012502',
      bank_account_name VARCHAR(150) NOT NULL DEFAULT 'VAGHELA DIPALI DHARMENDRASINH',
      bank_ifsc VARCHAR(50) NOT NULL DEFAULT 'PUNB0919200',
      bank_branch VARCHAR(100) NOT NULL DEFAULT 'TARSALI',
      notes TEXT NOT NULL,
      pdf_path VARCHAR(255) NULL,
      email_sent_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_project_id (project_id),
      INDEX idx_billing_month (billing_month),
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  console.log('3. Updating existing sample projects with budget models...');
  // Project 3: TruePharma / Medichem Northolme Ltd Medibot Pharmacy -> monthly support (₹10,000/mo) matching user's invoice!
  await conn.query(`
    UPDATE projects 
    SET budget_type = 'monthly',
        monthly_billing_day = 30,
        monthly_amount = 10000.00,
        client_company = 'NORTHOLME LTD MEDIBOT PHARMACY',
        description = 'Software support & maintenance for Medichem Medibot Pharmacy Portal'
    WHERE id = 3
  `);

  // Project 1: 3 Milestone model
  const m3 = JSON.stringify([
    { title: 'Milestone 1: Dispatch Engine & Core AI Models', amount: 140000, percentage: 40, status: 'completed' },
    { title: 'Milestone 2: Multi-Hub Route Optimizations & Analytics', amount: 105000, percentage: 30, status: 'in_progress' },
    { title: 'Milestone 3: Production QA, Security & Client Handover', amount: 105000, percentage: 30, status: 'pending' },
  ]);
  await conn.query(`
    UPDATE projects 
    SET budget_type = '3_milestone',
        milestones_data = ?
    WHERE id = 1
  `, [m3]);

  // Project 2: 2 Milestone model
  const m2 = JSON.stringify([
    { title: 'Milestone 1: Architecture, 2FA & Multi-Currency Engine (50%)', amount: 250000, percentage: 50, status: 'completed' },
    { title: 'Milestone 2: Final Settlement API, Biometrics & Launch (50%)', amount: 250000, percentage: 50, status: 'in_progress' },
  ]);
  await conn.query(`
    UPDATE projects 
    SET budget_type = '2_milestone',
        milestones_data = ?
    WHERE id = 2
  `, [m2]);

  // Insert seed invoice matching user's PDF
  console.log('4. Seeding initial invoice matching user PDF...');
  const [existingInv] = await conn.query("SELECT id FROM project_invoices WHERE invoice_number = 'XWS/APRIL/14'");
  if (existingInv.length === 0) {
    await conn.query(`
      INSERT INTO project_invoices (
        project_id,
        invoice_number,
        invoice_date,
        billing_month,
        title,
        description,
        client_name,
        client_company,
        client_email,
        cc_admin_email,
        amount,
        comments,
        status,
        receiver_name,
        receiver_address,
        bank_account_no,
        bank_account_name,
        bank_ifsc,
        bank_branch,
        notes,
        email_sent_at
      ) VALUES (
        3,
        'XWS/APRIL/14',
        '2026-04-30',
        'APRIL 2026',
        'INVOICE FOR IT SOFTWARE SUPPORT FOR APRIL 2026',
        'SOFTWARE SUPPORT FOR APRIL 2026 MEDICHEM - NORTHOLME LTD MEDIBOT PHARMACY',
        'TruePharma Operations',
        'NORTHOLME LTD MEDIBOT PHARMACY',
        'operations@truepharma.com',
        'admin@xpertwebsolution.com',
        10000.00,
        'Monthly IT Software Support & Maintenance Retainer',
        'sent',
        'XPERT WEB SOLUTION',
        '505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA',
        '9192000100012502',
        'VAGHELA DIPALI DHARMENDRASINH',
        'PUNB0919200',
        'TARSALI',
        'Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.',
        NOW()
      )
    `);
    console.log('Seeded invoice XWS/APRIL/14!');
  }

  console.log('Projects and Invoicing migration finished successfully!');
  await conn.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
