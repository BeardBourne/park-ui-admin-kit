#!/usr/bin/env bash
# Replaces panda/stock with packages/preset/src of a chakra-ui/park-ui checkout, keeping this folder's LICENSE and
# README (they are not part of upstream src). Usage: sync-park-ui-preset.sh <park-ui-checkout>
set -euo pipefail
from="${1:?usage: sync-park-ui-preset.sh <park-ui-checkout>}/packages/preset/src"
to="$(cd "$(dirname "$0")/.." && pwd)/panda/stock"
[[ -d "$from" ]] || { echo "not a park-ui checkout: $from" >&2; exit 1; }
backup="$(mktemp -d)"
trap 'rm -rf "$backup"' EXIT
for f in LICENSE README.md; do
  [[ -f "$to/$f" ]] && cp "$to/$f" "$backup/$f"
done
rm -rf "$to"
mkdir -p "$to"
cp -R "$from/." "$to/"
for f in LICENSE README.md; do
  [[ -f "$backup/$f" ]] && cp "$backup/$f" "$to/$f"
done
echo "synced $from -> $to ($(git -C "$1" rev-parse HEAD 2>/dev/null || echo 'unknown commit'))"
