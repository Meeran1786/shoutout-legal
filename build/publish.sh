#!/usr/bin/env bash
# Publishes the website: gets the newest files, adds the addresses for product
# links and media kits to nginx, and checks the result.
# Run on the website's server as root. Safe to run again.
set -euo pipefail
trap 'echo "== STOPPED at line $LINENO. Send Claude everything above."' ERR
SITE_REPO="${SITE_REPO:-/var/www/shoutout}"
NGINX="${NGINX_DIR:-/etc/nginx}"
API="${API_URL:-https://api.shout-out.me}"
URL="${SITE_URL:-https://shout-out.me}"
STAMP=$(date +%Y%m%d-%H%M%S)
code() { curl -s -o /dev/null -m 20 -w '%{http_code}' "$1" || true; }

echo "== 1 checks"
if [ "$(code "$API/api/v1/social/options")" != 401 ]; then
  echo "== STOPPED: the app server doesn't have Phase 5 yet. Nothing was changed."
  echo "Run the server update first, then run this again."
  exit 1
fi
CONF=$(readlink -f "$NGINX/sites-enabled/shoutout")
grep -q "root $SITE_REPO/" "$CONF"

echo "== 2 new files"
git -C "$SITE_REPO" log -1 --format='before: %h %s'
git -C "$SITE_REPO" fetch -q origin main
# The web app must call the real server. A bundle built without the release
# settings calls the Android emulator's address, and nobody can sign in.
if ! git -C "$SITE_REPO" grep -qF "$API/api/v1" FETCH_HEAD -- ':(glob)**/app/_expo/static/js/web/*.js'; then
  echo "== STOPPED: the new web app does not call $API. Nothing was changed."
  exit 1
fi
git -C "$SITE_REPO" merge -q --ff-only FETCH_HEAD
git -C "$SITE_REPO" log -1 --format='now:    %h %s'

echo "== 3 addresses"
mkdir -p "$NGINX/snippets"
cat > "$NGINX/snippets/shoutout-app.conf" <<N
if (\$host = www.shout-out.me) { return 301 https://shout-out.me\$request_uri; }
location ~ "^/r/([A-Za-z0-9]{4,32})\$" { return 302 $API/api/v1/r/\$1; }
location ^~ /c/ { proxy_pass $API/api/v1/c/; proxy_ssl_server_name on; }
location = /app/index.html { add_header Cache-Control "no-cache"; }
location = /app/sw.js { add_header Cache-Control "no-cache"; }
location ^~ /app/_expo/static/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location ^~ /app/assets/ { default_type font/ttf; add_header Cache-Control "public, max-age=31536000, immutable"; }
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/css text/plain application/javascript text/javascript application/json application/xml text/xml image/svg+xml application/manifest+json font/ttf font/otf;
N
if ! grep -q "snippets/shoutout-app.conf" "$CONF"; then
  cp -p "$CONF" "/root/nginx-shoutout-$STAMP.bak"
  sed -i "s#^\( *\)root $SITE_REPO/.*;#&\n\1include $NGINX/snippets/shoutout-app.conf;#" "$CONF"
  if ! nginx -t; then
    cat "/root/nginx-shoutout-$STAMP.bak" > "$CONF"
    echo "== STOPPED: the nginx change was undone. Send Claude everything above."
    exit 1
  fi
fi
nginx -t 2>&1 | tail -1
${RELOAD:-systemctl reload nginx}
sleep 1

echo "== 4 check"
for page in / /app/ /app/sw.js /privacy/ /tools/ /influencers/ /sitemap.xml; do echo "$page $(code "$URL$page")"; done
echo "/r/ $(code "$URL/r/test1234") (302 is right)"
echo "/c/ $(code "$URL/c/no.such.creator") (404 is right)"
echo "www $(curl -s -o /dev/null -m 20 -w '%{http_code} %{redirect_url}' "${URL/:\/\//://www.}/" || true)"
echo "== WEBSITE OK"
