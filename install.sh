#!/bin/sh
set -eu
cd "$(dirname "$0")"
root="$HOME/.busy-agents"
mkdir -p "$root"
cp build.mjs source.mjs start.sh companion.js actions.js signals.js craft.js field.js studio.js tools.js development.js sprites.js controls.js office.js stage.js LICENSE T3-LICENSE "$root/"
if [ "$(uname)" = Darwin ]; then
  cp package.json package-lock.json "$root/"
  (cd "$root" && npm ci --omit=dev --ignore-scripts)
fi
node "$root/build.mjs"

# Retire schedules created by older installers only after a successful build.
for name in busy-agents busy-t3; do
  if [ "$(uname)" = Darwin ]; then
    plist="$HOME/Library/LaunchAgents/local.$name.plist"
    [ -f "$plist" ] || continue
    job="gui/$(id -u)/local.$name"
    if launchctl print "$job" >/dev/null 2>&1; then
      launchctl bootout "$job"
    fi
    mv "$plist" "$plist.disabled"
  elif [ -f "$HOME/.config/systemd/user/$name.timer" ]; then
    systemctl --user disable --now "$name.timer"
  fi
done
echo "Select $root/frontend in T3 Code"
