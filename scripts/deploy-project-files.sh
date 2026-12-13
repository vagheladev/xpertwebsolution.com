#!/usr/bin/env bash
set -e

cd /var/www/xpertwebsolution.com
echo "=========================================================================="
echo "DEPLOYING: PROJECT-WISE DOCUMENT & MEDIA MANAGEMENT SYSTEM"
echo "=========================================================================="

echo "1. Extracting Project Files deployment bundle..."
tar -xzvf /tmp/deploy-project-files.tar.gz

echo "2. Installing required dependencies (archiver)..."
npm install --no-audit --no-fund

echo "3. Running database schema verification & seeding..."
node scripts/migrate-project-files-schema.cjs

echo "4. Running Next.js Production Build..."
npm run build

echo "5. Reloading PM2 Process 0 (xws) exclusively..."
pm2 reload 0 --update-env

echo "6. Verifying PM2 Process Status (Process 3 untouched)..."
pm2 status

echo "7. Running Final End-to-End Integration Verification Suite..."
sleep 2
node scripts/test-project-files-final.cjs

echo "=========================================================================="
echo "PROJECT FILES & MEDIA MANAGEMENT DEPLOYED & VERIFIED SUCCESSFULLY!"
echo "=========================================================================="
