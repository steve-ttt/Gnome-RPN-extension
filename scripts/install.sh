#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 Stephen
# SPDX-License-Identifier: GPL-3.0-or-later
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

if ! command -v gnome-extensions >/dev/null 2>&1; then
    echo "gnome-extensions not found; enable manually once GNOME is running:"
    echo "  gnome-extensions enable $UUID"
    exit 0
fi

# The shell refuses to load ANY user extension while this global switch is on,
# and 'gnome-extensions enable' will silently fail because of it.
if gsettings get org.gnome.shell disable-user-extensions 2>/dev/null | grep -qw true; then
    echo "org.gnome.shell disable-user-extensions is true; setting it to false."
    gsettings set org.gnome.shell disable-user-extensions false
fi

# Disable first, then enable, so the shell reloads the freshly installed files
# instead of keeping a cached copy of the previous version.
gnome-extensions disable "$UUID" 2>/dev/null || true

if ! gnome-extensions enable "$UUID"; then
    echo "Extension installed but not enabled."
    echo "Enable it with: gnome-extensions enable $UUID"
    exit 1
fi

echo "Enabled $UUID."

# Confirm the running shell actually loaded it.
if gnome-extensions info "$UUID" | grep -q 'State: ACTIVE'; then
    echo "$UUID is ACTIVE — the panel indicator should be visible now."
else
    echo "Enabled, but not ACTIVE yet. If the indicator is missing, log out and"
    echo "back in, or restart the shell (Alt+F2, type 'r', Enter — Xorg only)."
fi