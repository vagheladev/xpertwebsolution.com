#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================="
echo "DEPLOYING PHASE 3 - MODULE 5 (STAGE 2): PACKAGES & CRM SUBSCRIPTIONS"
echo "=========================================================="

echo "1. Extracting Phase 3 Module 5 Stage 2 tarball..."
tar -xzvf /tmp/deploy-phase3-module5-step2.tar.gz

echo "2. Running Next.js Production Build..."
npm run build

echo "3. Reloading PM2 Process 0 (xws) exclusively..."
pm2 reload 0 --update-env

echo "4. Verifying PM2 Process Status (strictly leaving Process 3 untouched)..."
pm2 status

echo "5. Running Stage 2 Verification Test Suite..."
sleep 2
node scripts/test-phase3-module5-step2.cjs

echo "=========================================================="
echo "PHASE 3 - MODULE 5 STAGE 2 DEPLOYMENT & VERIFICATION COMPLETED!"
echo "=========================================================="
