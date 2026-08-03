#!/bin/sh
set -e

REDIRECT_FILE="${REDIRECT_FILE:-/etc/nginx/redirect.json}"
REDIRECT_CONF="/etc/nginx/sites-redirects.conf"

if [ -f "$REDIRECT_FILE" ]; then
  echo "Loading redirects from $REDIRECT_FILE"
  jq -r 'to_entries[] | "location = \(.key) { return 301 \(.value); }"' "$REDIRECT_FILE" > "$REDIRECT_CONF"
  echo "$(jq 'length' "$REDIRECT_FILE") redirect(s) configured."
else
  echo "No redirect.json at $REDIRECT_FILE — skipping."
  : > "$REDIRECT_CONF"
fi

exec nginx -g 'daemon off;'
