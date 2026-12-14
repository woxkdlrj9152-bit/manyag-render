"""N02 비트: 문장 시작(T)·끝(E)·키워드 시각(K). 사용: python3 gen_beats.py <timing.json> <out.js> <tail>"""
import json,sys
src,out,tail=sys.argv[1],sys.argv[2],float(sys.argv[3])
t=json.load(open(src))
keys={"come":"청소기가 다가옵니다","pull":"당기지 않습니다","push":"밀어 넣습니다","tube":"관 속 바람","bin":"먼지통에","silent":"아무 소리도","scream":"소리를 질러도",
"swell":"부풀긴","freeze":"얼지도","breath":"숨을 참으면","saliva":"혀 위의","clock":"정신을 잃기까지","stick":"달라붙기","rock":"자갈이 바위","grav":"산처럼","earth":"지구도"}
K={}
for k,s in keys.items():
    for o in t:
        if s in o["text"]:K[k]=o["start"];break
END=round(t[-1]["end"]+tail,3)
open(out,"w").write("window.BEATS="+json.dumps({"T":[o["start"] for o in t],"E":[o["end"] for o in t],"K":K,"END":END})+";")
print(len(K),"keys",END)
