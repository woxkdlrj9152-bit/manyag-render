#!/bin/bash
# usage: tts.sh script.json outdir voice_id
python3 - "$1" "$2" "$3" <<'PY'
import json,sys,subprocess,os
sc,od,vid=sys.argv[1:4];d=json.load(open(sc));key=open('/home/user/.elkey').read().strip()
for i,t in enumerate(d['tts']):
    f=f"{od}/s{i}.mp3"
    if os.path.exists(f) and os.path.getsize(f)>1000: continue
    body=json.dumps({"text":t,"model_id":"eleven_multilingual_v2"})
    r=subprocess.run(["curl","-s","-o",f,"-w","%{http_code}","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128","-H",f"xi-api-key: {key}","-H","Content-Type: application/json","--data",body],capture_output=True,text=True)
    print(i,r.stdout)
PY
