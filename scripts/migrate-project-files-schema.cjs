/**
 * Phase 3 - Project Files & Media Management Migration Script
 * Creates:
 *  - file_categories
 *  - file_subcategories
 *  - project_files
 * Seeds default categories & subcategories.
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function getDbConfig() {
  const envPath = fs.existsSync('/var/www/xpertwebsolution.com/.env')
    ? '/var/www/xpertwebsolution.com/.env'
    : path.resolve(__dirname, '../.env');

  let env = {};
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    raw.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const idx = trimmed.indexOf('=');
        const key = trimmed.substring(0, idx).trim();
        const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
        env[key] = val;
      }
    });
  }

  return {
    host: process.env.DB_HOST || env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || env.DB_PORT) || 3306,
    user: process.env.DB_USER || env.DB_USER || (fs.existsSync('/var/www') ? 'pma_admin' : 'root'),
    password: process.env.DB_PASSWORD || env.DB_PASSWORD || (fs.existsSync('/var/www') ? 'MyNewStrongPass123!' : 'mysql'),
    database: process.env.DB_NAME || env.DB_NAME || 'xwsai_db',
  };
}

const DEFAULT_CATEGORIES = [
  {
    name: 'Legal & Agreements',
    slug: 'legal-agreements',
    type: 'DOCUMENT',
    description: 'Contracts, NDAs, Service Level Agreements, and compliance files',
    sort_order: 1,
    subcategories: [
      { name: 'NDA & Confidentiality', slug: 'nda-confidentiality', sort_order: 1 },
      { name: 'Master Service Agreements (MSA)', slug: 'msa', sort_order: 2 },
      { name: 'Statements of Work (SOW)', slug: 'sow', sort_order: 3 },
      { name: 'Compliance & KYC', slug: 'compliance-kyc', sort_order: 4 },
    ],
  },
  {
    name: 'Billing & Finance',
    slug: 'billing-finance',
    type: 'DOCUMENT',
    description: 'Proforma & Tax Invoices, payment receipts, POs, and bank transfer receipts',
    sort_order: 2,
    subcategories: [
      { name: 'Client Invoices', slug: 'invoices', sort_order: 1 },
      { name: 'Payment Receipts', slug: 'payment-receipts', sort_order: 2 },
      { name: 'Purchase Orders', slug: 'purchase-orders', sort_order: 3 },
      { name: 'Bank NEFT Slips', slug: 'bank-neft-slips', sort_order: 4 },
    ],
  },
  {
    name: 'Technical Specs & Architecture',
    slug: 'technical-specs-architecture',
    type: 'ALL',
    description: 'System SRS, UI/UX mockups, software architectures, and database ERDs',
    sort_order: 3,
    subcategories: [
      { name: 'UI/UX Mockups & Wireframes', slug: 'ui-ux-mockups', sort_order: 1 },
      { name: 'System Architecture Diagrams', slug: 'architecture-diagrams', sort_order: 2 },
      { name: 'Software Requirements (SRS)', slug: 'srs-docs', sort_order: 3 },
      { name: 'Database ERDs', slug: 'database-erds', sort_order: 4 },
    ],
  },
  {
    name: 'Site & Event Photos',
    slug: 'site-event-photos',
    type: 'IMAGE',
    description: 'Dated client visit photos, project milestones, team discussions, and site captures',
    sort_order: 4,
    subcategories: [
      { name: 'Client On-Site Visits', slug: 'client-visits', sort_order: 1 },
      { name: 'Office Team Events', slug: 'office-events', sort_order: 2 },
      { name: 'Project Kickoff & Demos', slug: 'kickoff-demos', sort_order: 3 },
      { name: 'Milestone Celebrations', slug: 'milestone-celebrations', sort_order: 4 },
    ],
  },
  {
    name: 'Project Deliverables & Releases',
    slug: 'project-deliverables-releases',
    type: 'ALL',
    description: 'Final asset bundles, code export archives, handovers, and documentation',
    sort_order: 5,
    subcategories: [
      { name: 'Final Deliverables', slug: 'final-deliverables', sort_order: 1 },
      { name: 'Handover Sign-offs', slug: 'handover-sign-offs', sort_order: 2 },
      { name: 'Source Code Archives', slug: 'source-archives', sort_order: 3 },
      { name: 'User Manuals', slug: 'user-manuals', sort_order: 4 },
    ],
  },
];

async function migrate() {
  const config = getDbConfig();
  console.log(`Connecting to MySQL database [${config.database}] on ${config.host}:${config.port}...`);
  
  let pool;
  try {
    pool = mysql.createPool(config);
    await pool.query('SELECT 1');
  } catch (err) {
    console.warn(`Connection failed with user ${config.user}, trying fallback credentials...`);
    pool = mysql.createPool({ ...config, user: 'root', password: 'mysql' });
    await pool.query('SELECT 1');
  }

  try {
    console.log('1. Creating `file_categories` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS file_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        slug VARCHAR(150) NOT NULL UNIQUE,
        type ENUM('ALL', 'DOCUMENT', 'IMAGE') NOT NULL DEFAULT 'ALL',
        description TEXT NULL,
        sort_order INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_cat_type (type),
        INDEX idx_cat_sort (sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('2. Creating `file_subcategories` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS file_subcategories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        category_id INT NOT NULL,
        name VARCHAR(150) NOT NULL,
        slug VARCHAR(150) NOT NULL,
        sort_order INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_subcat_cat (category_id),
        UNIQUE KEY uniq_cat_subcat (category_id, slug),
        FOREIGN KEY (category_id) REFERENCES file_categories(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('3. Creating `project_files` table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS project_files (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_id INT NOT NULL,
        category_id INT NOT NULL,
        subcategory_id INT NULL,
        title VARCHAR(255) NOT NULL,
        person_name VARCHAR(150) NOT NULL,
        file_date DATE NOT NULL,
        file_group ENUM('DOCUMENT', 'IMAGE') NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        stored_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        extension VARCHAR(20) NOT NULL,
        file_size BIGINT NOT NULL,
        notes TEXT NULL,
        uploaded_by_id INT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_pf_project (project_id),
        INDEX idx_pf_cat (category_id),
        INDEX idx_pf_subcat (subcategory_id),
        INDEX idx_pf_person (person_name),
        INDEX idx_pf_date (file_date),
        INDEX idx_pf_group (file_group),
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES file_categories(id) ON DELETE RESTRICT,
        FOREIGN KEY (subcategory_id) REFERENCES file_subcategories(id) ON DELETE SET NULL,
        FOREIGN KEY (uploaded_by_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('4. Seeding default categories and subcategories...');
    for (const cat of DEFAULT_CATEGORIES) {
      await pool.query(`
        INSERT INTO file_categories (name, slug, type, description, sort_order)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          type = VALUES(type),
          description = VALUES(description),
          sort_order = VALUES(sort_order);
      `, [cat.name, cat.slug, cat.type, cat.description, cat.sort_order]);

      const [rows] = await pool.query('SELECT id FROM file_categories WHERE slug = ?', [cat.slug]);
      const catId = rows[0].id;

      for (const sub of cat.subcategories) {
        await pool.query(`
          INSERT INTO file_subcategories (category_id, name, slug, sort_order)
          VALUES (?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            sort_order = VALUES(sort_order);
        `, [catId, sub.name, sub.slug, sub.sort_order]);
      }
    }

    console.log('5. Ensuring upload directory structure...');
    const uploadBase = fs.existsSync('/var/www/xpertwebsolution.com')
      ? '/var/www/xpertwebsolution.com/public/uploads/projects'
      : path.resolve(__dirname, '../public/uploads/projects');
    if (!fs.existsSync(uploadBase)) {
      fs.mkdirSync(uploadBase, { recursive: true });
      console.log(`Created directory: ${uploadBase}`);
    }

    console.log('\nMigration and seeding successfully completed!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
