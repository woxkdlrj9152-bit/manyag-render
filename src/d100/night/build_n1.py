"""만약 단편 HUD·자막 (script.json의 hook/endq 사용)
사용: python3 build_ch5.py <timing.json> <outdir> <ko|en> <s|l> <END>"""
import json,re,sys
TIM,OUTD,LANG,VER,END=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],float(sys.argv[5])
EN=LANG=="en"
tm=json.load(open(TIM));S={o["i"]:o for o in tm};NS=len(tm);LAST=NS-1
T=lambda i:S[i]["start"]
import os
SC=json.load(open(os.path.join(os.path.dirname(TIM),"script.json")))
HOOK=SC["hook"];ENDQ=SC["endq"];TAG="3cm"
KEYS=[("눈을 떠","기상","Waking up","#ffb347"),("침대 밑","밤이 온다","Night falls","#7cc4ff"),("먼지 뭉치","침대 밑","Under the bed","#7cc4ff"),
("몸이 작아지면","체온 손실","Losing heat","#ff6b6b"),("몸집에 비해","체온 손실","Losing heat","#ff6b6b"),("찬 공기","바닥 냉기","Cold floor","#ff6b6b"),
("생쥐","둥지의 원리","Why nests work","#7cc4ff"),("당신 몸의 열","체온 손실","Losing heat","#ff6b6b"),("오늘 밤 잘 곳","잠자리 선택","Pick a bed","#ffb347"),
("당신이라면","선택의 순간","Decision","#ffb347"),("정답은","양말 속","Inside the sock","#7cc4ff"),("휴지는","휴지 = 냉기","Tissue = cold","#ff6b6b"),
("캠핑","바닥 단열","Insulation","#7cc4ff"),("깊숙이","웅크리기","Curl up","#7cc4ff"),("온기가","생존","Survived","#7cc4ff")]
KO_T=json.load(open(os.path.join(os.path.dirname(TIM),"..","vo","timing.json")))
STK=[];STE=[];COL=[]
for o in KO_T:
    m=next((k for k in KEYS if k[0] in o["text"]),("","","","#ffb347"));STK.append(m[1]);STE.append(m[2]);COL.append(m[3])
