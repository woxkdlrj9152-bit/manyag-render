"""N02 HUD·자막 (script.json의 hook/endq 사용)
사용: python3 build_ch5.py <timing.json> <outdir> <ko|en> <s|l> <END>"""
import json,re,sys
TIM,OUTD,LANG,VER,END=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],float(sys.argv[5])
EN=LANG=="en"
tm=json.load(open(TIM));S={o["i"]:o for o in tm};NS=len(tm);LAST=NS-1
T=lambda i:S[i]["start"]
import os
SC=json.load(open(os.path.join(os.path.dirname(TIM),"script.json")))
HOOK=SC["hook"];ENDQ=SC["endq"];TAG="Vacuum" if EN else "진공"
KEYS=[("청소기가 다가옵니다","청소기 접근","Approaching","#ffb347"),("당기지 않습니다","기압 차","Pressure gap","#7cc4ff"),("밀어 넣습니다","흡입","Sucked in","#ff6b6b"),
("관 속 바람","관 통과","In the tube","#ff6b6b"),("먼지통에","먼지통","Dust bin","#ff6b6b"),("아무 소리도","무음","No sound","#7cc4ff"),("소리를 질러도","무음","No sound","#7cc4ff"),
("부풀긴","몸이 부풂","Swelling","#ffb347"),("얼지도","체온 유지","Still warm","#7cc4ff"),("숨을 참으면","숨 내쉬기","Breathe out","#ff6b6b"),("혀 위의","침이 끓음","Saliva boils","#ff6b6b"),
("정신을 잃기까지","의식 10~15초","10–15 s left","#ff6b6b"),("달라붙기","먼지 뭉침","Dust clumps","#7cc4ff"),("자갈이 바위","자갈 → 바위","Pebbles → rocks","#7cc4ff"),("산처럼","중력","Gravity","#ffb347"),("지구도","행성 탄생","Planet born","#ffb347")]
KO_T=json.load(open(os.path.join(os.path.dirname(TIM),"..","vo","timing.json")))
STK=[];STE=[];COL=[]
for o in KO_T:
    m=next((k for k in KEYS if k[0] in o["text"]),("","","","#ffb347"));STK.append(m[1]);STE.append(m[2]);COL.append(m[3])
