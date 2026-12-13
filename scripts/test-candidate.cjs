async function testCandidate() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  // Find an unselected applicant or check applicant status
  const [apps] = await pool.query("SELECT id, full_name, email, vacancy_title, status FROM job_applications ORDER BY id DESC LIMIT 1");
  console.log("Latest applicant:", apps[0]);

  await pool.end();
}

testCandidate().catch(console.error);
