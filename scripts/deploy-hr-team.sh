#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/xpertwebsolution.com"
TAR_FILE="/tmp/deploy-hr-team.tar.gz"

echo "=== [1/5] Preparing $APP_DIR ==="
cd "$APP_DIR"
mkdir -p public/uploads/resumes

echo "=== [2/5] Extracting $TAR_FILE strictly into $APP_DIR ==="
tar -xzvf "$TAR_FILE" -C "$APP_DIR"
rm -f "$TAR_FILE"

echo "=== [3/5] Running production build ==="
npm run build

echo "=== [4/5] Reloading ONLY PM2 ID 0 (xws) ==="
pm2 reload 0 --update-env

echo "=== [5/5] Verifying live HTTP routes and PM2 health ==="
sleep 3
pm2 status
for p in "/" "/career" "/our-team" "/admin" "/api/career" "/api/team" "/api/hr/salary-slips"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3000$p" || true)
  echo "GET http://127.0.0.1:3000$p -> HTTP $code"
done
