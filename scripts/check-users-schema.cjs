async function checkUsersSchema() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [cols] = await pool.query("DESCRIBE users");
  console.log("users columns:", cols.map(c => ({ Field: c.Field, Type: c.Type, Null: c.Null })));

  const [allUsers] = await pool.query("SELECT id, email, first_name, last_name, role FROM users");
  console.log("all users in DB:", allUsers);

  await pool.end();
}

checkUsersSchema().catch(console.error);
