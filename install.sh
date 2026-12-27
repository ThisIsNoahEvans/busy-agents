#!/bin/sh
set -eu
if [ "$(uname)" = Darwin ]; then exec sh "$(dirname "$0")/install-mac.sh"; fi
cd "$(dirname "$0")"
mkdir -p "$HOME/.busy-t3" "$HOME/.config/systemd/user"
cp build.mjs source.mjs companion.js signals.js sprites.js controls.js office.js stage.js LICENSE T3-LICENSE "$HOME/.busy-t3/"
node "$HOME/.busy-t3/build.mjs"
cat > "$HOME/.config/systemd/user/busy-t3.service" <<UNIT
[Unit]
Description=Refresh the local busy-t3 frontend
[Service]
Type=oneshot
ExecStart="$(command -v node)" "%h/.busy-t3/build.mjs"
UNIT
cat > "$HOME/.config/systemd/user/busy-t3.timer" <<'UNIT'
[Unit]
Description=Check the active T3 runtime for updates
[Timer]
OnStartupSec=1min
OnUnitInactiveSec=5min
[Install]
WantedBy=timers.target
UNIT
systemctl --user daemon-reload
systemctl --user enable --now busy-t3.timer
systemctl --user start busy-t3.service
