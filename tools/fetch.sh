#!/bin/bash
# 릴리스 'assets'에서 공통 자료 + 에피소드 zip을 받아 $W에 풉니다.
set -e
mkdir -p "$W" dl
gh release download assets -p "bk_brand_assets.zip" -p "$1" -D dl --clobber
for z in dl/*.zip; do unzip -q -o "$z" -d "$W"; done
ls "$W"
