#!/bin/sh
# Maakt de PNG's van de schema's (vereist Google Chrome).
cd "$(dirname "$0")" && python3 maak_schemas.py || exit 1
for n in schema-voorstel schema-nu schema-nieuw; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=2340,1000 --screenshot="$PWD/$n.png" "file://$PWD/$n.html" >/dev/null 2>&1
done
rm -f schema-*.html
ls -la *.png
