#!/bin/sh
set -eu
if [ "$(uname)" = Darwin ]; then exec sh "$(dirname "$0")/install-mac.sh"; fi
cd "$(dirname "$0")"
mkdir -p "$HOME/.busy-agents" "$HOME/.config/systemd/user"
cp build.mjs source.mjs companion.js signals.js tools.js development.js sprites.js controls.js office.js stage.js LICENSE T3-LICENSE "$HOME/.busy-agents/"
node "$HOME/.busy-agents/build.mjs"
cat > "$HOME/.config/systemd/user/busy-agents.service" <<UNIT
[Unit]
Description=Refresh the local busy-agents frontend
[Service]
Type=oneshot
ExecStart="$(command -v node)" "%h/.busy-agents/build.mjs"
UNIT
cat > "$HOME/.config/systemd/user/busy-agents.timer" <<'UNIT'
[Unit]
Description=Check the active T3 runtime for updates
[Timer]
OnStartupSec=1min
OnUnitInactiveSec=5min
[Install]
WantedBy=timers.target
UNIT
systemctl --user daemon-reload
systemctl --user enable --now busy-agents.timer
systemctl --user start busy-agents.service
