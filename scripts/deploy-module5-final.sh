#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================================="
echo "DEPLOYING PHASE 3 - MODULE 5 (FINAL): REVENUE, SUBSCRIPTIONS & INVOICING"
echo "=========================================================================="

echo "1. Extracting Phase 3 Module 5 Final tarball..."
tar -xzvf /tmp/deploy-phase3-module5-final.tar.gz

echo "2. Running Next.js Production Build..."
npm run build

echo "3. Reloading PM2 Process 0 (xws) exclusively..."
pm2 reload 0 --update-env

echo "4. Verifying PM2 Process Status (strictly leaving Process 3 untouched)..."
pm2 status

echo "5. Running Final End-to-End Integration Test Suite..."
sleep 2
node scripts/test-phase3-module5-final.cjs

echo "=========================================================================="
echo "PHASE 3 - MODULE 5 DEPLOYMENT & VERIFICATION COMPLETED SUCCESSFULLY!"
echo "=========================================================================="
