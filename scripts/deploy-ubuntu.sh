#!/bin/bash
# ========================================================
# Xpert Web Solution - Automated Ubuntu Deployment Script
# Domain: www.xpertwebsolution.com
# Database: xwsai_db
# ========================================================

set -e

echo "=== 1. Updating Ubuntu Package Repositories ==="
sudo apt update && sudo apt upgrade -y

echo "=== 2. Installing System Prerequisites ==="
sudo apt install -y curl wget git ufw nginx mysql-server certbot python3-certbot-nginx

echo "=== 3. Installing Node.js 20 LTS & Build Tools ==="
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs build-essential
fi
echo "Node version: $(node -v)"
echo "NPM version: $(npm -v)"

echo "=== 4. Installing PM2 Process Manager ==="
sudo npm install -g pm2

# Add 2GB Swap if not present (ensures npm run build never crashes on low-RAM VPS)
SWAP_TOTAL=$(free -m | awk '/^Swap:/ {print $2}')
if [ -z "$SWAP_TOTAL" ] || [ "$SWAP_TOTAL" -lt 1000 ]; then
    echo "Adding 2GB swap space for smooth build..."
    sudo fallocate -l 2G /swapfile 2>/dev/null || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile 2>/dev/null || true
    if ! grep -q "/swapfile" /etc/fstab; then
        echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    fi
fi

echo "=== 5. Configuring UFW Firewall ==="
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "=== 6. Project Directory Setup ==="
# Ensure uploads directory exists and has write permissions
mkdir -p public/uploads
chmod -R 775 public/uploads

echo "=== 7. Installing Project Dependencies ==="
npm install

echo "=== 8. Building Production Next.js Application ==="
npm run build

echo "=== 9. Starting App with PM2 ==="
pm2 stop xpertwebsolution 2>/dev/null || true
pm2 delete xpertwebsolution 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup systemd -u $USER --hp $HOME || true

# Test local port 3000
sleep 3
curl -I http://127.0.0.1:3000 || echo "Waiting for app to initialize..."

echo "=== 10. Configuring Nginx ==="
sudo cp scripts/nginx-xpertwebsolution.conf /etc/nginx/sites-available/xpertwebsolution.conf
sudo ln -sf /etc/nginx/sites-available/xpertwebsolution.conf /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo "=========================================================="
echo "Deployment successful!"
echo "Now run the following to obtain free SSL/HTTPS:"
echo "sudo certbot --nginx -d xpertwebsolution.com -d www.xpertwebsolution.com"
echo "=========================================================="
