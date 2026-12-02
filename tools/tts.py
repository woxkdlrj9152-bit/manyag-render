"""ElevenLabs 녹음 (GitHub Actions에서 Secrets의 ELEVENLABS_API_KEY 사용).
사용: python3 tools/tts.py <script.json> <출력폴더> <voice_id>
이미 있는 s{i}.mp3는 건너뜀. 키는 출력하거나 파일에 쓰지 않음."""
import json,sys,os,urllib.request
sc,od,vid=sys.argv[1:4];key=os.environ['ELEVENLABS_API_KEY'];d=json.load(open(sc))
for i,t in enumerate(d['tts']):
    f=f"{od}/s{i}.mp3"
    if os.path.exists(f) and os.path.getsize(f)>1000: print(i,'skip');continue
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128",
        data=json.dumps({"text":t,"model_id":"eleven_multilingual_v2"}).encode(),
        headers={"xi-api-key":key,"Content-Type":"application/json"},method="POST")
    with urllib.request.urlopen(req,timeout=120) as r: open(f,'wb').write(r.read())
    print(i,'ok',os.path.getsize(f))
