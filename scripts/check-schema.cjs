async function checkSchema() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [cols] = await pool.query("DESCRIBE team_members");
  console.log("team_members columns:", cols.map(c => c.Field));

  await pool.end();
}

checkSchema().catch(console.error);
