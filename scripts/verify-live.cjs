async function run() {
  const mysql = require('mysql2/promise');
  const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'pma_admin',
    password: 'MyNewStrongPass123!',
    database: 'xwsai_db',
  });

  const [adminUser] = await pool.query("SELECT id, email, password, role FROM users WHERE role='admin' LIMIT 1");
  console.log("Admin user in DB:", adminUser[0]?.email, "password:", adminUser[0]?.password);

  console.log("--- Testing Admin Login & 2FA OTP with valid password ---");
  const loginRes = await fetch("http://127.0.0.1:3001/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "admin-login",
      email: adminUser[0]?.email,
      password: adminUser[0]?.password,
      adminSecurityKey: "XWS-SECURE-2026"
    })
  });
  const loginData = await loginRes.json();
  console.log("Admin login response:", loginData);

  if (loginData.devOtp) {
    console.error("FAIL: devOtp leaked in response!");
  } else {
    console.log("PASS: 2FA OTP is confidential and was NOT returned to the client!");
  }

  // Check system notifications and audit logs
  const [audits] = await pool.query("SELECT id, action, details FROM audit_logs ORDER BY id DESC LIMIT 2");
  console.log("Recent audit trail:", audits);

  await pool.end();
}

run().catch(console.error);
