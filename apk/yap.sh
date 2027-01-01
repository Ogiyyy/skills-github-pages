#!/bin/bash
# Kullanım: SDK_BT=<build-tools> SDK_JAR=<android.jar> ANAHTAR=<keystore> SIFRE=<şifre> ./yap.sh cikti.apk
set -euo pipefail
B=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); mkdir -p "$W/assets" "$W/sinif" "$W/dex" "$W/uret"
find "$B/../futbol-kariyeri" -maxdepth 1 -type f -exec cp {} "$W/assets/" \;; cp "$B"/yazi/* "$W/assets/"
sed -i 's#<link rel="stylesheet" href="https://fonts[^>]*>#<link rel="stylesheet" href="yazi.css">#' "$W/assets/index.html"
if grep -rn 'fonts.googleapis' "$W/assets"; then echo "uzak yazı tipi kaldı"; exit 1; fi
"$SDK_BT/aapt2" compile --dir "$B/res" -o "$W/res.zip"
"$SDK_BT/aapt2" link -I "$SDK_JAR" --manifest "$B/AndroidManifest.xml" -A "$W/assets" --java "$W/uret" -o "$W/a.apk" "$W/res.zip"
javac -nowarn --release 11 -cp "$SDK_JAR" -d "$W/sinif" $(find "$B/src" "$W/uret" -name '*.java')
"$SDK_BT/d8" --min-api 26 --lib "$SDK_JAR" --output "$W/dex" $(find "$W/sinif" -name '*.class')
(cd "$W/dex" && zip -q "$W/a.apk" classes.dex)
"$SDK_BT/zipalign" -f 4 "$W/a.apk" "$W/b.apk"
"$SDK_BT/apksigner" sign --ks "$ANAHTAR" --ks-pass "env:SIFRE" --out "$1" "$W/b.apk"
rm -rf "$W"
