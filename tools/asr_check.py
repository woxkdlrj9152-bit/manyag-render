"""녹음 발음 검사: 문장 파일(f{i}.wav)을 받아쓰기해서 대본과 비교.
사용: python3 tools/asr_check.py <vo폴더> <ko|en> >> 보고서
유사도 0.75 미만이면 '확인 필요'로 표시 (숫자 표기 차이는 보정)."""
import json,sys,re,difflib,subprocess
import numpy as np
from faster_whisper import WhisperModel
d,lang=sys.argv[1:3];S=json.load(open(d+"/script.json"));T=S["tts"]
m=WhisperModel("small",device="cpu",compute_type="int8")
K={"0":"영","1":"일","2":"이","3":"삼","4":"사","5":"오","6":"육","7":"칠","8":"팔","9":"구"}
def ko_num(s):
    def f(mo):
        n=int(mo.group());u=["","십","백","천"];out="";ds=str(n)
        for k,c in enumerate(ds):
            p=len(ds)-1-k
            if c=="0":continue
            out+=("" if (c=="1" and p>0) else K[c])+u[p]
        return out or "영"
    return re.sub(r"\d+",f,s)
def norm(s):
    s=s.lower()
    if lang=="ko": s=ko_num(s);return re.sub(r"[^가-힣]","",s)
    return re.sub(r"[^a-z0-9 ]","",s)
print(f"## {d} ({lang})");bad=0
for i,t in enumerate(T):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{d}/f{i}.wav","-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.float32)
    seg,_=m.transcribe(a,language=lang,beam_size=5);h="".join(x.text for x in seg).strip()
    r=difflib.SequenceMatcher(None,norm(t),norm(h)).ratio();flag="" if r>=0.75 else "  ← 확인 필요"
    bad+=r<0.75;print(f"- {i} [{r:.2f}] 대본: {t}\n  들림: {h}{flag}")
print(f"확인 필요 {bad}건\n")
