#!/bin/bash
# 릴리스 'assets'에서 공통 자료 + 에피소드 zip을 받아 $W에 풉니다.
set -e
mkdir -p "$W" dl
gh release download assets -p "bk_brand_assets.zip" -p "$1" -D dl --clobber
for z in dl/*.zip; do unzip -q -o "$z" -d "$W"; done
# 저장소의 최신 코드(src/)를 덮어씀
[ -d src ] && cp -a src/. "$W"/

# Higgsfield 작업 공간 경로(/home/user/...)로 된 링크를 $W 기준으로 다시 연결
find "$W" -type l | while read -r l; do
  t=$(readlink "$l")
    case "$t" in
        /home/user/*)
              nt="$W/${t#/home/user/}"
                    if [ -e "$nt" ]; then ln -sfn "$nt" "$l"; echo "relinked: $l -> $nt"
                          else echo "WARN: target missing for $l ($t)"; fi ;;
                            esac
                            done

                            # 확인: 캐릭터 파일이 보이는지
                            ls "$W"/ep02/*/ts/char/fbx 2>/dev/null | head -3 || true
                            ls "$W"
                            
