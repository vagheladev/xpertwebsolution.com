async function onboard() {
  const res = await fetch("http://127.0.0.1:3001/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "select_candidate_and_add_to_team",
      actorId: 1,
      actorName: "Admin User",
      applicantId: 6,
      designation: "Lead AI Engineer"
    })
  });
  const data = await res.json();
  console.log("Onboard response:", data);

  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [users] = await pool.query("SELECT id, first_name, last_name, email, role, status FROM users WHERE email='karan.patel@example.com'");
  console.log("Karan in users table:", users);

  const [team] = await pool.query("SELECT id, name, role, is_active FROM team_members WHERE name LIKE '%Karan%'");
  console.log("Karan in team_members table:", team);

  await pool.end();
}

onboard().catch(console.error);
