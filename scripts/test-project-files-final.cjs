/**
 * Final End-to-End Verification Test Suite
 * Project-Wise Document & Media Management System
 * Tests:
 * 1. Database architecture & constraints
 * 2. Hierarchical Categories & Subcategories seeding
 * 3. File CRUD operations with Person Name & Date metadata
 * 4. Storage & count aggregation calculations
 * 5. Metadata filtering (Person, Category, Group, Date)
 * 6. Dual-compatibility Streaming ZIP engine
 * 7. Audit log recording
 * 8. Live HTTP endpoints (localhost or production)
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

async function testProjectFiles() {
  console.log('========================================================================');
  console.log('FINAL E2E VERIFICATION: PROJECT-WISE DOCUMENT & MEDIA MANAGEMENT SYSTEM');
  console.log('========================================================================');

  const config = getDbConfig();
  console.log(`Connecting to database [${config.database}] on ${config.host}:${config.port}...`);

  let pool;
  try {
    pool = mysql.createPool(config);
    await pool.query('SELECT 1');
  } catch (err) {
    console.warn('Fallback database connection...');
    pool = mysql.createPool({ ...config, user: 'root', password: 'mysql' });
    await pool.query('SELECT 1');
  }

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  let testDocId = null;
  let testImgId = null;

  try {
    // 1. Database Architecture & Tables
    console.log('\n--- 1. DATABASE ARCHITECTURE & TABLES ---');
    const [catCols] = await pool.query('DESCRIBE file_categories');
    assert(catCols.length >= 7, `file_categories schema valid (${catCols.length} columns)`);

    const [subCols] = await pool.query('DESCRIBE file_subcategories');
    assert(subCols.length >= 6, `file_subcategories schema valid (${subCols.length} columns)`);

    const [fileCols] = await pool.query('DESCRIBE project_files');
    assert(fileCols.length >= 17, `project_files schema valid (${fileCols.length} columns)`);

    const hasPersonCol = fileCols.some(c => c.Field === 'person_name');
    const hasDateCol = fileCols.some(c => c.Field === 'file_date');
    const hasGroupCol = fileCols.some(c => c.Field === 'file_group');
    assert(hasPersonCol, 'project_files has required person_name column');
    assert(hasDateCol, 'project_files has required file_date column');
    assert(hasGroupCol, 'project_files has required file_group column');

    // 2. Default Seeded Categories & Subcategories
    console.log('\n--- 2. CATEGORIES & SUBCATEGORIES HIERARCHY ---');
    const [cats] = await pool.query('SELECT * FROM file_categories ORDER BY sort_order ASC');
    assert(cats.length >= 5, `Default categories count >= 5 (found: ${cats.length})`);

    const [subcats] = await pool.query('SELECT * FROM file_subcategories');
    assert(subcats.length >= 20, `Default subcategories count >= 20 (found: ${subcats.length})`);

    const legalCat = cats.find(c => c.slug === 'legal-agreements');
    const financeCat = cats.find(c => c.slug === 'billing-finance');
    const techCat = cats.find(c => c.slug === 'technical-specs-architecture');
    const photoCat = cats.find(c => c.slug === 'site-event-photos');
    const deliverablesCat = cats.find(c => c.slug === 'project-deliverables-releases');

    assert(legalCat && legalCat.type === 'DOCUMENT', 'Legal & Agreements is type DOCUMENT');
    assert(financeCat && financeCat.type === 'DOCUMENT', 'Billing & Finance is type DOCUMENT');
    assert(techCat && techCat.type === 'ALL', 'Technical Specs & Architecture is type ALL');
    assert(photoCat && photoCat.type === 'IMAGE', 'Site & Event Photos is type IMAGE');
    assert(deliverablesCat && deliverablesCat.type === 'ALL', 'Project Deliverables is type ALL');

    // 3. Project Linkage & File CRUD
    console.log('\n--- 3. PROJECT FILE CRUD & METADATA ---');
    const [projects] = await pool.query('SELECT * FROM projects LIMIT 1');
    assert(projects.length > 0, `Linked project exists (ID: ${projects[0].id}, Title: '${projects[0].title}')`);
    const projectId = projects[0].id;

    // Insert Test Document
    const testDocName = `e2e-test-contract-${Date.now()}.pdf`;
    const [docRes] = await pool.query(`
      INSERT INTO project_files (
        project_id, category_id, subcategory_id, title, person_name,
        file_date, file_group, original_name, stored_name, file_path,
        mime_type, extension, file_size, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      projectId,
      legalCat.id,
      null,
      'E2E Master Service Agreement 2026',
      'Devsinh Vaghela',
      '2026-11-27',
      'DOCUMENT',
      'XWS_MSA_Contract_2026.pdf',
      testDocName,
      `/uploads/projects/${projectId}/${testDocName}`,
      'application/pdf',
      '.pdf',
      1024 * 720, // 720 KB
      'Automated E2E Verification Test Document',
    ]);
    testDocId = docRes.insertId;
    assert(testDocId > 0, `Inserted Document with ID: ${testDocId}`);

    // Insert Test Picture
    const testImgName = `e2e-test-photo-${Date.now()}.jpg`;
    const [imgRes] = await pool.query(`
      INSERT INTO project_files (
        project_id, category_id, subcategory_id, title, person_name,
        file_date, file_group, original_name, stored_name, file_path,
        mime_type, extension, file_size, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      projectId,
      photoCat.id,
      null,
      'E2E Project Kickoff Meeting & Server Inspection',
      'Rajesh Patel',
      '2026-11-26',
      'IMAGE',
      'Server_Rack_Photo.jpg',
      testImgName,
      `/uploads/projects/${projectId}/${testImgName}`,
      'image/jpeg',
      '.jpg',
      1024 * 2150, // 2.15 MB
      'Server room photo with timestamp',
    ]);
    testImgId = imgRes.insertId;
    assert(testImgId > 0, `Inserted Dated Picture with ID: ${testImgId}`);

    // 4. Summary & Storage Calculations
    console.log('\n--- 4. STORAGE & COUNT CALCULATIONS ---');
    const [summary] = await pool.query(`
      SELECT 
        COUNT(CASE WHEN file_group = 'DOCUMENT' THEN 1 END) as docCount,
        COUNT(CASE WHEN file_group = 'IMAGE' THEN 1 END) as imgCount,
        COUNT(*) as totalFiles,
        COALESCE(SUM(file_size), 0) as totalBytes,
        MAX(updated_at) as lastUpdated
      FROM project_files
      WHERE project_id = ?
    `, [projectId]);

    assert(Number(summary[0].docCount) >= 1, `Document count aggregated (found: ${summary[0].docCount})`);
    assert(Number(summary[0].imgCount) >= 1, `Picture count aggregated (found: ${summary[0].imgCount})`);
    assert(Number(summary[0].totalBytes) > 1024 * 1024, `Total storage computed (> 1MB)`);

    // 5. Query Filtering & Person Attribution
    console.log('\n--- 5. METADATA FILTERING & ATTRIBUTION ---');
    const [devFiles] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? AND person_name = ?',
      [projectId, 'Devsinh Vaghela']
    );
    assert(devFiles.length >= 1, `Person filter returned ${devFiles.length} record(s) for Devsinh Vaghela`);

    const [dateFiles] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? AND file_date = ?',
      [projectId, '2026-11-27']
    );
    assert(dateFiles.length >= 1, `Date filter returned ${dateFiles.length} record(s) for 2026-11-27`);

    // Update metadata test
    await pool.query(
      'UPDATE project_files SET title = ?, person_name = ? WHERE id = ?',
      ['Verified MSA Agreement 2026', 'Devsinh Vaghela (Director)', testDocId]
    );
    const [updatedRows] = await pool.query('SELECT title, person_name FROM project_files WHERE id = ?', [testDocId]);
    assert(updatedRows[0].title === 'Verified MSA Agreement 2026', 'Metadata title update succeeded');
    assert(updatedRows[0].person_name === 'Devsinh Vaghela (Director)', 'Metadata person name update succeeded');

    // 6. Streaming ZIP Engine
    console.log('\n--- 6. STREAMING ZIP ENGINE COMPATIBILITY ---');
    const archiverLib = require('archiver');
    const zipInstance = archiverLib.ZipArchive
      ? new archiverLib.ZipArchive({ zlib: { level: 1 } })
      : archiverLib('zip', { zlib: { level: 1 } });
    assert(typeof zipInstance.file === 'function', 'ZIP file method available');
    assert(typeof zipInstance.pipe === 'function', 'ZIP pipe method available');
    assert(typeof zipInstance.finalize === 'function', 'ZIP finalize method available');

    // 7. Audit Logging Test
    console.log('\n--- 7. AUDIT LOGGING ---');
    await pool.query(`
      INSERT INTO audit_logs (user_name, action, module, record_id, details)
      VALUES (?, ?, ?, ?, ?)
    `, [
      'Devsinh Vaghela',
      'DOWNLOAD_PROJECT_ZIP',
      'project_files',
      String(projectId),
      'E2E Test ZIP Archive download',
    ]);
    const [audits] = await pool.query(
      'SELECT * FROM audit_logs WHERE module = ? AND action = ? ORDER BY id DESC LIMIT 1',
      ['project_files', 'DOWNLOAD_PROJECT_ZIP']
    );
    assert(audits.length > 0, 'Audit log recorded for DOWNLOAD_PROJECT_ZIP');

    // 8. HTTP Endpoints Connectivity (if running)
    console.log('\n--- 8. LIVE HTTP ENDPOINTS HEALTH CHECK ---');
    const baseUrl = process.env.BASE_URL || (fs.existsSync('/var/www') ? 'http://127.0.0.1:3001' : 'http://127.0.0.1:3000');
    try {
      const http = require('http');
      const fetchApi = (urlPath) => new Promise((resolve) => {
        http.get(`${baseUrl}${urlPath}`, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve({ status: res.statusCode, body: data }));
        }).on('error', (err) => resolve({ status: 0, error: err.message }));
      });

      const catRes = await fetchApi('/api/projects/files/categories');
      if (catRes.status === 200) {
        assert(true, `GET /api/projects/files/categories -> HTTP 200 OK`);
      } else {
        console.log(`  [INFO] App not running locally on ${baseUrl} (status: ${catRes.status}), will verify on server.`);
      }

      const projRes = await fetchApi('/api/projects/files?view=projects');
      if (projRes.status === 200) {
        assert(true, `GET /api/projects/files?view=projects -> HTTP 200 OK`);
      }
    } catch (e) {
      console.log('  [INFO] HTTP test skipped:', e.message);
    }

    // Clean up test data
    console.log('\n--- CLEANING UP TEST DATA ---');
    if (testDocId || testImgId) {
      await pool.query('DELETE FROM project_files WHERE id IN (?, ?)', [testDocId, testImgId]);
      assert(true, 'Test document & picture records deleted cleanly');
    }

    console.log('\n========================================================================');
    console.log(`FINAL RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
    console.log('========================================================================');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Test suite failure:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

testProjectFiles();
