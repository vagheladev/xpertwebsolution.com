#!/usr/bin/env bash
set -e
cd /var/www/xpertwebsolution.com
echo "=== Extracting Phase 3 Module 3 Stage 3 tarball ==="
tar -xzvf /tmp/deploy-phase3-module3-step3.tar.gz
echo "=== Running Next.js build ==="
npm run build
echo "=== Reloading PM2 process xws (ID 0) ==="
pm2 reload 0 --update-env
echo "=== PM2 Status ==="
pm2 status
