#!/usr/bin/env bash
if [ -f /var/www/xpertwebsolution.com/.env ]; then
  grep -v '^[[:space:]]*#' /var/www/xpertwebsolution.com/.env | grep '=' | cut -d '=' -f 1
fi
