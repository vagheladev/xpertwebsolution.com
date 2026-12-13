#!/usr/bin/env bash
set -e

echo "=== Deploying Phase 3 Module 2 Stage 2 Database Architecture ==="
cd /var/www/xpertwebsolution.com

echo "Extracting files..."
tar -xzvf /tmp/deploy-phase3-step2.tar.gz

echo "Executing migration script..."
node scripts/migrate-phase3-marketing.cjs

echo "=== Stage 2 Migration Completed Successfully ==="
