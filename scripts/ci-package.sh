#!/usr/bin/env bash
# Build artifact for VPS deploy (run after npm ci && npm run build on Linux CI).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE="$ROOT/.deploy-ci"
OUT="$ROOT/deploy-artifact.tar.gz"

rm -rf "$STAGE" "$OUT"
mkdir -p "$STAGE/app" "$STAGE/data"

echo "==> Copying Next.js standalone"
cp -a "$ROOT/.next/standalone/." "$STAGE/app/"
mkdir -p "$STAGE/app/.next"
cp -a "$ROOT/.next/static" "$STAGE/app/.next/static"
if [ -d "$ROOT/public" ]; then
  cp -a "$ROOT/public" "$STAGE/app/public"
else
  mkdir -p "$STAGE/app/public"
fi

echo "==> Copying Prisma schema/migrations"
cp -a "$ROOT/prisma" "$STAGE/prisma"

# Drop Windows-only bits if any slipped in
rm -f "$STAGE/app/node_modules/.prisma/client/query_engine-windows.dll.node" || true
rm -rf "$STAGE/app/node_modules/@img/sharp-win32-x64" || true

echo "==> Creating seed SQLite (first install only on server)"
DATABASE_URL="file:$STAGE/data/vietnam-wallet.db" npx prisma migrate deploy

echo "==> Bundling Prisma CLI for remote migrate deploy"
mkdir -p "$STAGE/migrate-tools"
cd "$STAGE/migrate-tools"
npm init -y >/dev/null
npm install "prisma@6.19.3" --omit=dev --no-fund --no-audit

echo "==> Writing remote install helper into artifact"
cp "$ROOT/scripts/remote-install.sh" "$STAGE/remote-install.sh"
chmod +x "$STAGE/remote-install.sh"

echo "==> Creating tarball"
tar -czf "$OUT" -C "$STAGE" .
rm -rf "$STAGE"

echo "Artifact: $OUT ($(du -h "$OUT" | cut -f1))"
