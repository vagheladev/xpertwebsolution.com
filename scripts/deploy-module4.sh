#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================="
echo "DEPLOYING PHASE 3 - MODULE 4: LEAD GENERATION & CRM SYSTEM"
echo "=========================================================="

echo "1. Extracting Phase 3 Module 4 tarball..."
tar -xzvf /tmp/deploy-phase3-module4.tar.gz

echo "2. Running Database Migration..."
node scripts/migrate-crm-schema.cjs

echo "3. Running Next.js Production Build..."
npm run build

echo "4. Reloading PM2 Process 0 (xws) exclusively..."
pm2 reload 0 --update-env

echo "5. Verifying PM2 Process Status (strictly leaving Process 3 untouched)..."
pm2 status

echo "6. Running Final End-to-End Integration Test Suite..."
sleep 3
node scripts/test-phase3-module4-final.cjs

echo "=========================================================="
echo "PHASE 3 - MODULE 4 DEPLOYMENT & VERIFICATION COMPLETED!"
echo "=========================================================="
