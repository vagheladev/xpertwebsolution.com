#!/usr/bin/env bash
echo "=== Current Crontab for ubuntu ==="
crontab -l || echo "No crontab for ubuntu"
echo "=== System Crontabs ==="
ls -la /etc/cron.* /etc/crontab 2>/dev/null || true
echo "=== PM2 List ==="
pm2 list