MANT={"먼지만큼 작아진 당신에게, 청소기가 다가옵니다.":["먼지만큼 작아진 당신에게","청소기가 다가옵니다"],
"사실 청소기는 당기지 않습니다.":["사실 청소기는","당기지 않습니다"],
"안쪽 공기를 빼면, 바깥 공기가 당신을 밀어 넣습니다.":["안쪽 공기를 빼면","바깥 공기가","당신을 밀어 넣습니다"],
"관 속 바람이 너무 빨라서, 몸이 빙글빙글 돌기만 합니다.":["관 속 바람이 너무 빨라서","몸이 빙글빙글 돌기만 합니다"],
"관을 지나 먼지통에 떨어졌는데… 여기는 우주입니다.":["관을 지나 먼지통에","떨어졌는데…","여기는 우주입니다"],
"아무 소리도 들리지 않습니다. 소리를 실어 나를 공기가 없으니까요.":["아무 소리도 들리지 않습니다","소리를 실어 나를 공기가","없으니까요"],
"소리를 질러도, 아무도 듣지 못합니다.":["소리를 질러도","아무도 듣지 못합니다"],
"몸이 부풀긴 해도 터지진 않습니다. 피부가 생각보다 잘 버티거든요.":["몸이 부풀긴 해도","터지진 않습니다","피부가 생각보다","잘 버티거든요"],
"몸이 바로 얼지도 않습니다. 열을 빼앗아 갈 공기가 없으니까요.":["몸이 바로 얼지도 않습니다","열을 빼앗아 갈 공기가","없으니까요"],
"대신 숨을 참으면 안 됩니다. 폐 속 공기가 부풀어 폐가 찢어질 수 있습니다.":["대신 숨을 참으면 안 됩니다","폐 속 공기가 부풀어","폐가 찢어질 수 있습니다"],
"혀 위의 침이 끓기 시작합니다. 압력이 거의 없으면, 물은 몸의 온도만으로도 끓거든요.":["혀 위의 침이","끓기 시작합니다","압력이 거의 없으면","물은 몸의 온도만으로도","끓거든요"],
"정신을 잃기까지 약 10~15초.":["정신을 잃기까지","약 10~15초"],
"그때, 주변 먼지들이 서로 달라붙기 시작합니다.":["그때, 주변 먼지들이","서로 달라붙기 시작합니다"],
"먼지가 자갈이 되고, 자갈이 바위가 됩니다.":["먼지가 자갈이 되고","자갈이 바위가 됩니다"],
"산처럼 커진 덩어리는, 중력으로 주변을 더 끌어당깁니다.":["산처럼 커진 덩어리는","중력으로 주변을","더 끌어당깁니다"],
"지구도 처음엔 이렇게, 먼지가 뭉쳐서 만들어졌습니다.":["지구도 처음엔 이렇게","먼지가 뭉쳐서","만들어졌습니다"],
"You're the size of a speck of dust. And a vacuum is coming.":["You're the size","of a speck of dust","And a vacuum is coming"],
"A vacuum doesn't actually pull.":["A vacuum doesn't","actually pull"],
"It lowers the air pressure inside, and the air outside pushes you in.":["It lowers the air pressure","inside,","and the air outside","pushes you in"],
"You drop into the dust bin… and you're in space.":["You drop into","the dust bin…","and you're in space"],
"Total silence. There's no air to carry sound.":["Total silence","There's no air","to carry sound"],
"You swell up, but you don't explode. Your skin is stretchier than you think.":["You swell up,","but you don't explode","Your skin is stretchier","than you think"],
"The saliva on your tongue starts to boil. With almost no pressure, water boils at body temperature.":["The saliva on your tongue","starts to boil","With almost no pressure,","water boils","at body temperature"],
"You have about 10 to 15 seconds before you pass out.":["You have about","10 to 15 seconds","before you pass out"],
"Then the dust around you starts sticking together.":["Then the dust around you","starts sticking together"],
"You shoot through the tube, drop into the dust bin… and you're in space.":["You shoot through the tube,","drop into the dust bin…","and you're in space"],
"Total silence. There's no air to carry sound. Scream all you want. No one will hear you.":["Total silence","There's no air","to carry sound","Scream all you want","No one will hear you"],
"Then, all around you, the dust starts sticking together.":["Then, all around you,","the dust starts","sticking together"],
"That's how Earth began too. Dust, clumping together.":["That's how Earth","began too","Dust, clumping together"]}
MAN={}
def chunks(t):
    lim=30 if EN else 15;parts=[p.strip() for p in re.split(r"(?<=[.,?!])\s+",t) if p.strip()];out=[];cur=""
    for p in parts:
        if len(cur)+len(p)+1<=lim: cur=(cur+" "+p).strip(); continue
        if cur: out.append(cur); cur=""
        if len(p)<=lim: cur=p; continue
        line=""
        for w in p.split(" "):
            if len(line)+len(w)+1<=lim: line=(line+" "+w).strip()
            else: out.append(line); line=w
        cur=line
    if cur: out.append(cur)
    return [c.rstrip(".,") if not c.endswith(("?","!")) else c for c in out]
