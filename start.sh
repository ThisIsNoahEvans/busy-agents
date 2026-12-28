#!/bin/sh
set -eu
if [ "$#" -eq 0 ]; then
  echo "Usage: sh start.sh <T3 launch command> [arguments...]" >&2
  exit 2
fi
node "$(dirname "$0")/build.mjs" || echo "Busy Agents refresh failed. Opening T3 with the existing frontend." >&2
exec "$@"
