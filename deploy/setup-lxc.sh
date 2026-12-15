#!/usr/bin/env bash
# Run as root inside a fresh Debian 13 (trixie) LXC on Proxmox.
#
#   bash setup-lxc.sh                 # serve only: Jenkins builds and rsyncs the site in
#   bash setup-lxc.sh --build-here    # also build on this container on a timer (no Jenkins needed)
#
# Container sizing: serve only = 1 core / 256 MB RAM / 4 GB disk.
#                   --build-here = 2 cores / 2 GB RAM / 8 GB disk (the Docusaurus build is the heavy part).
set -euo pipefail

BUILD_HERE=0
[[ "${1:-}" == "--build-here" ]] && BUILD_HERE=1

SITE_DIR=/var/www/docs-hub
APP_DIR=/opt/docs-hub

apt-get update
apt-get install -y nginx rsync
if (( BUILD_HERE )); then
  apt-get install -y git nodejs npm   # Debian 13 ships Node 20
fi

# Unprivileged user that owns the site files (Jenkins logs in as this user to rsync).
id docs &>/dev/null || useradd --create-home --shell /bin/bash docs
install -d -o docs -g docs -m 700 /home/docs/.ssh
touch /home/docs/.ssh/authorized_keys
chown docs:docs /home/docs/.ssh/authorized_keys && chmod 600 /home/docs/.ssh/authorized_keys
install -d -o docs -g docs -m 755 "$SITE_DIR"

if [[ ! -f "$SITE_DIR/index.html" ]]; then
  echo '<h1>Docs hub</h1><p>Waiting for the first build.</p>' > "$SITE_DIR/index.html"
  chown docs:docs "$SITE_DIR/index.html"
fi

# nginx: LAN only.
install -m 644 "$(dirname "$0")/nginx-docs-hub.conf" /etc/nginx/sites-available/docs-hub
ln -sf /etc/nginx/sites-available/docs-hub /etc/nginx/sites-enabled/docs-hub
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

if (( BUILD_HERE )); then
  install -d -o docs -g docs "$APP_DIR"
  install -m 755 "$(dirname "$0")/build-on-lxc/build-and-publish.sh" /usr/local/bin/docs-hub-build
  install -m 644 "$(dirname "$0")/build-on-lxc/docs-hub-build.service" /etc/systemd/system/
  install -m 644 "$(dirname "$0")/build-on-lxc/docs-hub-build.timer"   /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable docs-hub-build.timer
  cat <<EOF

Build-on-LXC mode installed. Next:
  1. As the docs user, make an SSH key for reading your repos:
       sudo -u docs ssh-keygen -t ed25519 -N '' -f /home/docs/.ssh/id_ed25519
     and add /home/docs/.ssh/id_ed25519.pub as a read-only deploy key (or to a machine user).
  2. Clone the hub:   sudo -u docs git clone <docs-hub repo> $APP_DIR
  3. First build:     systemctl start docs-hub-build && journalctl -u docs-hub-build -f
  4. Start the timer: systemctl start docs-hub-build.timer
EOF
else
  cat <<EOF

Serve-only mode installed. Next:
  Paste the public half of Jenkins' docs-lxc-ssh key into /home/docs/.ssh/authorized_keys
  and set DOCS_HOST in the Jenkinsfile to docs@$(hostname -I | awk '{print $1}').
EOF
fi

echo "Site: http://$(hostname -I | awk '{print $1}')/"
