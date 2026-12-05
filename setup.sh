#!/usr/bin/env bash
# Install the stickguy-remastered kit: bash setup.sh
# Copies kit/ to $STICKGUY_KIT (default ~/stickguy-kit), makes its Python venv (uv, else python -m venv), installs
# Playwright for the renderer, and makes the output folder $STICKGUY_OUT (default ~/Videos/stickguy).
# Re-runnable: engine files are refreshed, projects/ and .env are never touched.
# Needs: git, node >= 22, ffmpeg + ffprobe on PATH, Python 3.13 (or uv). Windows: run in Git Bash.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
KIT="${STICKGUY_KIT:-$HOME/stickguy-kit}"
OUT="${STICKGUY_OUT:-$HOME/Videos/stickguy}"

echo "kit -> $KIT"
mkdir -p "$KIT/projects" "$OUT/_sound/Music" "$OUT/_sound/SFX" "$OUT/_voice"
# copy the kit (tar keeps it simple on Git Bash; projects/, .venv and .env in $KIT stay as they are)
( cd "$HERE/kit" && tar -cf - . ) | ( cd "$KIT" && tar -xf - )

# Python
if [ ! -d "$KIT/.venv" ]; then
  if command -v uv >/dev/null 2>&1; then uv venv --python 3.13 "$KIT/.venv"; else python -m venv "$KIT/.venv"; fi
fi
if [ -x "$KIT/.venv/Scripts/python.exe" ]; then PY="$KIT/.venv/Scripts/python.exe"; else PY="$KIT/.venv/bin/python"; fi
if command -v uv >/dev/null 2>&1; then uv pip install --python "$PY" -r "$HERE/requirements.txt"
else "$PY" -m pip install -r "$HERE/requirements.txt"; fi

# Node: Playwright drives the browser that renders the frames (Edge on Windows; else Playwright's Chromium)
( cd "$KIT/tools" && npm install --no-audit --no-fund )
( cd "$KIT" && npm install --no-audit --no-fund )
( cd "$KIT/tools" && npx playwright install chromium ) || echo "note: Playwright Chromium not installed (Edge is used on Windows)"

for t in ffmpeg ffprobe node git; do command -v "$t" >/dev/null 2>&1 || echo "MISSING on PATH: $t"; done
cat <<EOF

ready.
  STICKGUY_KIT=$KIT
  STICKGUY_OUT=$OUT
  python: $PY
Set those two variables in your shell profile if you changed them from the defaults.
ElevenLabs (optional, paid): put ELEVENLABS_API_KEY in the environment or in $KIT/.env (never commit it).
Sound library for the example mix: "$PY" "$HERE/sounds/fetch_sounds.py" --only p99
Check the install: cd "$KIT/projects" && "$PY" "$HERE/scripts/new_from_example.py" smoke-test
EOF
