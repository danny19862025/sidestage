#!/usr/bin/env bash
# Builds (when run from a source checkout) and installs Sidestage for the current user (no root needed).
# Also works directly inside an extracted sidestage-linux-x64.tar.gz release tarball.
#   scripts/install-linux.sh [--no-build]
set -euo pipefail
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
if [[ -f "$SCRIPT_DIR/Cargo.toml" || -x "$SCRIPT_DIR/sidestage" ]]; then
  ROOT="$SCRIPT_DIR"
else
  ROOT=$(cd "$SCRIPT_DIR/.." && pwd)
fi
PREFIX=${PREFIX:-$HOME/.local}
DATA=${XDG_DATA_HOME:-$HOME/.local/share}

if [[ -x "$ROOT/sidestage" && ! -f "$ROOT/Cargo.toml" ]]; then
  BIN="$ROOT/sidestage"
else
  if [[ ${1:-} != --no-build ]]; then
    if ! command -v cargo >/dev/null 2>&1 && [[ -f "$HOME/.cargo/env" ]]; then
      # shellcheck source=/dev/null
      . "$HOME/.cargo/env"
    fi
    cargo build --release --manifest-path "$ROOT/Cargo.toml" -p sidestage
  fi
  BIN="$ROOT/target/release/sidestage"
fi

install -Dm755 "$BIN" "$PREFIX/bin/sidestage"
install -Dm644 "$ROOT/packaging/linux/sidestage.svg" "$DATA/icons/hicolor/scalable/apps/sidestage.svg"
mkdir -p "$DATA/applications"
sed "s|@BIN@|$PREFIX/bin/sidestage|" "$ROOT/packaging/linux/sidestage.desktop.in" > "$DATA/applications/sidestage.desktop"
command -v update-desktop-database >/dev/null && update-desktop-database "$DATA/applications" || true

EXT=sidestage@sidestage.app
if [[ ${XDG_CURRENT_DESKTOP:-} == *GNOME* ]] || command -v gnome-shell >/dev/null; then
  rm -rf "$DATA/gnome-shell/extensions/$EXT"
  mkdir -p "$DATA/gnome-shell/extensions"
  cp -r "$ROOT/integrations/gnome/$EXT" "$DATA/gnome-shell/extensions/"
  echo "GNOME extension installed to $DATA/gnome-shell/extensions/$EXT"
  if [[ ${XDG_CURRENT_DESKTOP:-} == *GNOME* ]]; then
    gnome-extensions enable "$EXT" 2>/dev/null \
      && echo "Enabled. On Wayland, log out and back in once so GNOME Shell loads it." \
      || echo "Log out and back in, then run: gnome-extensions enable $EXT"
  fi
fi
echo "Installed $PREFIX/bin/sidestage. Start it from your app launcher or run: sidestage"
case ":$PATH:" in
  *":$PREFIX/bin:"*) ;;
  *) echo "Note: $PREFIX/bin is not in your PATH. Add it (e.g. export PATH=\"$PREFIX/bin:\$PATH\") or launch Sidestage from your app menu." ;;
esac
