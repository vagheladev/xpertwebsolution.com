#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================================="
echo "DEPLOYING XPERTWEBSOLUTION.COM ONLY (PHASE 4 SEO INTEL + DAILY PLANNER)"
echo "STRICT ISOLATION: ONLY PM2 ID 0 (xws) WILL BE RELOADED."
echo "=========================================================================="

echo "1. Recording pre-deploy PM2 status..."
pm2 list

echo "2. Extracting deployment tarball to /var/www/xpertwebsolution.com..."
tar -xzvf /tmp/deploy-xws-all.tar.gz -C /var/www/xpertwebsolution.com

echo "3. Running Phase 4 SEO Intel & Daily Planner MySQL Migrations..."
node scripts/migrate-phase4-seo-intel.cjs
node scripts/migrate-daily-planner.cjs

echo "4. Running Next.js Production Build..."
npm run build

echo "5. Reloading PM2 Process 0 (xws) ONLY (hubxcharge=5 & successgraphics=4 untouched)..."
pm2 reload 0 --update-env
pm2 list

echo "6. Updating crontab safely (preserving all existing jobs)..."
PLANNER_CRON="*/5 * * * * PORT=3001 node /var/www/xpertwebsolution.com/scripts/daily_planner_scheduler.cjs >> /var/log/daily_planner_scheduler.log 2>&1"
PHASE4_CRON="0 * * * * PORT=3001 node /var/www/xpertwebsolution.com/scripts/phase4_seo_intel_scheduler.cjs >> /var/log/seo_intel_scheduler.log 2>&1"
(crontab -l 2>/dev/null | grep -v "daily_planner_scheduler.cjs" | grep -v "phase4_seo_intel_scheduler.cjs"; echo "$PLANNER_CRON"; echo "$PHASE4_CRON") | crontab -
crontab -l

echo "7. Running Live Self-Verification Test Suite..."
sleep 3
node scripts/test-daily-planner-live.cjs

echo "=========================================================================="
echo "DEPLOYMENT & SELF-VERIFICATION COMPLETED SUCCESSFULLY!"
echo "=========================================================================="
