#!/bin/sh
# Prints the resume page to public/dattatray-dagale-resume.pdf. Needs Google Chrome on a Mac.
cd "$(dirname "$0")/../.." || exit 1
npm run build >/dev/null || exit 1
python3 -m http.server 4399 --bind 127.0.0.1 --directory dist >/dev/null 2>&1 & server=$!
trap 'kill $server' EXIT
until curl -sfo /dev/null http://127.0.0.1:4399/resume/; do kill -0 $server || exit 1; sleep .3; done
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-pdf-header-footer --user-data-dir="$(mktemp -d)" \
  --virtual-time-budget=4000 --print-to-pdf="$PWD/public/dattatray-dagale-resume.pdf" http://127.0.0.1:4399/resume/ 2>/dev/null
