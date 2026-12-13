import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'xwsai_db',
  multipleStatements: true,
};

async function setup() {
  console.log('Connecting to MySQL...');
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('Connected to xwsai_db.');

  // 1. Check & Alter users table
  console.log('Configuring users table...');
  const [userCols] = await conn.query('SHOW COLUMNS FROM users');
  const existingCols = userCols.map((c) => c.Field);

  if (!existingCols.includes('role')) {
    await conn.query("ALTER TABLE users ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'user'");
  }
  if (!existingCols.includes('birthdate')) {
    await conn.query('ALTER TABLE users ADD COLUMN birthdate DATE NULL');
  }
  if (!existingCols.includes('anniversary_date')) {
    await conn.query('ALTER TABLE users ADD COLUMN anniversary_date DATE NULL');
  }
  if (!existingCols.includes('photo_url')) {
    await conn.query('ALTER TABLE users ADD COLUMN photo_url VARCHAR(255) NULL');
  }
  if (!existingCols.includes('permissions')) {
    await conn.query('ALTER TABLE users ADD COLUMN permissions JSON NULL');
  }
  if (!existingCols.includes('status')) {
    await conn.query("ALTER TABLE users ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active'");
  }
  if (!existingCols.includes('updated_at')) {
    await conn.query('ALTER TABLE users ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  }

  // 2. Create tables
  const schemaSQL = `
    CREATE TABLE IF NOT EXISTS vacancies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      department VARCHAR(100) NOT NULL,
      location VARCHAR(100) NOT NULL DEFAULT 'Remote / India',
      type VARCHAR(50) NOT NULL DEFAULT 'Full-time',
      experience VARCHAR(50) NOT NULL DEFAULT '2-4 Years',
      salary_range VARCHAR(100) NULL,
      summary TEXT NULL,
      description LONGTEXT NULL,
      requirements LONGTEXT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'active',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS job_applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      vacancy_id INT NULL,
      vacancy_title VARCHAR(255) NULL,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      experience_years VARCHAR(50) NULL,
      portfolio_link VARCHAR(255) NULL,
      resume_path VARCHAR(255) NULL,
      cover_note TEXT NULL,
      status ENUM('applied', 'reviewing', 'interviewed', 'selected', 'rejected') NOT NULL DEFAULT 'applied',
      selected_as_team_member TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(vacancy_id),
      INDEX(status)
    );

    CREATE TABLE IF NOT EXISTS team_members (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      name VARCHAR(150) NOT NULL,
      role VARCHAR(100) NOT NULL,
      designation VARCHAR(150) NOT NULL,
      email VARCHAR(255) NULL,
      phone VARCHAR(50) NULL,
      photo_url VARCHAR(255) NULL,
      bio TEXT NULL,
      skills JSON NULL,
      joined_at DATE NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      category VARCHAR(100) NOT NULL,
      client_name VARCHAR(150) NULL,
      client_email VARCHAR(255) NULL,
      start_date DATE NULL,
      end_date DATE NULL,
      budget DECIMAL(12, 2) DEFAULT 0.00,
      status ENUM('planning', 'in_progress', 'review', 'completed', 'on_hold') NOT NULL DEFAULT 'in_progress',
      completion_percentage INT NOT NULL DEFAULT 0,
      description TEXT NULL,
      tech_stack JSON NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS project_assignments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      user_id INT NOT NULL,
      role_in_project VARCHAR(100) DEFAULT 'Developer',
      assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(project_id),
      INDEX(user_id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NULL,
      assigned_to INT NULL,
      assigned_name VARCHAR(150) NULL,
      priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
      status ENUM('todo', 'in_progress', 'review', 'completed') NOT NULL DEFAULT 'todo',
      due_date DATE NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX(project_id),
      INDEX(assigned_to)
    );

    CREATE TABLE IF NOT EXISTS daily_project_updates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      project_title VARCHAR(255) NULL,
      employee_id INT NOT NULL,
      employee_name VARCHAR(150) NOT NULL,
      update_date DATE NOT NULL,
      work_done TEXT NOT NULL,
      hours_spent DECIMAL(4, 2) NOT NULL DEFAULT 8.00,
      blockers TEXT NULL,
      next_plan TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(project_id),
      INDEX(employee_id),
      INDEX(update_date)
    );

    CREATE TABLE IF NOT EXISTS wishes_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      recipient_id INT NULL,
      recipient_name VARCHAR(150) NOT NULL,
      recipient_email VARCHAR(255) NOT NULL,
      event_type ENUM('birthday', 'anniversary', 'festival', 'custom') NOT NULL,
      event_date DATE NOT NULL,
      send_timing ENUM('same_day_7am', 'one_day_before_7am') NOT NULL DEFAULT 'same_day_7am',
      custom_message TEXT NULL,
      banner_image VARCHAR(255) NULL,
      is_sent TINYINT(1) NOT NULL DEFAULT 0,
      sent_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS promotional_emails (
      id INT AUTO_INCREMENT PRIMARY KEY,
      subject VARCHAR(255) NOT NULL,
      target_audience ENUM('all', 'employees_only', 'users_only') NOT NULL DEFAULT 'all',
      event_date DATE NULL,
      content_html LONGTEXT NOT NULL,
      banner_image VARCHAR(255) NULL,
      status ENUM('draft', 'scheduled', 'sent') NOT NULL DEFAULT 'draft',
      sent_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS expenses_income (
      id INT AUTO_INCREMENT PRIMARY KEY,
      transaction_date DATE NOT NULL,
      type ENUM('income', 'expense') NOT NULL,
      category VARCHAR(100) NOT NULL,
      amount DECIMAL(12, 2) NOT NULL,
      payment_mode VARCHAR(50) NOT NULL DEFAULT 'Bank Transfer',
      reference_no VARCHAR(100) NULL,
      party_name VARCHAR(150) NULL,
      description TEXT NULL,
      receipt_file VARCHAR(255) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(transaction_date),
      INDEX(type)
    );

    CREATE TABLE IF NOT EXISTS important_notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      note_content TEXT NOT NULL,
      due_date DATE NOT NULL,
      reminder_frequency ENUM('none', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly') NOT NULL DEFAULT 'daily',
      notify_email VARCHAR(255) NOT NULL,
      is_resolved TINYINT(1) NOT NULL DEFAULT 0,
      last_notified_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(due_date)
    );

    CREATE TABLE IF NOT EXISTS domains_quotations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      domain_name VARCHAR(255) NOT NULL,
      client_name VARCHAR(150) NOT NULL,
      client_email VARCHAR(255) NOT NULL,
      client_phone VARCHAR(50) NULL,
      register_date DATE NOT NULL,
      duration_years INT NOT NULL DEFAULT 1,
      expiry_date DATE NOT NULL,
      registrar VARCHAR(100) DEFAULT 'GoDaddy / Namecheap',
      quotation_number VARCHAR(100) NULL,
      quotation_amount DECIMAL(12, 2) DEFAULT 0.00,
      quotation_details JSON NULL,
      status ENUM('active', 'expiring_soon', 'expired', 'quoted') NOT NULL DEFAULT 'active',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(expiry_date)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      user_name VARCHAR(150) NULL,
      action VARCHAR(50) NOT NULL,
      module VARCHAR(100) NOT NULL,
      record_id VARCHAR(50) NULL,
      details TEXT NULL,
      ip_address VARCHAR(50) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX(module),
      INDEX(created_at)
    );

    CREATE TABLE IF NOT EXISTS seo_smo_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      page_key VARCHAR(100) NOT NULL UNIQUE,
      meta_title VARCHAR(255) NULL,
      meta_description TEXT NULL,
      meta_keywords TEXT NULL,
      og_image VARCHAR(255) NULL,
      twitter_card VARCHAR(50) DEFAULT 'summary_large_image',
      google_analytics_id VARCHAR(100) NULL,
      facebook_pixel_id VARCHAR(100) NULL,
      social_links JSON NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;

  console.log('Creating database tables...');
  await conn.query(schemaSQL);

  // 3. Seed default admin if none exists
  const [adminCheck] = await conn.query("SELECT id FROM users WHERE email = 'admin@xpertwebsolution.com'");
  if (adminCheck.length === 0) {
    console.log('Seeding default Admin and Employee accounts...');
    // In production we hash, for simplicity password 'dev' or 'admin123'
    await conn.query(`
      INSERT INTO users (first_name, last_name, email, mobile, password, role, is_verified, birthdate, anniversary_date, permissions)
      VALUES 
      ('Admin', 'User', 'admin@xpertwebsolution.com', '+918488899089', 'dev', 'admin', 1, '1990-05-15', '2018-11-20', '{"can_view": true, "can_create": true, "can_update": true, "can_delete": true, "modules": ["*"]}'),
      ('Rahul', 'Sharma', 'rahul.s@xpertwebsolution.com', '+919876543210', 'rahul123', 'employee', 1, '1995-07-22', '2022-02-14', '{"can_view": true, "can_create": true, "can_update": true, "can_delete": false, "modules": ["projects", "tasks", "daily_updates"]}'),
      ('Priya', 'Patel', 'priya.p@xpertwebsolution.com', '+919876543211', 'priya123', 'employee', 1, '1996-12-04', NULL, '{"can_view": true, "can_create": true, "can_update": true, "can_delete": false, "modules": ["projects", "tasks", "daily_updates"]}');
    `);
  }

  // 4. Seed default vacancies if empty
  const [vacCheck] = await conn.query('SELECT COUNT(*) as cnt FROM vacancies');
  if (vacCheck[0].cnt === 0) {
    console.log('Seeding vacancies...');
    await conn.query(`
      INSERT INTO vacancies (title, department, location, type, experience, salary_range, summary, requirements, status)
      VALUES
      ('Senior Full Stack Developer', 'Engineering', 'Remote / India', 'Full-time', '3-5 Years', '₹8,00,000 - ₹14,00,000 P.A.', 'Build enterprise web platforms and AI-driven APIs using Next.js, Node.js, and cloud-native architecture.', 'Strong proficiency in TypeScript, React, Next.js, PostgreSQL/MySQL, Docker, and REST/GraphQL APIs.', 'active'),
      ('UI/UX Product Designer', 'Design', 'Remote / Global', 'Full-time', '2-4 Years', '₹6,00,000 - ₹10,00,000 P.A.', 'Design high-conversion interfaces, SaaS design systems, and mobile interfaces.', 'Portfolio in Figma, responsive prototyping, user journey mapping, design tokens.', 'active'),
      ('Quality Assurance & Automation Engineer', 'Quality Assurance', 'Hybrid / India', 'Full-time', '2-4 Years', '₹5,00,000 - ₹9,00,000 P.A.', 'Lead test automation, API testing, performance validation and release readiness for digital products.', 'Cypress, Playwright, Jest, API postman automation, CI/CD integration.', 'active'),
      ('AI & Machine Learning Engineer', 'AI Research', 'Remote / India', 'Full-time', '3+ Years', '₹10,00,000 - ₹18,00,000 P.A.', 'Develop and fine-tune LLM pipelines, autonomous agent frameworks, and enterprise vector search.', 'Python, LangChain, OpenAI / Claude APIs, Vector DBs, PyTorch/TensorFlow.', 'active');
    `);
  }

  // 5. Seed default team members if empty
  const [teamCheck] = await conn.query('SELECT COUNT(*) as cnt FROM team_members');
  if (teamCheck[0].cnt === 0) {
    console.log('Seeding team members...');
    await conn.query(`
      INSERT INTO team_members (name, role, designation, email, phone, photo_url, bio, is_active)
      VALUES
      ('Vaghela Dev', 'Executive Leadership', 'CEO & Chief Solutions Architect', 'dev@xpertwebsolution.com', '+918488899089', '/images/dev/dev-profile.jpg', 'Over 12 years of enterprise software delivery and architecture expertise.', 1),
      ('Rahul Sharma', 'Engineering Lead', 'Lead Full Stack Engineer', 'rahul.s@xpertwebsolution.com', '+919876543210', '/img/team/prog-jr-1.jpg', 'Architects high-concurrency cloud and Next.js applications.', 1),
      ('Priya Patel', 'Design Lead', 'Principal UI/UX & Brand Designer', 'priya.p@xpertwebsolution.com', '+919876543211', '/img/team/leader-1.jpg', 'Specializes in intuitive SaaS dashboards, design systems and mobile UX.', 1);
    `);
  }

  // 6. Seed sample projects if empty
  const [projCheck] = await conn.query('SELECT COUNT(*) as cnt FROM projects');
  if (projCheck[0].cnt === 0) {
    console.log('Seeding projects...');
    await conn.query(`
      INSERT INTO projects (title, slug, category, client_name, client_email, start_date, end_date, budget, status, completion_percentage, description)
      VALUES
      ('Nexus AI Automation Engine', 'nexus-ai-engine', 'AI & Automation', 'Global Logistics Corp', 'client1@globallogistics.com', '2026-08-01', '2026-12-15', 350000.00, 'in_progress', 75, 'Autonomous AI dispatch optimization system reducing operational turnaround by 42%.'),
      ('OmniPay Enterprise FinTech Portal', 'omnipay-portal', 'FinTech', 'Apex Capital Partners', 'finance@apexcap.com', '2026-09-10', '2027-01-30', 500000.00, 'in_progress', 60, 'Multi-currency settlement portal with 2FA, biometric authentication and instant reconciliation.'),
      ('TruePharma ERP & Supply Suite', 'truepharma-erp', 'Healthcare', 'TruePharma Labs', 'operations@truepharma.com', '2026-07-01', '2026-11-20', 420000.00, 'review', 95, 'Batch inventory tracking, barcode auditing, GST-compliant e-invoicing and automated supplier dispatch.');
    `);
  }

  // 7. Seed sample expenses/income if empty
  const [expCheck] = await conn.query('SELECT COUNT(*) as cnt FROM expenses_income');
  if (expCheck[0].cnt === 0) {
    console.log('Seeding expenses and income...');
    await conn.query(`
      INSERT INTO expenses_income (transaction_date, type, category, amount, payment_mode, reference_no, party_name, description)
      VALUES
      ('2026-11-01', 'income', 'Client Payment', 125000.00, 'Bank Transfer', 'NEFT-889123', 'Apex Capital Partners', 'Milestone 2 payment for FinTech Portal'),
      ('2026-11-02', 'expense', 'Server Hosting', 14500.00, 'Credit Card', 'TXN-AWS-9912', 'Amazon Web Services', 'Cloud VPS & EC2 production instances'),
      ('2026-11-03', 'income', 'Client Payment', 95000.00, 'UPI', 'UPI-992014', 'TruePharma Labs', 'Final phase sign-off milestone payment'),
      ('2026-11-04', 'expense', 'Office Rent', 35000.00, 'Bank Transfer', 'RTGS-110294', 'Global Tech Park', 'Monthly office lease & utilities maintenance');
    `);
  }

  // 8. Seed sample domain record if empty
  const [domCheck] = await conn.query('SELECT COUNT(*) as cnt FROM domains_quotations');
  if (domCheck[0].cnt === 0) {
    console.log('Seeding domain & quotation data...');
    await conn.query(`
      INSERT INTO domains_quotations (domain_name, client_name, client_email, client_phone, register_date, duration_years, expiry_date, registrar, quotation_number, quotation_amount, status)
      VALUES
      ('xpertwebsolution.com', 'Vaghela Dev', 'dev@xpertwebsolution.com', '+918488899089', '2024-01-15', 3, '2027-01-15', 'GoDaddy', 'Q-2026-001', 4500.00, 'active'),
      ('truepharmalabs.com', 'TruePharma Healthcare', 'info@truepharmalabs.com', '+919988776655', '2025-11-20', 1, '2026-11-20', 'Namecheap', 'Q-2026-089', 3200.00, 'expiring_soon'),
      ('apexcaptech.io', 'Apex Capital Partners', 'it@apexcaptech.io', '+13067131506', '2026-03-01', 2, '2028-03-01', 'Cloudflare', 'Q-2026-104', 6800.00, 'active');
    `);
  }

  // 9. Seed SEO / SMO settings if empty
  const [seoCheck] = await conn.query('SELECT COUNT(*) as cnt FROM seo_smo_settings');
  if (seoCheck[0].cnt === 0) {
    console.log('Seeding SEO/SMO settings...');
    await conn.query(`
      INSERT INTO seo_smo_settings (page_key, meta_title, meta_description, meta_keywords, og_image, google_analytics_id, social_links)
      VALUES
      ('home', 'XPERT WEB SOLUTION — Engineering Intelligent Digital Solutions', 'Global offshore software engineering, AI integrations, custom web platforms and cloud hosting.', 'software development, web development, nextjs, react, ai agents, devops, india offshore', '/images/hero-share.png', 'G-WG6H1ZLGF7', '{"facebook": "https://www.facebook.com/xpertws/", "twitter": "https://twitter.com/xpert_web", "linkedin": "https://www.linkedin.com/in/xpert-web-solution-inc-52373184/", "instagram": "https://www.instagram.com/xpertwebsolution/", "youtube": "https://www.youtube.com/channel/UCp2gtyV2a5kO1-Q03a-G-3w"}');
    `);
  }

  console.log('✅ Database setup and seeding completed successfully!');
  await conn.end();
}

setup().catch((err) => {
  console.error('Database setup failed:', err);
  process.exit(1);
});
