#!/usr/bin/env bash
set -e
cd /var/www/xpertwebsolution.com
echo "=== Extracting Step 9 tarball ==="
tar -xzvf /tmp/deploy-phase3-step9.tar.gz
chmod +x scripts/daily_marketing_scheduler.cjs || true
echo "=== Running Next.js build ==="
npm run build
echo "=== Reloading PM2 process xws (ID 0) ==="
pm2 reload 0 --update-env
echo "=== PM2 Status ==="
pm2 status
