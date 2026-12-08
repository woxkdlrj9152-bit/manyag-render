#!/bin/bash
# CH.5 마무리: 소리 섞기(나레이션 0초 시작) → HUD·자막 → HyperFrames 합성 → -14 LUFS / 48kHz
# 사용: bash finish.sh <ko|en> <ts.mp4> <결과 파일> <s|l>
set -e
LANG_=$1; TS=$2; OUT=$3; VER=${4:-s}
cd "$(dirname "$0")"
if [ "$VER" = "s" ]; then VB=../ch5s; TAIL=3.4; else VB=.; TAIL=4.2; fi
VO=$VB/vo; [ "$LANG_" = "en" ] && VO=$VB/vo_en
P=proj_${LANG_}_$VER; mkdir -p $P/assets
cp ../ch3/proj/assets/*.woff2 $P/assets/ 2>/dev/null || true
[ -f $P/hyperframes.json ] || echo '{}' > $P/hyperframes.json
(cd bgm && python3 bgm_ch5.py ../$VB/vo/timing.json $TAIL)
(cd sfx && python3 sfx_ch5.py ../$VB/vo/timing.json $TAIL)
END=$(python3 -c "import json;d=json.load(open('$VB/vo/timing.json'));print(round(d[-1]['end']+$TAIL,3))")
ffmpeg -v error -y -i $VO/narration.wav -i bgm/bgm.wav -i sfx/sfx.wav -filter_complex \
 "[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,asplit=2[nv1][nv2];[1:a]volume=0.9[nb];[nb][nv2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[nd];[2:a]volume=1.0[ns];[nv1][nd][ns]amix=inputs=3:normalize=0:duration=longest,atrim=0:$END[nm]" \
 -map "[nm]" -ar 44100 $P/assets/mix.wav
python3 build_ch5.py $VO/timing.json $P $LANG_ $VER $END
cp "$TS" $P/assets/ts.mp4
(cd $P && /home/claude/ai-video-editor/node_modules/.bin/hyperframes render . -o out.mp4 --workers 1 ${HFX:-} > render.log 2>&1 || (tail -40 render.log; exit 1))
ffmpeg -v error -y -i $P/out.mp4 -c:v libx264 -preset medium -profile:v high -level 4.2 -b:v 12M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-2.2:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
