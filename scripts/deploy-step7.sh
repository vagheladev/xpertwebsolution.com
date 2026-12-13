#!/usr/bin/env bash
set -e

echo "=== Deploying Phase 3 Module 2 Stage 7 (Content Approval Workflow) ==="
cd /var/www/xpertwebsolution.com

echo "Extracting deploy-phase3-step7.tar.gz..."
tar -xzvf /tmp/deploy-phase3-step7.tar.gz

echo "Running Next.js build..."
npm run build

echo "Reloading PM2 process 0 (xws)..."
pm2 reload 0 --update-env

echo "Current PM2 status:"
pm2 status

echo "=== Stage 7 Deployment Completed Successfully ==="
