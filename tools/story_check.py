"""story.json 규격 검사. 실패 항목이 하나라도 있으면 exit 1.
사용: python3 tools/story_check.py factory/stories/<ID>/story.json [--audio]
--audio: 녹음 후 timing.json으로 실제 길이까지 검사."""
import json,sys,re,os
P=sys.argv[1];S=json.load(open(P));A="--audio" in sys.argv;R=os.path.dirname(os.path.abspath(__file__))+"/.."
bad=[];warn=[]
KO_RATE=6.1;EN_RATE=4.0;GAP=0.35
BAN_KO=["충격","소름","역대급","꼭 끝까지","미쳤다","레전드","실화"];BAN_EN=["shocking","insane","you won't believe","must watch","mind-blowing"]
for k in ["id","title_ko","title_en","hook_ko","hook_en","end_ko","end_en","lines","facts","scene"]:
    if k not in S: bad.append(f"필드 없음: {k}")
if bad: print("\n".join("✗ "+b for b in bad));sys.exit(1)
L=S["lines"];short=[l for l in L if not l.get("long_only")]
hc=lambda s:len(re.sub(r"[^가-힣0-9]","",s))
for i,l in enumerate(L):
    for f in ["ko","en"]:
        if not l.get(f): bad.append(f"{i}번 줄 {f} 비어 있음")
    ko=l.get("ko","");kt=l.get("ko_tts") or ko;en=l.get("en","")
    for b in BAN_KO:
        if b in ko: bad.append(f"{i}번 금지어 '{b}'")
    for b in BAN_EN:
        if b in en.lower(): bad.append(f"{i}번 금지어 '{b}'")
    if re.search(r"[0-9]",kt): bad.append(f"{i}번 KO 녹음 문장에 숫자(한글로): {kt}")
    d=hc(kt)/KO_RATE
    if d>7.0: bad.append(f"{i}번 KO 문장이 너무 김 (약 {d:.1f}초, 7초 이하로 나누기)")
    ew=len((l.get('en_tts') or en).split());ed=ew/EN_RATE
    if ed>d*1.3+0.6: warn.append(f"{i}번 EN이 KO 구간보다 김 (EN {ed:.1f}초 / KO {d:.1f}초) → 줄이기")
for h in ["hook_ko","hook_en"]:
    if S[h].count("<br>")>1: bad.append(f"{h}는 2줄 이하")
est=lambda ls:sum(hc(l.get('ko_tts') or l['ko'])/KO_RATE for l in ls)+GAP*(len(ls)-1)+0.15
es,el=est(short),est(L)
print(f"예상 길이: 짧은판 {es:.1f}초(+끝 3.4) / 긴판 {el:.1f}초(+끝 4.2)")
if not 31<=es<=42: bad.append(f"짧은판 나레이션 예상 {es:.1f}초 → 31~42초로 (완성 약 35~45초)")
if el<58: bad.append(f"긴판 나레이션 예상 {el:.1f}초 → 58초 이상 (완성 61초 이상)")
F=S["facts"]
if len(F)<3: bad.append("사실 근거 3개 이상 필요")
for j,f in enumerate(F):
    if not str(f.get("source","")).startswith("http"): bad.append(f"근거 {j}: 출처 URL 없음")
    if not f.get("claim"): bad.append(f"근거 {j}: 주장 없음")
if A:
    ID=S["id"]
    for d,lo,hi in [(f"src/s/{ID}/vo",31,42),(f"src/s/{ID}L/vo",58,999),(f"src/s/{ID}/vo_en",0,999)]:
        t=R+"/"+d+"/timing.json"
        if not os.path.exists(t): bad.append(f"녹음 없음: {d}");continue
        T=json.load(open(t));end=T[-1]["end"]
        print(f"실측 {d}: 나레이션 끝 {end:.2f}초")
        if not lo<=end<=hi: bad.append(f"{d} 길이 {end:.1f}초 (허용 {lo}~{hi})")
        if d.endswith("vo_en"):
            for a,b in zip(T,T[1:]):
                if a["end"]>b["start"]-0.05: bad.append(f"EN {a['i']}번이 다음 문장과 겹침")
for x in warn: print("△",x)
for x in bad: print("✗",x)
print("통과" if not bad else f"실패 {len(bad)}건");sys.exit(1 if bad else 0)
