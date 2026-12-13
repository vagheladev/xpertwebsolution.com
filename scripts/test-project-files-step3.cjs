/**
 * Stage 3 Verification Suite: Project Files & Media Database / API logic
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function runStage3Tests() {
  console.log('========================================================================');
  console.log('STAGE 3 VERIFICATION: PROJECT FILES, CATEGORIES & STREAMING LOGIC');
  console.log('========================================================================');

  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    password: 'mysql',
    database: 'xwsai_db',
  });

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Verify default seeded categories and subcategories
    console.log('\n1. Testing Categories & Subcategories Hierarchy...');
    const [cats] = await pool.query('SELECT * FROM file_categories ORDER BY sort_order');
    assert(cats.length >= 5, `Categories count >= 5 (found: ${cats.length})`);

    const [subcats] = await pool.query('SELECT * FROM file_subcategories');
    assert(subcats.length >= 20, `Subcategories count >= 20 (found: ${subcats.length})`);

    const legalCat = cats.find(c => c.slug === 'legal-agreements');
    assert(legalCat && legalCat.type === 'DOCUMENT', 'Legal & Agreements is type DOCUMENT');

    const photosCat = cats.find(c => c.slug === 'site-event-photos');
    assert(photosCat && photosCat.type === 'IMAGE', 'Site & Event Photos is type IMAGE');

    // 2. Fetch a valid project
    console.log('\n2. Testing Existing Projects Availability...');
    const [projects] = await pool.query('SELECT * FROM projects LIMIT 1');
    assert(projects.length > 0, `Project found in DB (ID: ${projects[0]?.id}, Title: '${projects[0]?.title}')`);
    const testProjectId = projects[0].id;

    // 3. Test File Insertion (Document and Photo)
    console.log('\n3. Testing Document & Picture Record Insertion...');
    const testDocName = `test-nda-${Date.now()}.pdf`;
    const [docResult] = await pool.query(`
      INSERT INTO project_files (
        project_id, category_id, subcategory_id, title, person_name,
        file_date, file_group, original_name, stored_name, file_path,
        mime_type, extension, file_size, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      testProjectId,
      legalCat.id,
      subcats[0].id,
      'Client NDA Agreement 2026',
      'Devsinh Vaghela',
      '2026-11-27',
      'DOCUMENT',
      'Client_NDA_Final.pdf',
      testDocName,
      `/uploads/projects/${testProjectId}/${testDocName}`,
      'application/pdf',
      '.pdf',
      1024 * 450, // 450 KB
      'Signed agreement by both parties',
    ]);
    const docId = docResult.insertId;
    assert(docId > 0, `Created Document record with ID: ${docId}`);

    const testImgName = `test-visit-${Date.now()}.jpg`;
    const [imgResult] = await pool.query(`
      INSERT INTO project_files (
        project_id, category_id, subcategory_id, title, person_name,
        file_date, file_group, original_name, stored_name, file_path,
        mime_type, extension, file_size, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      testProjectId,
      photosCat.id,
      null,
      'On-site Server Room Inspection',
      'Rajesh Patel',
      '2026-11-25',
      'IMAGE',
      'Server_Room_Rack.jpg',
      testImgName,
      `/uploads/projects/${testProjectId}/${testImgName}`,
      'image/jpeg',
      '.jpg',
      1024 * 1850, // 1.85 MB
      'Main switchboard and server rack photos',
    ]);
    const imgId = imgResult.insertId;
    assert(imgId > 0, `Created Picture record with ID: ${imgId}`);

    // 4. Test Summary Statistics & Aggregations
    console.log('\n4. Testing Storage & Count Statistics...');
    const [stats] = await pool.query(`
      SELECT 
        COUNT(CASE WHEN file_group = 'DOCUMENT' THEN 1 END) as docCount,
        COUNT(CASE WHEN file_group = 'IMAGE' THEN 1 END) as imgCount,
        COUNT(*) as totalCount,
        SUM(file_size) as totalBytes
      FROM project_files
      WHERE project_id = ?
    `, [testProjectId]);
    assert(Number(stats[0].docCount) >= 1, `Document count >= 1 (found: ${stats[0].docCount})`);
    assert(Number(stats[0].imgCount) >= 1, `Picture count >= 1 (found: ${stats[0].imgCount})`);
    assert(Number(stats[0].totalBytes) > 1024 * 1000, `Storage bytes aggregated (> 1MB)`);

    // 5. Test Filter Queries (Person, Category, Group)
    console.log('\n5. Testing Metadata Filtering...');
    const [devsinhFiles] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? AND person_name LIKE ?',
      [testProjectId, '%Devsinh%']
    );
    assert(devsinhFiles.length >= 1, `Person filter found ${devsinhFiles.length} file(s) for Devsinh`);

    const [imageFiles] = await pool.query(
      'SELECT * FROM project_files WHERE project_id = ? AND file_group = ?',
      [testProjectId, 'IMAGE']
    );
    assert(imageFiles.length >= 1, `File group filter found ${imageFiles.length} image(s)`);

    // 6. Test Metadata Update
    console.log('\n6. Testing Metadata Update...');
    await pool.query(
      'UPDATE project_files SET title = ?, person_name = ? WHERE id = ?',
      ['Updated NDA Agreement 2026', 'Devsinh Vaghela (Architect)', docId]
    );
    const [updatedRow] = await pool.query('SELECT title, person_name FROM project_files WHERE id = ?', [docId]);
    assert(updatedRow[0].title === 'Updated NDA Agreement 2026', 'File title updated successfully');
    assert(updatedRow[0].person_name === 'Devsinh Vaghela (Architect)', 'Person name updated successfully');

    // 7. Test Archiver Module
    console.log('\n7. Testing Archiver ZIP Module...');
    const archiverLib = require('archiver');
    const zip = archiverLib.ZipArchive
      ? new archiverLib.ZipArchive({ zlib: { level: 1 } })
      : archiverLib('zip', { zlib: { level: 1 } });
    assert(typeof zip.file === 'function' && typeof zip.pipe === 'function', 'Archiver stream instance initialized');

    // 8. Cleanup Test Files
    console.log('\n8. Cleaning Up Test File Records...');
    await pool.query('DELETE FROM project_files WHERE id IN (?, ?)', [docId, imgId]);
    const [rem] = await pool.query('SELECT COUNT(*) as cnt FROM project_files WHERE id IN (?, ?)', [docId, imgId]);
    assert(Number(rem[0].cnt) === 0, 'Test file records cleaned up');

    console.log('\n========================================================================');
    console.log(`STAGE 3 TEST RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
    console.log('========================================================================');
  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    await pool.end();
  }
}

runStage3Tests();
