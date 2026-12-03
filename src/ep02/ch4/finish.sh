#!/bin/bash
# CH.4 마무리: 소리(BGM·효과음·나레이션) 섞기 → 자막·HUD 만들기 → HyperFrames 합성 → 음량 -14 LUFS
# 사용: bash finish.sh <ko|en> <ts.mp4 경로> <결과 파일>
set -e
LANG_=$1; TS=$2; OUT=$3
cd "$(dirname "$0")"
VO=vo; [ "$LANG_" = "en" ] && VO=vo_en
P=proj_$LANG_; mkdir -p $P/assets
cp ../ch3/proj/assets/*.woff2 $P/assets/ 2>/dev/null || true
[ -f $P/hyperframes.json ] || echo '{}' > $P/hyperframes.json
(cd bgm && python3 bgm_ch4.py ../vo/timing.json 3.0)
(cd sfx && python3 sfx_ch4.py ../vo/timing.json)
END=$(python3 -c "import json;d=json.load(open('vo/timing.json'));print(round(d[-1]['end']+2.6+5.0,3))")
ffmpeg -v error -y -i $VO/narration.wav -i bgm/bgm.wav -i sfx/sfx.wav -filter_complex \
 "[0:a]aresample=44100,aformat=channel_layouts=stereo,adelay=2600|2600,apad,asplit=2[nv1][nv2];[1:a]volume=0.9[nb];[nb][nv2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[nd];[2:a]volume=1.0[ns];[nv1][nd][ns]amix=inputs=3:normalize=0:duration=longest,atrim=0:$END[nm]" \
 -map "[nm]" -ar 44100 $P/assets/mix.wav
END_OVERRIDE=$END python3 build_ch4.py $VO/timing.json $P 3.0 $LANG_
cp "$TS" $P/assets/ts.mp4
(cd $P && npx -y hyperframes@0.10.6 render . -o out.mp4 > render.log 2>&1 || (tail -40 render.log; exit 1))
ffmpeg -v error -y -i $P/out.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
