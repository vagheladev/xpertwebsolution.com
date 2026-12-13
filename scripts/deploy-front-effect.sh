#!/usr/bin/env bash
set -e

APP_DIR="/var/www/xpertwebsolution.com"
cd "$APP_DIR"

echo "=========================================================================="
echo "DEPLOYING FRONT EFFECT (AI BACKGROUND + MOUSE FX + ADMIN ON/OFF SETTING)"
echo "STRICT ISOLATION: ONLY PM2 ID 0 (xws) WILL BE RELOADED."
echo "=========================================================================="

echo "1. Extracting deployment tarball to $APP_DIR..."
tar -xzvf /tmp/deploy-front-effect.tar.gz -C "$APP_DIR"

echo "2. Running Next.js Production Build..."
npm run build

echo "3. Reloading PM2 Process 0 (xws) ONLY..."
pm2 reload 0 --update-env
pm2 status

echo "=========================================================================="
echo "FRONT EFFECT DEPLOYMENT COMPLETED SUCCESSFULLY!"
echo "=========================================================================="
