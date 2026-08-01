#!/usr/bin/env bash
# Runs on the VPS after deploy-artifact.tar.gz is uploaded to /tmp.
# Preserves SQLite DB + app .env. Does not touch x-ui / Caddy.
set -euo pipefail

ROOT="/opt/vietnam-wallet"
ARTIFACT="/tmp/vietnam-wallet-deploy.tar.gz"
NODE_BIN="/opt/node/bin/node"

if [ ! -f "$ARTIFACT" ]; then
  echo "Missing $ARTIFACT" >&2
  exit 1
fi

if [ ! -x "$NODE_BIN" ]; then
  echo "Node not found at $NODE_BIN" >&2
  exit 1
fi

echo "==> Pre-check: x-ui must stay up"
systemctl is-active x-ui >/dev/null

echo "==> Stopping vietnam-wallet (x-ui untouched)"
systemctl stop vietnam-wallet || true

PRESERVE="$(mktemp -d)"
mkdir -p "$ROOT/data"

if [ -f "$ROOT/data/vietnam-wallet.db" ]; then
  cp -a "$ROOT/data/vietnam-wallet.db" "$PRESERVE/vietnam-wallet.db"
fi
if [ -f "$ROOT/app/.env" ]; then
  cp -a "$ROOT/app/.env" "$PRESERVE/.env"
fi

EXTRACT="$(mktemp -d)"
tar -xzf "$ARTIFACT" -C "$EXTRACT"

rm -rf "$ROOT/app" "$ROOT/prisma" "$ROOT/migrate-tools"
mv "$EXTRACT/app" "$ROOT/app"
mv "$EXTRACT/prisma" "$ROOT/prisma"
mv "$EXTRACT/migrate-tools" "$ROOT/migrate-tools"

if [ -f "$PRESERVE/vietnam-wallet.db" ]; then
  cp -a "$PRESERVE/vietnam-wallet.db" "$ROOT/data/vietnam-wallet.db"
elif [ -f "$EXTRACT/data/vietnam-wallet.db" ]; then
  cp -a "$EXTRACT/data/vietnam-wallet.db" "$ROOT/data/vietnam-wallet.db"
fi

if [ -f "$PRESERVE/.env" ]; then
  cp -a "$PRESERVE/.env" "$ROOT/app/.env"
else
  cat >"$ROOT/app/.env" <<'EOF'
NODE_ENV=production
PORT=3000
HOSTNAME=127.0.0.1
DATABASE_URL=file:/opt/vietnam-wallet/data/vietnam-wallet.db
NEXT_TELEMETRY_DISABLED=1
EOF
fi

# Ensure systemd unit exists (idempotent)
if [ ! -f /etc/systemd/system/vietnam-wallet.service ]; then
  cat >/etc/systemd/system/vietnam-wallet.service <<'EOF'
[Unit]
Description=Vietnam Wallet (Next.js standalone)
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/vietnam-wallet/app
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOSTNAME=127.0.0.1
Environment=DATABASE_URL=file:/opt/vietnam-wallet/data/vietnam-wallet.db
Environment=NEXT_TELEMETRY_DISABLED=1
Environment=NODE_OPTIONS=--max-old-space-size=192
ExecStart=/opt/node/bin/node server.js
Restart=on-failure
RestartSec=5
MemoryMax=280M

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable vietnam-wallet
fi

echo "==> Applying DB migrations"
export DATABASE_URL="file:/opt/vietnam-wallet/data/vietnam-wallet.db"
"$NODE_BIN" "$ROOT/migrate-tools/node_modules/prisma/build/index.js" migrate deploy --schema="$ROOT/prisma/schema.prisma"

echo "==> Starting vietnam-wallet"
systemctl daemon-reload
systemctl start vietnam-wallet
sleep 2
systemctl is-active vietnam-wallet
systemctl is-active x-ui

CODE="$(curl -sS -o /dev/null -w "%{http_code}" --connect-timeout 5 http://127.0.0.1:3000/auth || true)"
echo "Local health /auth => $CODE"
if [ "$CODE" != "200" ] && [ "$CODE" != "307" ] && [ "$CODE" != "308" ]; then
  journalctl -u vietnam-wallet -n 40 --no-pager || true
  exit 1
fi

rm -rf "$PRESERVE" "$EXTRACT" "$ARTIFACT"
echo "DEPLOY_OK"
