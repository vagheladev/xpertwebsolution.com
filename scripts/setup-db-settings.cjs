const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'mysql',
    database: 'xwsai_db',
  });

  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('bcc_email', 'vagheladevr@gmail.com') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
  );
  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('inquiry_recipient_email', 'vagheladevr@gmail.com') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
  );
  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('admin_mobile', '+91 84888 99089') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
  );
  await conn.execute(
    "INSERT INTO system_settings (setting_key, setting_value) VALUES ('company_phone', '+91 84888 99089') ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
  );

  console.log("Database system_settings initialized successfully!");
  await conn.end();
}

main().catch(console.error);
