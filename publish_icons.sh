#!/bin/sh
# 公開先（gh-pages のチェックアウト）の直下に、ホーム画面用のアイコンと manifest を置く。使い方: sh publish_icons.sh <gh-pagesのフォルダ>
set -e; D="$1"; [ -d "$D" ] || { echo "使い方: sh publish_icons.sh <gh-pagesのフォルダ>"; exit 1; }
for f in manifest.webmanifest icon-192.png icon-512.png icon-maskable-192.png icon-maskable-512.png apple-touch-icon.png favicon.ico favicon-32.png favicon-16.png icon.svg; do cp "$(dirname "$0")/icons/$f" "$D/$f"; done
# 検索エンジン向け（robots.txt とゲーム本体の sitemap.xml）
cp "$(dirname "$0")/webroot/robots.txt" "$(dirname "$0")/webroot/sitemap.xml" "$D/"
# Android アプリとサイトの結びつけ（android/make_assetlinks.js で作ったときだけ）
if [ -f "$(dirname "$0")/webroot/.well-known/assetlinks.json" ]; then mkdir -p "$D/.well-known"; cp "$(dirname "$0")/webroot/.well-known/assetlinks.json" "$D/.well-known/"; fi
# 大きなデータを assets/ に分け、端末に保存する仕組み（sw.js）を置く
node "$(dirname "$0")/split_assets.js" "$D"
cp "$(dirname "$0")/sw.js" "$D/sw.js"
# 開いたままの人に新しい版を知らせるための番号（patch148 が読む）
V=$(sed -n "s/.*const GAME_VERSION *= *[\"']\([0-9.]*\)[\"'].*/\1/p" "$D/index.html" | head -1)
[ -n "$V" ] || { echo "index.html の版が読めません"; exit 1; }
B=$(sed -n "s/.*window.__BUILD = '\([0-9a-f]*\)'.*/\1/p" "$D/index.html" | head -1)
# 以前 2.4.1 を開いた端末にも更新が届くように、この番号は 2.4.1 より下げない（画面の版とは別。中身が同じかは build で比べる）
V=$(printf '%s\n2.4.1\n' "$V" | sort -V | tail -1)
printf '{"version":"%s","build":"%s"}\n' "$V" "$B" > "$D/version.json"
