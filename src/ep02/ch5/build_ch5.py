"""CH.5 HUD·자막 (형식 개편: 0초 훅, 최소 HUD)
사용: python3 build_ch5.py <timing.json> <outdir> <ko|en> <s|l> <END>"""
import json,re,sys
TIM,OUTD,LANG,VER,END=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],float(sys.argv[5])
EN=LANG=="en"
tm=json.load(open(TIM));S={o["i"]:o for o in tm};NS=len(tm);LAST=NS-1
T=lambda i:S[i]["start"]
HOOK={"ko":"만약 3cm인 채로<br>로봇청소기를 만난다면?","en":"What if you met a<br>robot vacuum at 3cm tall?"}[LANG]
ENDQ={"ko":"벽으로 도망? 위로 올라간다?<small>당신이라면 어떻게 하겠습니까?</small>","en":"Run along the wall? Or climb up?<small>What would you do?</small>"}[LANG]
TAG={"ko":"3cm","en":"3cm"}[LANG]
STK=["기계음 접근","회전 솔","벽 따라 접근","벽 = 위험","선택의 순간","높은 곳으로","멀티탭 위","충돌","바닥 높이","청소 완료","충전 복귀","배고픔"]
STE=["Machine approaching","Spinning brush","Hugging the wall","Wall = danger","Decision","Go high","On the power strip","Impact","Floor level","All clean","Back to charge","Hungry"]
COL=["#ff6b6b","#ffb347","#ff6b6b","#ff6b6b","#ffb347","#7cc4ff","#7cc4ff","#ff6b6b","#ffb347","#7cc4ff","#7cc4ff","#ffb347"]
MAN={("ko","s"):{0:["로봇청소기가 다가옵니다","지금 당신의 키는","3cm입니다"],1:["옆에 달린 솔이","빙글빙글 돌며","부스러기를 쓸어 담습니다"],2:["그리고 이 기계는","벽을 따라","바짝 붙어서 옵니다"],
 3:["방금 당신을 지켜 준 벽이","가장 위험한 길이","됐습니다"],4:["벽을 따라 도망칠까요?","높은 곳으로 올라갈까요?"],5:["정답은 높은 곳","로봇청소기가 넘는 턱은","대부분 2cm 안팎입니다"],
 6:["바닥의 멀티탭 위로","올라가세요"],7:["덜컹!","부딪힐 때마다 흔들립니다","엎드려서","꽉 붙잡으세요"],8:["바닥에 엎드렸다면","그대로 밟고","넘어갔을 겁니다"],
 9:["지나간 자리엔","부스러기 하나","남지 않았습니다"],10:["로봇청소기가","충전하러 돌아갑니다"],11:["그런데","배가 고파집니다"]},
("en","s"):{0:["A robot vacuum is coming","And you're only","3 cm tall"],1:["Its side brush spins","round and round,","sweeping up every crumb"],2:["And this machine","hugs the wall as it moves"],
 3:["The wall that just saved you","is now the most","dangerous path"],4:["Run along the wall,","or climb somewhere high?"],5:["The answer is high ground","Most robot vacuums only","climb bumps of about 2 cm"],
 6:["Climb onto the power strip","on the floor"],7:["Bang! Every hit","makes it shake","Lie flat and hold on tight"],8:["If you'd lain flat on the floor,","it would have rolled","right over you"],
 9:["Where it passed,","not a single crumb is left"],10:["The robot vacuum","heads back to charge"],11:["But now,","you're getting hungry"]},
("ko","l"):{0:["기계음의 정체는","로봇청소기입니다","지금 당신에게는","움직이는 건물입니다"],1:["옆에 달린 솔이","빙글빙글 돌며","바닥의 먼지와 부스러기를","쓸어 모읍니다"],
 2:["그리고 로봇청소기는","벽과 모서리를 따라","바짝 붙어 청소합니다"],3:["방금 당신을 지켜 준 벽이","이번에는","가장 위험한 길입니다"],
 4:["여기서 선택해야 합니다","벽을 따라 도망칠까요?","높은 곳으로 올라갈까요?"],5:["정답은 높은 곳입니다","로봇청소기가 넘는 턱은","대부분 2cm 안팎입니다"],
 6:["바닥에 놓인","멀티탭 위로 올라가세요","대부분의 로봇청소기가","넘지 못하는 높이입니다"],7:["로봇청소기가 부딪힐 때마다","멀티탭이 덜컹 흔들립니다","납작 엎드려","꽉 붙잡으세요"],
 8:["바닥에 엎드리는 건","최악입니다","그 높이는 로봇청소기가","그대로 넘어가는 높이입니다"],9:["로봇청소기가 지나간 자리엔","부스러기 하나","남지 않았습니다"],
 10:["로봇청소기가","충전하러 돌아갑니다","방이 다시 조용해집니다"],11:["그런데 배가 고파집니다","작은 몸은","생각보다 빨리","에너지를 씁니다"]}}.get((LANG,VER),{})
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
    o=S[i];ch=MAN.get(i) or chunks(o["text"]);tot=sum(len(c) for c in ch);t=o["start"];dur=o["end"]-o["start"]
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
