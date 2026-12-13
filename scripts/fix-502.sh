#!/bin/bash
# ==============================================================================
# XPERT WEB SOLUTION - 502 Bad Gateway Automated Diagnostic & Repair Script
# Domain: https://www.xpertwebsolution.com/
# ==============================================================================

set -e

echo "===================================================================="
echo "🔧 [Step 1/7] Inspecting current server environment..."
echo "===================================================================="
PROJECT_DIR="$(pwd)"
echo "Current directory: $PROJECT_DIR"
echo "Current user     : $(whoami)"

# Fix file ownership for current directory so build and pm2 can write files
sudo chown -R "$USER:$USER" "$PROJECT_DIR"
chmod -R 775 public/uploads 2>/dev/null || mkdir -p public/uploads

echo ""
echo "===================================================================="
echo "🧠 [Step 2/7] Verifying Swap Memory (Prevents Next.js OOM Build Crashes)..."
echo "===================================================================="
SWAP_TOTAL=$(free -m | awk '/^Swap:/ {print $2}')
if [ -z "$SWAP_TOTAL" ] || [ "$SWAP_TOTAL" -lt 1000 ]; then
    echo "⚠️ Swap space is less than 1GB. Creating 2GB swap to guarantee smooth compilation..."
    sudo fallocate -l 2G /swapfile 2>/dev/null || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile 2>/dev/null || true
    if ! grep -q "/swapfile" /etc/fstab; then
        echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    fi
    echo "✅ 2GB Swap activated successfully!"
else
    echo "✅ Swap space is sufficient: ${SWAP_TOTAL}MB"
fi

echo ""
echo "===================================================================="
echo "⚙️ [Step 3/7] Ensuring .env file is present..."
echo "===================================================================="
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        echo "Creating .env from .env.example..."
        cp .env.example .env
    else
        echo "Generating standard .env configuration..."
        cat <<EOF > .env
NODE_ENV=production
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=mysql
DB_NAME=xwsai_db
ADMIN_SECURITY_KEY=XWS-SECURE-2026-PRODUCTION-PROJ
ADMIN_EMAIL=admin@xpertwebsolution.com
EOF
    fi
    echo "✅ .env created. Remember to update database credentials if needed."
else
    echo "✅ .env file exists."
fi

echo ""
echo "===================================================================="
echo "📦 [Step 4/7] Installing dependencies & building Next.js application..."
echo "===================================================================="
npm install --no-audit

echo "Building production bundles..."
npm run build

echo ""
echo "===================================================================="
echo "⚡ [Step 5/7] Clearing stale processes & starting PM2 on port 3000..."
echo "===================================================================="
# Free port 3000 if an old zombie node process is blocking it
if command -v fuser &> /dev/null; then
    sudo fuser -k 3000/tcp 2>/dev/null || true
fi

# Stop and reload PM2
pm2 stop xpertwebsolution 2>/dev/null || true
pm2 delete xpertwebsolution 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup systemd -u "$USER" --hp "$HOME" 2>/dev/null || true

echo ""
echo "===================================================================="
echo "🌐 [Step 6/7] Verifying local upstream port 3000 & Nginx proxy..."
echo "===================================================================="
sleep 3

# Test if port 3000 is answering
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/ || echo "000")
echo "Local port 3000 status code: $HTTP_CODE"

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "304" ] || [ "$HTTP_CODE" = "307" ] || [ "$HTTP_CODE" = "308" ]; then
    echo "✅ Next.js server is successfully responding on http://127.0.0.1:3000!"
else
    echo "⚠️ Upstream returned code $HTTP_CODE. Checking PM2 logs..."
    pm2 logs xpertwebsolution --lines 20 --nostream
fi

# Reload Nginx configuration
sudo nginx -t
sudo systemctl reload nginx

echo ""
echo "===================================================================="
echo "🚀 [Step 7/7] Testing Live Website..."
echo "===================================================================="
LIVE_CODE=$(curl -s -o /dev/null -w "%{http_code}" -k https://www.xpertwebsolution.com/ || echo "000")
echo "Live URL status code: $LIVE_CODE"

pm2 status

echo "===================================================================="
if [ "$LIVE_CODE" = "200" ]; then
    echo "🎉 SUCCESS: https://www.xpertwebsolution.com is LIVE and returning 200 OK!"
else
    echo "Diagnostic completed. If status is still not 200, check 'pm2 logs xpertwebsolution'."
fi
echo "===================================================================="