FONTS="""@font-face{font-family:Serif;src:url(assets/noto-serif-kr-korean-400-normal.woff2);font-weight:400}
@font-face{font-family:Serif;src:url(assets/noto-serif-kr-latin-400-normal.woff2);font-weight:400;unicode-range:U+0000-00FF}
@font-face{font-family:Serif;src:url(assets/noto-serif-kr-korean-600-normal.woff2);font-weight:600}
@font-face{font-family:Serif;src:url(assets/noto-serif-kr-latin-600-normal.woff2);font-weight:600;unicode-range:U+0000-00FF}
@font-face{font-family:Sans;src:url(assets/Pretendard-SemiBold.woff2);font-weight:600}"""
H=[f'''<!doctype html><html lang="{'en' if EN else 'ko'}" data-resolution="portrait"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{FONTS}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:#000}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.shotv{{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}}
#topshade{{position:absolute;left:0;right:0;top:0;height:520px;z-index:50;background:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,0))}}
#botshade{{position:absolute;left:0;right:0;bottom:0;height:900px;z-index:50;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.55))}}
#pill{{position:absolute;left:70px;top:250px;z-index:60;font-family:Sans;font-weight:600;font-size:34px;color:#fff;background:rgba(0,0,0,.55);padding:10px 22px 12px;border-radius:14px;text-shadow:0 1px 3px rgba(0,0,0,.6)}}
#pill i{{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:14px;vertical-align:3px;background:#ff4d4d}}
#pill b{{font-weight:600}} #pill em{{font-style:normal;opacity:.55;margin:0 12px}}
#hook{{position:absolute;left:60px;right:60px;top:170px;background:rgba(8,10,18,.62);border-radius:26px;padding:26px 18px 30px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:58px;line-height:1.3;word-break:keep-all;text-shadow:0 3px 6px rgba(0,0,0,.85),0 0 30px rgba(0,0,0,.6)}}
.sub{{position:absolute;left:90px;right:150px;top:1230px;text-align:center;z-index:61;color:#fff;font-family:Serif;font-weight:600;font-size:60px;line-height:1.32;word-break:keep-all;letter-spacing:-.01em;text-shadow:0 2px 3px rgba(0,0,0,.85),0 0 26px rgba(0,0,0,.55);-webkit-text-stroke:7px rgba(0,0,0,.55);paint-order:stroke fill}}
#endq{{position:absolute;left:120px;right:120px;top:300px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:62px;line-height:1.4;text-shadow:0 2px 8px rgba(0,0,0,.9);background:rgba(12,14,20,.62);border-radius:28px;padding:30px 20px 32px;word-break:keep-all;font-size:56px}}
#endq small{{display:block;font-size:46px;font-weight:600;opacity:1;color:#fff;margin-top:16px}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END:.2f}" data-width="1080" data-height="1920">''']
H.append(f'<video id="v0" class="clip shotv" style="z-index:1" src="assets/ts.mp4" data-start="0" data-duration="{END:.3f}" data-media-start="0" data-volume="0.2" muted></video>')
H.append(f'<audio id="mix" src="assets/mix.wav" data-start="0" data-duration="{END:.2f}" data-volume="1"></audio>')
H.append('<div id="topshade"></div><div id="botshade"></div>')
H.append(f'<div id="pill" class="clip" data-start="0" data-duration="{END:.2f}"><i id="dot"></i><b>{TAG}</b><em>·</em><span id="st">{(STE if EN else STK)[0]}</span></div>')
H.append(f'<div id="hook" class="clip" data-start="0" data-duration="2.6">{HOOK}</div>')
for i in range(NS):
    o=S[i];ch=MANT.get(o["text"]) or chunks(o["text"]);tot=sum(len(c) for c in ch);t=o["start"];dur=o["end"]-o["start"]
    for c in ch:
        d=dur*len(c)/tot;H.append(f'<div class="sub clip" data-start="{t:.2f}" data-duration="{d:.2f}">{c}</div>');t+=d
EQ=S[LAST]["end"]+0.25
H.append(f'<div id="endq" class="clip" data-start="{EQ:.2f}" data-duration="{END-EQ:.2f}">{ENDQ}</div>')
H.append('</div><script>const tl=gsap.timeline({paused:true});')
H.append('tl.fromTo("#v0",{scale:1.0},{scale:1.04,duration:'+f'{END:.2f}'+',ease:"none"},0);')
H.append('tl.set("#hook",{opacity:1},0);tl.set("#pill",{opacity:0},0);tl.to("#pill",{opacity:1,duration:.3},2.4);tl.to("#hook",{opacity:0,duration:.35},2.25);')
H.append(f'tl.fromTo("#endq",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.5,ease:"power2.out",immediateRender:false}},{EQ:.2f});')
ST=[[round(T(i),3),(STE if EN else STK)[i],COL[i]] for i in range(NS)]
_b=next((o for o in KO_T if "먼지통에" in o["text"]),None)
if _b: ST.append([round(_b["start"]+(_b["end"]-_b["start"])*.55,3),"Space" if EN else "우주 도착","#7cc4ff"]);ST.sort(key=lambda x:x[0])
H.append("const ST="+json.dumps(ST,ensure_ascii=False)+";")
H.append(f'const pr={{t:0}};tl.to(pr,{{t:{END:.2f},duration:{END:.2f},ease:"none",onUpdate:()=>{{const t=pr.t;let k=0;for(let i=0;i<ST.length;i++)if(t>=ST[i][0]-.05)k=i;const s=document.getElementById("st");if(s.textContent!==ST[k][1])s.textContent=ST[k][1];s.style.color=ST[k][2];document.getElementById("dot").style.background=ST[k][2];}}}},0);')
H.append('window.__timelines["main"]=tl;tl.seek(0);</script></body></html>')
open(OUTD+"/index.html","w").write("\n".join(H))
print("END",round(END,2))
