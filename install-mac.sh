#!/bin/sh
set -eu
cd "$(dirname "$0")"
root="$HOME/.busy-agents"
label=local.busy-agents
plist="$HOME/Library/LaunchAgents/$label.plist"
mkdir -p "$root" "$HOME/Library/LaunchAgents"
cp build.mjs source.mjs companion.js signals.js tools.js development.js sprites.js controls.js office.js stage.js LICENSE T3-LICENSE package.json package-lock.json "$root/"
cd "$root"
npm ci --omit=dev --ignore-scripts
node build.mjs
BUSY_NODE="$(command -v node)" node --input-type=module - "$plist" "$label" <<'JS'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [, , file, label] = process.argv
const path = name => join(process.cwd(), name)
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>Label</key><string>${label}</string>
<key>ProgramArguments</key><array>
<string>${escape(process.env.BUSY_NODE)}</string>
<string>${escape(path('build.mjs'))}</string></array>
<key>StartInterval</key><integer>300</integer>
<key>RunAtLoad</key><true/>
<key>StandardErrorPath</key><string>${escape(path('update.log'))}</string>
</dict></plist>`)
JS
plutil -lint "$plist"
domain="gui/$(id -u)"
launchctl bootout "$domain/$label" 2>/dev/null || true
launchctl bootstrap "$domain" "$plist"
echo "Select $root/frontend in T3 Code"
