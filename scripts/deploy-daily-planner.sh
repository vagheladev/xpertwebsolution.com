#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================================="
echo "DEPLOYING XPERT WEB SOLUTION: DAILY PLANNER + PHASE 4 UPDATES (PM2 ID 0)"
echo "=========================================================================="

echo "1. Extracting deployment tarball..."
tar -xzvf /tmp/deploy-daily-planner.tar.gz

echo "2. Running Daily Planner MySQL Migration..."
node scripts/migrate-daily-planner.cjs

echo "3. Running Next.js Production Build..."
npm run build

echo "4. Reloading PM2 Process 0 (xws) ONLY — leaving all other processes untouched..."
pm2 reload 0 --update-env
pm2 status

echo "5. Ensuring 5-minute Asia/Kolkata Planner Cron is registered..."
CRON_CMD="*/5 * * * * PORT=3001 node /var/www/xpertwebsolution.com/scripts/daily_planner_scheduler.cjs >> /var/log/daily_planner_scheduler.log 2>&1"
(crontab -l 2>/dev/null | grep -v "daily_planner_scheduler.cjs"; echo "$CRON_CMD") | crontab -

echo "6. Running Live Self-Verification Test Suite..."
sleep 2
node scripts/test-daily-planner-live.cjs

echo "=========================================================================="
echo "DAILY PLANNER DEPLOYMENT & LIVE VERIFICATION COMPLETED!"
echo "=========================================================================="
