#!/usr/bin/env bash
set -e

echo "=== Deploying Clean Navbar & TopHeader to Production ==="
cd /var/www/xpertwebsolution.com

echo "Extracting deploy-clean-nav.tar.gz..."
tar -xzvf /tmp/deploy-clean-nav.tar.gz

echo "Running Next.js build..."
npm run build

echo "Reloading PM2 process 0 (xws)..."
pm2 reload 0 --update-env

echo "Current PM2 status:"
pm2 status

echo "=== Deployment Completed Successfully ==="
