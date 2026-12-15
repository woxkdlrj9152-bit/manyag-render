#!/bin/bash
# N02 마무리: 소리 섞기 → HUD·자막 → HyperFrames 합성 → 12Mbps / -14 LUFS / 48kHz
# 사용: bash finish.sh <ko|en> <ts.mp4> <결과 파일> <s|l>
set -e
LANG_=$1; TS=$2; OUT=$3; VER=${4:-s}
cd "$(dirname "$0")"
if [ "$VER" = "s" ]; then VB=.; TAIL=3.0; else VB=../N02L; TAIL=3.4; fi
VO=$VB/vo; [ "$LANG_" = "en" ] && VO=$VB/vo_en
P=proj_${LANG_}_$VER; mkdir -p $P/assets
cp fonts/*.woff2 $P/assets/
[ -f $P/hyperframes.json ] || echo '{}' > $P/hyperframes.json
(cd bgm && python3 bgm_n2.py ../$VB/vo/timing.json $TAIL)
(cd sfx && python3 sfx_n2.py ../$VB/vo/timing.json $TAIL)
END=$(python3 -c "import json;d=json.load(open('$VB/vo/timing.json'));print(round(d[-1]['end']+$TAIL,3))")
VG=0; [ "$LANG_" = "en" ] && VG=6.3
ffmpeg -v error -y -i $VO/narration.wav -i bgm/bgm.wav -i sfx/sfx.wav -filter_complex \
 "[0:a]aresample=44100,aformat=channel_layouts=stereo,volume=${VG}dB,apad,asplit=2[nv1][nv2];[1:a]volume=0.34[nb];[2:a]volume=0.62[ns];[nb][ns]amix=inputs=2:normalize=0[bs];[bs][nv2]sidechaincompress=threshold=0.02:ratio=2.2:attack=60:release=1800:makeup=1[nd];[nv1][nd]amix=inputs=2:normalize=0:duration=longest,atrim=0:$END,afade=t=out:st=$(python3 -c "print($END-.35)"):d=0.35[nm]" \
 -map "[nm]" -ar 44100 $P/assets/mix.wav
python3 build_n2.py $VO/timing.json $P $LANG_ $VER $END
cp "$TS" $P/assets/ts.mp4
HF=${HF:-npx -y hyperframes@0.10.6}
(cd $P && $HF render . -o out.mp4 ${HFX:-} > render.log 2>&1 || (tail -40 render.log; exit 1))
ffmpeg -v error -y -i $P/out.mp4 -c:v libx264 -preset medium -profile:v high -level 4.2 -b:v 12M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-2.2:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
