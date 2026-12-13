#!/bin/bash
set -e

APP_DIR="/var/www/xpertwebsolution.com"

echo "=== 1. Extracting new code to $APP_DIR ==="
tar -xzf /tmp/deploy-xws.tar.gz -C "$APP_DIR"

cd "$APP_DIR"

echo "=== 2. Installing Dependencies ==="
npm install --production=false

echo "=== 3. Building Next.js Application ==="
npm run build

echo "=== 4. Reloading PM2 process 'xws' ONLY ==="
pm2 restart xws

echo "=== 5. Current PM2 Status ==="
pm2 status

echo "=== 6. Health check localhost:3001 ==="
sleep 2
curl -I http://127.0.0.1:3001/ | head -n 5 || true

echo "=== Deployment Completed Successfully ==="
