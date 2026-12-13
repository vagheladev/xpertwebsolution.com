const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'mysql',
    database: 'xwsai_db',
  });

  await conn.execute("UPDATE users SET mobile = '+91 84888 99089' WHERE role = 'admin' OR id = 1");
  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('admin_mobile', '+91 84888 99089') ON DUPLICATE KEY UPDATE setting_value = '+91 84888 99089'"
  );
  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('company_phone', '+91 84888 99089') ON DUPLICATE KEY UPDATE setting_value = '+91 84888 99089'"
  );

  const [rows] = await conn.query("SELECT id, email, mobile, role FROM users WHERE role = 'admin' OR id = 1");
  console.log("Updated admin rows:", rows);

  await conn.end();
}

main().catch(console.error);
