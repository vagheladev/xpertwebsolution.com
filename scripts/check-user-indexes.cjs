async function checkUserIndexes() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [createTable] = await pool.query("SHOW CREATE TABLE users");
  console.log("users table definition:", createTable[0]['Create Table']);

  const [app6] = await pool.query("SELECT * FROM job_applications WHERE id = 6");
  console.log("app 6 email and phone:", app6[0].email, app6[0].phone);

  const [user2] = await pool.query("SELECT * FROM users WHERE id = 2");
  console.log("user 2:", user2[0]);

  await pool.end();
}

checkUserIndexes().catch(console.error);
