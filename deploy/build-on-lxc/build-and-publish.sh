#!/usr/bin/env bash
# Pulls the hub repo, collects every project's docs, builds and publishes locally.
# Installed as /usr/local/bin/docs-hub-build and run by docs-hub-build.service as the docs user.
set -euo pipefail

APP_DIR=/opt/docs-hub
SITE_DIR=/var/www/docs-hub
export GIT_SSH_COMMAND='ssh -o StrictHostKeyChecking=accept-new'

cd "$APP_DIR"
git pull --ff-only

# Only reinstall dependencies when the lockfile changes.
LOCK_HASH=$(sha256sum package-lock.json | cut -d' ' -f1)
if [[ ! -d node_modules || "$(cat .lock-hash 2>/dev/null)" != "$LOCK_HASH" ]]; then
  npm ci --no-audit --no-fund
  echo "$LOCK_HASH" > .lock-hash
fi

npm run collect
npm run build
rsync -a --delete-after build/ "$SITE_DIR/"
echo "Published $(date -Is)"
