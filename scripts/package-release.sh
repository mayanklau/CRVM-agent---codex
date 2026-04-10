#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="${ROOT_DIR}/dist"
RELEASE_NAME="crvm-agent-production"
STAGING_DIR="${OUTPUT_DIR}/${RELEASE_NAME}"
ARCHIVE_PATH="${OUTPUT_DIR}/${RELEASE_NAME}.zip"

mkdir -p "${OUTPUT_DIR}"
rm -rf "${STAGING_DIR}"
rm -f "${ARCHIVE_PATH}"

rsync -a "${ROOT_DIR}/" "${STAGING_DIR}/" \
  --exclude ".git" \
  --exclude ".env" \
  --exclude ".env.local" \
  --exclude ".env.production" \
  --exclude ".env.staging" \
  --exclude ".env.development" \
  --exclude ".env.sailife" \
  --exclude "node_modules" \
  --exclude "client/node_modules" \
  --exclude "logs" \
  --exclude "temp" \
  --exclude "db" \
  --exclude "dist" \
  --exclude ".vscode" \
  --exclude ".DS_Store"

cd "${OUTPUT_DIR}"
zip -qr "${ARCHIVE_PATH}" "${RELEASE_NAME}"

echo "Created ${ARCHIVE_PATH}"
