#!/bin/sh
# Prints the .html files in this folder to public/downloads. Needs Google Chrome on a Mac.
cd "$(dirname "$0")" || exit 1
for page in *.html; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --allow-file-access-from-files --no-pdf-header-footer \
    --user-data-dir="$(mktemp -d)" --print-to-pdf="$PWD/../../public/downloads/${page%.html}.pdf" "file://$PWD/$page" 2>/dev/null
done
