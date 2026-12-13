#!/usr/bin/env bash
# One-time setup for the demo video toolchain. Everything runs locally; no paid APIs.
set -euo pipefail
DEMO="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$DEMO/.." && pwd)"

echo "1/4  Python environment for Kokoro TTS, music, and mixing"
python3 -m venv "$DEMO/.venv"
"$DEMO/.venv/bin/pip" install -q --upgrade pip
"$DEMO/.venv/bin/pip" install -q -r "$DEMO/requirements.txt"

echo "2/4  Kokoro model files (~350 MB, Apache-2.0) from the kokoro-onnx GitHub release"
mkdir -p "$DEMO/models"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "$DEMO/models/$f" ] || curl -fL --retry 3 -o "$DEMO/models/$f" \
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done

echo "3/4  Playwright (uses your installed Chromium; run 'npx playwright install chromium' if missing)"
npm --prefix "$DEMO" install --no-audit --no-fund

echo "4/4  Build the web app in demo mode (API served by the mock server)"
npm --prefix "$REPO/web-app/frontend" ci --no-audit --no-fund
VITE_API_URL=/api/v1 npm --prefix "$REPO/web-app/frontend" run build

command -v ffmpeg >/dev/null || echo "!! ffmpeg is not installed. macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg"
echo "Setup complete. Next: bash demo/scripts/make-video.sh"
