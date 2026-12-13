#!/bin/bash
set -e

echo "=== 1. Checking PM2 Process Status ==="
pm2 status

echo "=== 2. Applying Database Settings & Admin Mobile Update ==="
mysql -u pma_admin -p'MyNewStrongPass123!' xwsai_db << 'EOF'
-- Ensure bcc_email exists
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES ('bcc_email', 'vagheladevr@gmail.com', 'BCC email to receive copies of all outbound emails')
ON DUPLICATE KEY UPDATE setting_value = 'vagheladevr@gmail.com';

-- Ensure inquiry_recipient_email is set
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES ('inquiry_recipient_email', 'vagheladevr@gmail.com', 'Recipient for client inquiries and notifications')
ON DUPLICATE KEY UPDATE setting_value = 'vagheladevr@gmail.com';

-- Update admin mobile & company phone to +91 84888 99089
INSERT INTO system_settings (setting_key, setting_value, description)
VALUES ('admin_mobile', '+91 84888 99089', 'Primary administrator mobile')
ON DUPLICATE KEY UPDATE setting_value = '+91 84888 99089';

INSERT INTO system_settings (setting_key, setting_value, description)
VALUES ('company_phone', '+91 84888 99089', 'Public company hotline number')
ON DUPLICATE KEY UPDATE setting_value = '+91 84888 99089';

-- Update primary admin user in users table
UPDATE users SET mobile = '+91 84888 99089' WHERE id = 1 OR role = 'admin';

-- Verify settings
SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('bcc_email', 'admin_mobile', 'company_phone', 'inquiry_recipient_email');
SELECT id, first_name, last_name, email, mobile, role FROM users LIMIT 3;
EOF

echo "=== DB Settings Applied Successfully ==="
