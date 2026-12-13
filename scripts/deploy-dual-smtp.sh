#!/bin/bash
set -e

APP_DIR="/var/www/xpertwebsolution.com"

echo "=== 1. Checking PM2 Process List ==="
pm2 status

echo "=== 2. Applying Dual-Engine SMTP Settings in MySQL ==="
mysql -u pma_admin -p'MyNewStrongPass123!' xwsai_db << 'EOF'
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES 
  ('smtp_provider', 'server', 'Active primary outbound SMTP engine (server or gmail)'),
  ('server_smtp_host', 'mail.xpertwebsolution.com', 'Server mail relay host'),
  ('server_smtp_port', '465', 'Server mail relay port'),
  ('server_smtp_user', 'noreply@xpertwebsolution.com', 'Server mail relay username'),
  ('server_smtp_pass', 'XpertWebSolution1@', 'Server mail relay password'),
  ('server_smtp_from_email', 'noreply@xpertwebsolution.com', 'Server default from email'),
  ('gmail_smtp_host', 'smtp.gmail.com', 'Gmail SMTP relay host'),
  ('gmail_smtp_port', '465', 'Gmail SMTP relay port'),
  ('gmail_smtp_user', 'supioffical1109@gmail.com', 'Gmail SMTP account user'),
  ('gmail_smtp_pass', 'XpertWebSolution1@', 'Gmail SMTP password or app key'),
  ('gmail_smtp_from_email', 'supioffical1109@gmail.com', 'Gmail default from email'),
  ('smtp_host', 'mail.xpertwebsolution.com', 'Active SMTP host'),
  ('smtp_port', '465', 'Active SMTP port'),
  ('smtp_user', 'noreply@xpertwebsolution.com', 'Active SMTP user'),
  ('smtp_pass', 'XpertWebSolution1@', 'Active SMTP pass'),
  ('smtp_from_email', 'noreply@xpertwebsolution.com', 'Active SMTP from email'),
  ('bcc_email', 'vagheladevr@gmail.com', 'BCC email to receive copies of all outbound emails'),
  ('inquiry_recipient_email', 'vagheladevr@gmail.com', 'Recipient for client inquiries and notifications')
ON DUPLICATE KEY UPDATE 
  setting_value = VALUES(setting_value);

SELECT setting_key, setting_value FROM system_settings WHERE setting_key LIKE '%smtp%' OR setting_key IN ('bcc_email', 'inquiry_recipient_email');
EOF

echo "=== 3. Extracting Updated Files into $APP_DIR ==="
tar -xzf /tmp/deploy-xws-smtp.tar.gz -C "$APP_DIR"

cd "$APP_DIR"

echo "=== 4. Building Next.js Application ==="
npm run build

echo "=== 5. Restarting PM2 process 'xws' ONLY ==="
pm2 restart xws

echo "=== 6. Status of PM2 ==="
pm2 status

echo "=== 7. Probing localhost:3001 ==="
sleep 2
curl -I http://127.0.0.1:3001/ | head -n 5 || true

echo "=== Dual-Engine SMTP Deployment Completed Successfully ==="
