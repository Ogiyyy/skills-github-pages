#!/bin/bash
# npm i three esbuild kurulu bir klasörü MODUL ile verin
set -e
cd "$(dirname "$0")"
NODE_PATH="$MODUL" "$MODUL/.bin/esbuild" sahne3d.js --bundle --minify --format=iife --target=es2020 --charset=utf8 --legal-comments=eof --outfile=../sahne3d.js
