#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# upload.sh  —  Run locally in Git Bash on Windows
# Packages and uploads the project to the VPS using tar + scp (no rsync needed).
#
# Usage (from project root):
#   bash deploy/upload.sh
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

SERVER="root@165.99.164.175"
REMOTE_DIR="/var/www/bazarica"
LOCAL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TARBALL="/tmp/bazarica-deploy.tar.gz"

echo "Packaging project (excluding node_modules, .next, .env.local, .git)..."
echo ""

cd "$LOCAL_DIR"

tar -czf "$TARBALL" \
  --exclude='./.next' \
  --exclude='./node_modules' \
  --exclude='./.env.local' \
  --exclude='./.env' \
  --exclude='./.git' \
  --exclude='*.log' \
  .

echo "Uploading $(du -h "$TARBALL" | cut -f1) to ${SERVER}:${REMOTE_DIR} ..."
echo ""

# Ensure remote directory exists
ssh "${SERVER}" "mkdir -p ${REMOTE_DIR}"

# Copy tarball
scp "$TARBALL" "${SERVER}:/tmp/bazarica-deploy.tar.gz"

# Extract on the server (preserves existing .env.local)
ssh "${SERVER}" "tar -xzf /tmp/bazarica-deploy.tar.gz -C ${REMOTE_DIR} && rm /tmp/bazarica-deploy.tar.gz"

# Clean up local tarball
rm "$TARBALL"

echo ""
echo "Upload complete."
echo ""
echo "Next steps:"
echo "  1. If first deploy, create .env.local on the server:"
echo "       ssh ${SERVER}"
echo "       nano ${REMOTE_DIR}/.env.local"
echo ""
echo "  2. Run the deploy script on the server:"
echo "       ssh ${SERVER} 'bash ${REMOTE_DIR}/deploy/deploy.sh'"