MANT={"게다가 찬 공기는 아래로 내려옵니다. 바닥이 방에서 가장 춥습니다.":["게다가 찬 공기는","아래로 내려옵니다","바닥이 방에서","가장 춥습니다"],
"양말 깊숙이 들어가 몸을 웅크리세요.":["양말 깊숙이 들어가","몸을 웅크리세요"],
"몸집에 비해 겉넓이가 넓어지기 때문입니다.":["몸집에 비해","겉넓이가 넓어지기 때문입니다"],
"당신이라면 어디서 자겠습니까?":["당신이라면","어디서 자겠습니까?"],
"휴지는 얇아서, 바닥의 냉기가 그대로 올라옵니다.":["휴지는 얇아서","바닥의 냉기가","그대로 올라옵니다"],
"먼지 뭉치는 바위만 하고, 바닥은 얼음처럼 차갑습니다.":["먼지 뭉치는 바위만 하고","바닥은 얼음처럼 차갑습니다"],
"생쥐 같은 작은 동물이 꼭 둥지를 만드는 것도, 같은 이유입니다.":["생쥐 같은 작은 동물이","꼭 둥지를 만드는 것도","같은 이유입니다"],
"당신 몸의 열은, 지금 이 순간에도 바닥으로 빠져나가고 있습니다.":["당신 몸의 열은","지금 이 순간에도","바닥으로 빠져나가고 있습니다"],
"캠핑할 때 바닥에 매트부터 까는 것도, 땅이 몸의 열을 빼앗기 때문입니다.":["캠핑할 때 바닥에","매트부터 까는 것도","땅이 몸의 열을","빼앗기 때문입니다"],
"웅크리면 바깥에 닿는 면이 줄어듭니다. 양말 깊숙이 들어가 몸을 말아 주세요.":["웅크리면","바깥에 닿는 면이 줄어듭니다","양말 깊숙이 들어가","몸을 말아 주세요"],
"양말 속 온기가 조금씩 차오릅니다. 당신은 첫 밤을 버텨 냅니다.":["양말 속 온기가","조금씩 차오릅니다","당신은 첫 밤을","버텨 냅니다"]}
MANT.update({"Because your body has a lot of surface for its size.":["Because your body","has a lot of surface","for its size"],"You wake up, and you are three centimeters tall.":["You wake up,","and you are","three centimeters tall"],
"A tiny body loses heat much faster.":["A tiny body","loses heat much faster"],
"And cold air sinks. The floor is the coldest spot in the room.":["And cold air sinks","The floor is","the coldest spot in the room"],
"A tissue is too thin. The cold from the floor comes right through.":["A tissue is too thin","The cold from the floor","comes right through"],
"Two places to sleep tonight. A single tissue, or a sock someone left behind.":["Two places to sleep tonight","A single tissue,","or a sock","someone left behind"],
"Crawl deep inside and curl up.":["Crawl deep inside","and curl up"],
"Dust balls are the size of boulders, and the floor is ice cold.":["Dust balls are the size","of boulders,","and the floor is ice cold"],
"That's why tiny animals like mice always build nests.":["That's why tiny animals","like mice","always build nests"],
"Right now, your body heat is draining into the floor.":["Right now,","your body heat is draining","into the floor"],
"It's why campers lay down a pad first. The ground steals your body heat.":["It's why campers","lay down a pad first","The ground steals","your body heat"],
"Curling up shrinks the surface touching the cold. Crawl deep inside and curl up.":["Curling up shrinks","the surface touching the cold","Crawl deep inside","and curl up"],
"Slowly, the sock warms up. You make it through your first night.":["Slowly,","the sock warms up","You make it through","your first night"]})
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
#hook{{position:absolute;left:70px;right:70px;top:360px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:76px;line-height:1.3;word-break:keep-all;text-shadow:0 3px 6px rgba(0,0,0,.85),0 0 30px rgba(0,0,0,.6)}}
.sub{{position:absolute;left:90px;right:150px;top:1230px;text-align:center;z-index:61;color:#fff;font-family:Serif;font-weight:600;font-size:60px;line-height:1.32;word-break:keep-all;letter-spacing:-.01em;text-shadow:0 2px 3px rgba(0,0,0,.85),0 0 26px rgba(0,0,0,.55);-webkit-text-stroke:7px rgba(0,0,0,.55);paint-order:stroke fill}}
#endq{{position:absolute;left:90px;right:150px;top:1130px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:62px;line-height:1.4;text-shadow:0 2px 8px rgba(0,0,0,.9);background:rgba(12,14,20,.62);border-radius:28px;padding:30px 20px 32px;word-break:keep-all;font-size:56px}}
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
H.append('tl.fromTo("#hook",{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.25,ease:"power2.out"},0);tl.to("#hook",{opacity:0,duration:.35},2.25);')
H.append(f'tl.fromTo("#endq",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.5,ease:"power2.out",immediateRender:false}},{EQ:.2f});')
ST=[[round(T(i),3),(STE if EN else STK)[i],COL[i]] for i in range(NS)]
H.append("const ST="+json.dumps(ST,ensure_ascii=False)+";")
H.append(f'const pr={{t:0}};tl.to(pr,{{t:{END:.2f},duration:{END:.2f},ease:"none",onUpdate:()=>{{const t=pr.t;let k=0;for(let i=0;i<ST.length;i++)if(t>=ST[i][0]-.05)k=i;const s=document.getElementById("st");if(s.textContent!==ST[k][1])s.textContent=ST[k][1];s.style.color=ST[k][2];document.getElementById("dot").style.background=ST[k][2];}}}},0);')
H.append('window.__timelines["main"]=tl;tl.seek(0);</script></body></html>')
open(OUTD+"/index.html","w").write("\n".join(H))
print("END",round(END,2))
