#!/usr/bin/env bash
# Builds the full demo video: narration -> music -> screen recording -> final mix.
# Output: demo/output/ai-marketing-suite-demo.mp4 (+ .srt captions)
set -euo pipefail
DEMO="$(cd "$(dirname "$0")/.." && pwd)"
PY="$DEMO/.venv/bin/python"; [ -x "$PY" ] || PY=python3
PORT="${DEMO_PORT:-4173}"

"$PY" "$DEMO/scripts/voiceover.py" "$@"

DEMO_PORT="$PORT" DEMO_SPEED="${DEMO_SPEED:-1.15}" node "$DEMO/mock-api/server.mjs" &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1

node "$DEMO/scripts/record.mjs" --base="http://localhost:$PORT"
LENGTH=$(node -e "console.log(Math.ceil(require('$DEMO/output/timeline.json').total + 5))")
"$PY" "$DEMO/scripts/music.py" --seconds "$LENGTH"
node "$DEMO/scripts/thumbnails.mjs" --base="http://localhost:$PORT"
"$PY" "$DEMO/scripts/assemble.py" ${MUSIC:+--music "$MUSIC"}
