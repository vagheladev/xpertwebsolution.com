#!/bin/bash
set -e
cd /var/www/xpertwebsolution.com
npm run build
pm2 restart xws
pm2 status
