async function fixUsers() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  // Restore Rahul Sharma on id = 2
  await pool.query("UPDATE users SET first_name = 'Rahul', last_name = 'Sharma' WHERE id = 2");

  // Add Karan Patel as active employee user
  const [existingKaran] = await pool.query("SELECT id FROM users WHERE email = 'karan.patel@example.com'");
  if (existingKaran.length === 0) {
    const staffPerms = JSON.stringify({
      can_view: true,
      can_create: true,
      can_update: true,
      can_delete: false,
      modules: ['projects', 'tasks', 'daily_updates', 'wishes'],
    });
    await pool.query(
      `INSERT INTO users (first_name, last_name, email, mobile, password, role, is_verified, permissions, status)
       VALUES ('Karan', 'Patel', 'karan.patel@example.com', '+919876543299', 'xws123', 'employee', 1, ?, 'active')`,
      [staffPerms]
    );
  }

  const [all] = await pool.query("SELECT id, first_name, last_name, email, mobile, role, status FROM users");
  console.log("Updated users in DB:", all);

  await pool.end();
}

fixUsers().catch(console.error);
