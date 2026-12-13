#!/bin/bash
mysql -u pma_admin -p'MyNewStrongPass123!' xwsai_db << 'EOF'
UPDATE system_settings SET setting_value = 'eukidomyppzsprro' WHERE setting_key = 'gmail_smtp_pass';
SELECT setting_key, setting_value FROM system_settings WHERE setting_key LIKE '%gmail%';
EOF
