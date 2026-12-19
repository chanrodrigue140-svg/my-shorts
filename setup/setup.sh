#!/usr/bin/env bash
# setup.sh — tools for the phone pack (runs in a Claude cloud session: Linux, no graphics card needed).
#   bash setup/setup.sh            check only (changes nothing)
#   bash setup/setup.sh --install  install what is missing
# Needs internet the first time: npm, PyPI, the Remotion headless browser, the Whisper model (Hugging Face).
cd "$(dirname "$0")/.."
INSTALL=0; [ "$1" = "--install" ] && INSTALL=1
miss=0
ok()   { echo "OK       $1"; }
bad()  { echo "MISSING  $1"; miss=1; }

command -v node >/dev/null && ok "Node.js $(node -v)" || bad "Node.js (runs the video engine)"
command -v python3 >/dev/null && ok "Python $(python3 -V 2>&1 | cut -d' ' -f2)" || bad "Python 3 (voice and checking tools)"
command -v ffmpeg >/dev/null && ok "FFmpeg" || bad "FFmpeg (sound and video files)"
[ -d engine/node_modules/remotion ] && ok "Engine packages" || bad "Engine packages (three.js, Remotion)"
python3 -c "import numpy, cv2, PIL, faster_whisper" 2>/dev/null && ok "Python tools + Whisper" || bad "Python tools + Whisper (voice timing, checks)"

if [ $INSTALL = 1 ]; then
  command -v ffmpeg >/dev/null || { (sudo -n true 2>/dev/null && sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) || apt-get install -y -qq ffmpeg; }
  [ -d engine/node_modules/remotion ] || (cd engine && npm ci --no-audit --no-fund)
  python3 -c "import numpy, cv2, PIL, faster_whisper" 2>/dev/null || python3 -m pip install -q -r setup/requirements.txt || python3 -m pip install -q --break-system-packages -r setup/requirements.txt
  (cd engine && npx remotion browser ensure)
  echo "--- after install:"; exec bash "$0"
fi
[ $miss = 0 ] && echo "ALL TOOLS READY" || exit 1
