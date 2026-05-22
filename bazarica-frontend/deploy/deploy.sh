#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# deploy.sh  —  Run on the VPS as root
# Supports both git-based and file-upload-based deployments.
# Set REPO_URL on first run to enable git mode.
#
# Usage (git mode — recommended):
#   REPO_URL=https://github.com/YOUR_ORG/bazarica.git bash /var/www/bazarica/deploy/deploy.sh
#
# Usage (subsequent git deploys — no REPO_URL needed):
#   bash /var/www/bazarica/deploy/deploy.sh
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

APP_DIR="/var/www/bazarica"
APP_NAME="bazarica"
DOMAIN="bazarica.com.bd"
PORT=3000
NODE_MIN=18
REPO_URL="${REPO_URL:-}"

echo "============================================="
echo "  Bazarica deployment — $(date '+%Y-%m-%d %H:%M:%S')"
echo "============================================="
echo ""

# ── 1. Node.js version check ──────────────────────────────────────────────────
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1 || echo "0")
if [ "$NODE_VER" -lt "$NODE_MIN" ]; then
  echo "ERROR: Node.js v${NODE_MIN}+ is required (found v${NODE_VER})."
  echo "Install via: curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs"
  exit 1
fi
echo "[1/6] Node.js $(node -v)  ✓"

# ── 2. App directory + git pull ───────────────────────────────────────────────
mkdir -p "$APP_DIR"
cd "$APP_DIR"

if [ -n "$REPO_URL" ]; then
  # First-time clone
  if [ ! -d ".git" ]; then
    echo "[2/6] Cloning repository..."
    # Preserve .env.local if it exists before cloning
    [ -f ".env.local" ] && cp .env.local /tmp/.env.local.bak
    git clone "$REPO_URL" .
    [ -f "/tmp/.env.local.bak" ] && mv /tmp/.env.local.bak .env.local
  else
    echo "[2/6] Git pull (REPO_URL set but .git already exists — pulling)..."
    git fetch origin
    git reset --hard origin/main
  fi
elif [ -d ".git" ]; then
  # Subsequent deploys — just pull latest
  echo "[2/6] Git pull latest from origin/main..."
  git fetch origin
  git reset --hard origin/main
else
  echo "[2/6] Working directory: $APP_DIR (no git — using uploaded files)  ✓"
fi

echo "[2/6] Working directory: $APP_DIR  ✓"

# ── 3. .env.local guard ───────────────────────────────────────────────────────
if [ ! -f ".env.local" ]; then
  echo ""
  echo "ERROR: .env.local is missing from ${APP_DIR}."
  echo "Create it before deploying:"
  echo ""
  echo "  nano ${APP_DIR}/.env.local"
  echo ""
  echo "Minimum required variables:"
  echo "  MONGODB_URI="
  echo "  NEXTAUTH_URL=https://${DOMAIN}"
  echo "  NEXTAUTH_SECRET="
  echo "  NEXT_PUBLIC_BACKEND_URL=https://api.bazarica.com.bd"
  echo "  BACKEND_JWT_SECRET="
  echo ""
  exit 1
fi
echo "[3/6] .env.local found  ✓"

# ── 4. Install dependencies and build ─────────────────────────────────────────
echo "[4/6] Installing npm dependencies..."
npm ci --prefer-offline

echo "      Installing shadcn UI components (case-sensitive path fix)..."
npx --yes shadcn@latest add button avatar badge card dialog drawer dropdown-menu separator sheet skeleton textarea tooltip --overwrite 2>/dev/null || true

echo "      Building Next.js..."
npm run build
echo "      Build complete  ✓"

# ── 5. PM2 — start or reload (zero-downtime) ──────────────────────────────────
echo "[5/6] Managing PM2 process..."

if pm2 list | grep -q "$APP_NAME"; then
  pm2 reload ecosystem.config.js --env production
  echo "      Reloaded existing PM2 process  ✓"
else
  pm2 start ecosystem.config.js --env production
  echo "      Started new PM2 process  ✓"
fi

# Persist process list so PM2 restores it after a server reboot
pm2 save

# Register PM2 as a systemd service (idempotent — safe to run on every deploy)
# This is the Linux equivalent of NSSM: the OS will restart PM2 automatically.
STARTUP_CMD=$(pm2 startup systemd -u root --hp /root 2>&1 | grep "^sudo" || true)
if [ -n "$STARTUP_CMD" ]; then
  eval "$STARTUP_CMD"
  echo "      PM2 systemd startup registered  ✓"
fi

echo ""
pm2 list
echo ""

# ── 6. Nginx configuration ────────────────────────────────────────────────────
echo "[6/6] Writing Nginx config for ${DOMAIN}..."

NGINX_CONF="/etc/nginx/sites-available/${DOMAIN}"

cat > "$NGINX_CONF" <<NGINX
# ${DOMAIN} — managed by deploy/deploy.sh — do not edit manually

# Redirect bare HTTP → HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} www.${DOMAIN};
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${DOMAIN} www.${DOMAIN};

    # SSL — cert managed externally (Certbot / manual)
    ssl_certificate     /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header X-Frame-Options        "SAMEORIGIN"                            always;
    add_header X-Content-Type-Options "nosniff"                               always;
    add_header Referrer-Policy        "strict-origin-when-cross-origin"       always;
    add_header Permissions-Policy     "camera=(), microphone=(), geolocation=()" always;

    # Next.js immutable static assets (long cache — hash in filename)
    location /_next/static/ {
        alias ${APP_DIR}/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Public folder (images, icons, etc.)
    location /public/ {
        alias ${APP_DIR}/public/;
        expires 7d;
        add_header Cache-Control "public";
    }

    # Everything else → Next.js server
    location / {
        proxy_pass         http://127.0.0.1:${PORT};
        proxy_http_version 1.1;
        proxy_set_header   Upgrade            \$http_upgrade;
        proxy_set_header   Connection         'upgrade';
        proxy_set_header   Host               \$host;
        proxy_set_header   X-Real-IP          \$remote_addr;
        proxy_set_header   X-Forwarded-For    \$proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto  \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 60s;
    }
}
NGINX

# Enable the site
ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/

# Validate then reload Nginx
nginx -t
systemctl reload nginx
echo "      Nginx reloaded  ✓"

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "============================================="
echo "  Deployment complete"
echo "  https://${DOMAIN}"
echo "============================================="
echo ""
echo "Useful commands:"
echo "  pm2 logs ${APP_NAME}        — live app logs"
echo "  pm2 monit                    — process monitor"
echo "  pm2 reload ${APP_NAME}      — reload without downtime"
echo "  systemctl status pm2-root    — PM2 systemd service status"
