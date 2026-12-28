#!/bin/sh
set -eu
cd "$(dirname "$0")"
sandbox=$(mktemp -d)
trap 'rm -rf "$sandbox"' EXIT
export PATH="$sandbox:$PATH"
cat > "$sandbox/stub" <<'STUB'
#!/bin/sh
case "${0##*/}" in
  uname) echo "$platform" ;;
  node) echo "build $1" >> "$HOME/log"; exit "${build_status:-0}" ;;
  npm) ;;
  launchctl|systemctl) echo "$*" >> "$HOME/log" ;;
  launch) [ "$#" = 1 ] && [ "$1" = 'two words' ] || exit 1; echo launch >> "$HOME/log" ;;
esac
STUB
chmod +x "$sandbox/stub"
for cmd in uname node npm launchctl systemctl launch; do
  ln -s stub "$sandbox/$cmd"
done
for platform in Darwin Linux; do
  export platform HOME="$sandbox/$platform home"
  root="$HOME/.busy-agents"
  sh install.sh
  [ "$(cat "$HOME/log")" = "build $root/build.mjs" ]
  [ ! -d "$HOME/Library" ] && [ ! -d "$HOME/.config" ] || exit 1

  for name in busy-agents busy-t3; do
    mkdir -p "$HOME/Library/LaunchAgents" "$HOME/.config/systemd/user"
    touch "$HOME/Library/LaunchAgents/local.$name.plist" "$HOME/.config/systemd/user/$name.timer"
  done
  sh install.sh
  for name in busy-agents busy-t3; do
    if [ "$platform" = Darwin ]; then
      grep -Fx "bootout gui/$(id -u)/local.$name" "$HOME/log"
      [ -f "$HOME/Library/LaunchAgents/local.$name.plist.disabled" ]
    else
      grep -Fx -- "--user disable --now $name.timer" "$HOME/log"
    fi
  done

  for build_status in 0 1; do
    export build_status
    : > "$HOME/log"
    sh "$root/start.sh" launch 'two words'
    [ "$(cat "$HOME/log")" = "build $root/build.mjs
launch" ]
  done
  unset build_status
done
