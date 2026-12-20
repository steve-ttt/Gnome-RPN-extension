#!/usr/bin/env bash
set -euo pipefail

UUID="rpn-scientific@stephen.dev"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}"
DEST="$DATA_HOME/gnome-shell/extensions/$UUID"

rm -rf "$DEST"
mkdir -p "$DEST"

cp "$ROOT/extension.js" "$ROOT/metadata.json" "$ROOT/stylesheet.css" "$DEST/"
cp -R "$ROOT/lib" "$DEST/lib"

echo "Installed $UUID to $DEST"

if command -v gnome-extensions >/dev/null 2>&1; then
    gnome-extensions enable "$UUID" || {
        echo "Extension installed but not enabled."
        echo "Enable it with: gnome-extensions enable $UUID"
    }
fi
