import json,re
OFF=2.6
import sys
TIM,OUTD,TB=sys.argv[1],sys.argv[2],float(sys.argv[3]);LANG=sys.argv[4] if len(sys.argv)>4 else "ko"
EN=LANG=="en"
L=dict(tag="3cm가 된 몸",el="경과",lbl="현재 시각",zero="06:57",w="키",w0="3cm",w1="3cm",w2="3cm",p="위치",p0="냉장고 다리 옆",p2="",sim="",
 hook="만약 3cm인 채로<br>엄마가 방에 들어온다면?",stamps=[],endq="엄마를 부른다? 벽으로 간다?<small>당신이라면 어떻게 하겠습니까?</small>",
 fmt='function fmt(s){const t=6*3600+57*60+Math.floor(s);const h=Math.floor(t/3600)%24,m=Math.floor(t%3600/60);return pad(h)+":"+pad(m);}')
if EN:
    L=dict(tag="3cm body",el="Elapsed",lbl="Time now",zero="06:57",w="Height",w0="3cm",w1="3cm",w2="3cm",p="Location",p0="By the fridge leg",p2="",sim="",
     hook="What if Mom walked in<br>while you're 3cm tall?",stamps=[],endq="Call Mom? Or go to the wall?<small>What would you do?</small>",fmt=L["fmt"])

tm=json.load(open(TIM))
S={o["i"]:dict(o,start=o["start"]+OFF,end=o["end"]+OFF) for o in tm};NS=len(tm);LAST=NS-1
import os
END=float(os.environ["END_OVERRIDE"]) if os.environ.get("END_OVERRIDE") else S[LAST]["end"]+5.0
T=lambda i:S[i]["start"]
raw=[("ts",0.0,END,0,1.0,1.0)]
XF=0.35
shots=[]
for k,(c,a,b,ms,z0,z1) in enumerate(raw):
    d=(b-a)+(XF if k<len(raw)-1 else 0)
    shots.append(dict(c=c,ms=ms,s=round(a,3),d=round(d,3),z0=z0,z1=z1,fade=k>0))
# beats: (sentence, tag, dotcolor, remaining-minutes target)
beats=[(0,"월요일 08:46 · 인류 증발","#ff4d4d",60),(1,"서울 · 월요일 아침","#5aa9ff",59.5),(2,"첫 1시간 · 골든타임","#5aa9ff",57),(3,"욕실 · 물 받기","#5aa9ff",54),(4,"수압 · 곧 끊김","#ff4d4d",48),
(5,"주방 · 전기 살아 있음","#5aa9ff",41),(6,"주방 · 정전 대비","#ffae42",36),(7,"비상계단 · 엘리베이터 금지","#ff4d4d",28),(8,"선택의 순간","#ffae42",22),
(9,"정답 · 물","#5aa9ff",15),(10,"생존 한계","#5aa9ff",10),(11,"해가 진 뒤","#ffae42",4),(12,"불빛 하나","#ff4d4d",0.5)]
def chunks(t):
    lim=30 if EN else 17
    parts=[p.strip() for p in re.split(r"(?<=[.,?])\s+",t) if p.strip()]
    out=[];cur=""
    for p in parts:
        if len(cur)+len(p)+1<=lim: cur=(cur+" "+p).strip(); continue
        if cur: out.append(cur); cur=""
        if len(p)<=lim: cur=p; continue
        ws=p.split(" ");line=""
        for w in ws:
            if len(line)+len(w)+1<=lim: line=(line+" "+w).strip()
            else: out.append(line); line=w
        cur=line
    if cur: out.append(cur)
    return [c.rstrip(".,") if not c.endswith("?") else c for c in out]
H=[f'''<!doctype html><html lang="{'en' if EN else 'ko'}" data-resolution="portrait"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-korean-200-normal.woff2);font-weight:200}}
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-latin-200-normal.woff2);font-weight:200;unicode-range:U+0000-00FF}}
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-korean-400-normal.woff2);font-weight:400}}
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-latin-400-normal.woff2);font-weight:400;unicode-range:U+0000-00FF}}
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-korean-600-normal.woff2);font-weight:600}}
@font-face{{font-family:Serif;src:url(assets/noto-serif-kr-latin-600-normal.woff2);font-weight:600;unicode-range:U+0000-00FF}}
@font-face{{font-family:Mono;src:url(assets/ibm-plex-mono-latin-400-normal.woff2)}}
@font-face{{font-family:Sans;src:url(assets/Pretendard-SemiBold.woff2);font-weight:600}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:#000}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden}}
.shotv{{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;filter:none}}
#topshade{{position:absolute;left:0;right:0;top:0;height:900px;z-index:50;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.4) 55%,rgba(0,0,0,0))}}
#botshade{{position:absolute;left:0;right:0;bottom:0;height:700px;z-index:50;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6))}}
#lidT,#lidB{{position:absolute;left:0;right:0;height:960px;background:#000;z-index:55}}#lidT{{top:0}}#lidB{{bottom:0}}
#grain{{position:absolute;inset:-50%;z-index:51;opacity:.045;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}}
#hud{{position:absolute;left:70px;right:70px;top:250px;z-index:60;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.75),0 0 3px rgba(0,0,0,.6)}}
#tag{{font-family:Sans;font-weight:600;font-size:30px;color:#cfe4ff;letter-spacing:.02em}}
#tag i{{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:14px;vertical-align:2px;background:#5aa9ff}}
#lbl{{font-family:Sans;font-size:26px;opacity:.75;margin-top:34px}}
#big{{font-family:Serif;font-weight:200;font-size:168px;line-height:1;margin-top:6px;letter-spacing:.01em}}
#line{{position:relative;height:2px;background:rgba(255,255,255,.28);margin-top:34px}}
#fill{{position:absolute;left:0;top:0;bottom:0;width:0;background:#ff6a3d}}
#lineL{{font-family:Sans;font-size:22px;opacity:.6;margin-top:12px}}
#now{{position:absolute;right:0;top:0;text-align:right}}
#now small{{display:block;font-family:Sans;font-size:24px;opacity:.7}}
#now b{{font-family:Mono;font-weight:400;font-size:36px}}
#clockL{{font-family:Sans;font-size:24px;opacity:.7;margin-top:30px}}
#clock{{font-family:Serif;font-weight:400;font-size:64px;margin-top:2px}}
.sub{{position:absolute;left:60px;right:60px;top:1500px;text-align:center;z-index:61;color:#fff;font-family:Serif;font-weight:600;font-size:58px;line-height:1.35;word-break:keep-all;text-shadow:0 2px 6px rgba(0,0,0,.9),0 0 24px rgba(0,0,0,.6)}}
#hook{{position:absolute;left:60px;right:60px;top:1420px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:66px;line-height:1.35;word-break:keep-all;text-shadow:0 2px 8px rgba(0,0,0,.9),0 0 28px rgba(0,0,0,.6)}}
#endq{{position:absolute;left:60px;right:60px;top:1420px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:600;font-size:62px;line-height:1.4;text-shadow:0 2px 8px rgba(0,0,0,.9)}}
#endq small{{display:block;font-size:40px;font-weight:400;opacity:.85;margin-top:14px}}
#tag{{color:#ff6b6b}} #tag i{{background:#ff4d4d}}
#big{{font-weight:400;font-size:150px;margin-top:4px}} #big.red{{color:#ff6b6b}}
#stats{{display:flex;gap:110px;margin-top:30px}} #stats div small{{display:block;font-family:Sans;font-size:24px;opacity:.7}} #stats div b{{font-family:Serif;font-weight:400;font-size:54px}}
#line{{margin-top:30px;height:3px;background:rgba(255,255,255,.18)}} #fill{{background:#ff6b6b}}
#lineL{{font-family:Sans;font-size:22px;opacity:.55;margin-top:10px}}
.stamp{{position:absolute;left:0;right:0;top:1060px;text-align:center;z-index:62;color:#fff;font-family:Serif;font-weight:400;font-size:112px;text-shadow:0 3px 18px rgba(0,0,0,.7)}}
.sub{{top:1230px !important;left:90px !important;right:150px !important}} #hook,#endq{{top:1150px !important;left:90px !important;right:150px !important}} .stamp{{top:880px !important}}
#lbl{{font-size:30px;opacity:.85;margin-top:30px}} #now small,#stats div small{{font-size:28px;opacity:.82}} #now b{{font-size:40px}} #tag{{font-size:32px}} #stats div b{{font-size:58px}} #fill{{box-shadow:0 0 12px rgba(255,107,107,.6)}} #st2{{background:rgba(0,0,0,.55);padding:0 16px 4px;border-radius:12px;margin-left:-16px}} #tag{{background:rgba(0,0,0,.45);padding:4px 14px;border-radius:10px;display:inline-block;margin-left:-14px}}
.sub,#hook,#endq{{text-shadow:0 2px 3px rgba(0,0,0,.85),0 0 26px rgba(0,0,0,.55);letter-spacing:-.01em}}
#topshade{{height:820px;background:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.18) 60%,rgba(0,0,0,0))}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END:.2f}" data-width="1080" data-height="1920">''']
for j,s in enumerate(shots):
    H.append(f'<video id="v{j}" class="clip shotv" style="z-index:{j+1}" src="assets/{s["c"]}.mp4" data-start="{s["s"]}" data-duration="{s["d"]}" data-media-start="{s["ms"]}" data-volume="0.2" '+('muted' if True else 'data-has-audio="true"')+'></video>')

H.append(f'<audio id="mix" src="assets/mix.wav" data-start="0" data-duration="{END:.2f}" data-volume="1"></audio>')
H.append('<div id="lidT"></div><div id="lidB"></div>');H.append('<div id="topshade"></div><div id="botshade"></div><div id="grain"></div>')
H.append(f"""<div id="hud" class="clip" data-start="0" data-duration="{END:.2f}"><div id="tag"><i></i>{L["tag"]}</div>
<div id="now"><small>{L["el"]}</small><b id="prog">00:00</b></div>
<div id="lbl">{L["lbl"]}</div><div id="big" class="red">{L["zero"]}</div>
<div id="stats"><div><small>{L["w"]}</small><b id="st1">{L["w0"]}</b></div><div><small>{L["p"]}</small><b id="st2">{L["p0"]}</b></div></div>
<div id="line"><div id="fill"></div></div></div>""")
H.append(f'<div id="hook" class="clip" data-start="0.2" data-duration="2.5">{L["hook"]}</div>')
MAN={0:["문이 열리고","들어온 건 엄마입니다","슬리퍼 한 짝이 25cm","당신 키의 여덟 배입니다"],
1:["사람은 걸을 때마다","몸무게만큼","빨리 걸으면","그 1.5배의 힘으로","바닥을 누릅니다"],
2:["저 발 아래 깔리면","버틸 수 없습니다"],
3:["그리고 엄마는","당신이 3cm가 됐다는 걸","모릅니다"],
4:["여기서 선택해야 합니다","엄마를 부를까요?","벽 쪽으로 피할까요?"],
5:["정답은 벽입니다","생쥐와 바퀴벌레가","벽에 붙어 다니는 데는","이유가 있습니다"],
6:["벽은 몸을 가려 주고","위험을 피하는 길이","되어 줍니다"],
7:["불러도 소용없습니다","몸이 작을수록","목소리는 높고 가늘어집니다"],
8:["지금 당신의 목소리는","엄마의 발소리에","그대로 묻힙니다"],
9:["벽에 등을 바짝 붙이고","발이 지나갈 때까지","기다리세요","한 번 지나간 발은","다시 돌아올 수 있습니다"],
10:["엄마의 발소리가","멀어집니다","이제 숨을 돌려도 됩니다"],
11:["그런데 그때","바닥을 타고 윙 하는","기계음이 다가옵니다"]}
if EN:
    MAN={0:["The door opens. It's Mom","One slipper is 25 cm long","eight times your height"],
    1:["With every step","a person presses down","with full body weight","Walking fast, 1.5 times that"],
    2:["Under that foot","you wouldn't survive"],
    3:["And Mom has no idea","you're 3 cm tall"],
    4:["Now you have to choose","Call out to Mom","or move to the wall?"],
    5:["The answer is the wall","There's a reason mice and","cockroaches stick to walls"],
    6:["A wall hides your body","and gives you a path","away from danger"],
    7:["Calling out won't work","The smaller the body,","the higher and thinner","the voice"],
    8:["Right now, your voice","is lost under","Mom's footsteps"],
    9:["Press your back to the wall","and wait for the feet to pass","Feet that pass once","can come back"],
    10:["Mom's footsteps fade away","You can breathe now"],
    11:["But then, a humming","machine sound comes","creeping across the floor"]}
for i in range(NS):
    o=S[i]; ch=MAN.get(i) or chunks(o["text"]); tot=sum(len(c) for c in ch); t=o["start"]; dur=o["end"]-o["start"]
    for c in ch:
        d=dur*len(c)/tot
        H.append(f'<div class="sub clip" data-start="{t:.2f}" data-duration="{d:.2f}">{c}</div>'); t+=d
STAMPS=[]
for k,(i,txt) in enumerate(STAMPS):
    H.append(f'<div id="stp{k}" class="stamp clip" data-start="{T(i)-0.1:.2f}" data-duration="2.2">{txt}</div>')
H.append(f'<div id="endq" class="clip" data-start="{S[LAST]["end"]+0.3:.2f}" data-duration="{END-S[LAST]["end"]-0.3:.2f}">{L["endq"]}</div>')
H.append('</div><script>const tl=gsap.timeline({paused:true});')
for j,s in enumerate(shots):
    H.append(f'tl.fromTo("#v{j}",{{scale:{s["z0"]}}},{{scale:{s["z1"]},duration:{s["d"]},ease:"none"}},{s["s"]});')
H.append('tl.fromTo("#hook",{opacity:0,y:20},{opacity:1,y:0,duration:.6,ease:"power2.out"},0.2);tl.to("#hook",{opacity:0,duration:.4},2.3);')
H.append(f'tl.fromTo("#endq",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.6,ease:"power2.out",immediateRender:false}},{S[LAST]["end"]+0.3:.2f});')
H.append('tl.set("#lidT",{yPercent:-100},0);tl.set("#lidB",{yPercent:100},0);tl.to(["#lidT","#lidB"],{yPercent:0,duration:.25,ease:"power2.in"},'+f'{TB-0.25:.2f}'+');tl.to("#lidT",{yPercent:-100,duration:.45,ease:"power2.out"},'+f'{TB+0.15:.2f}'+');tl.to("#lidB",{yPercent:100,duration:.45,ease:"power2.out"},'+f'{TB+0.15:.2f}'+');')
H.append('tl.fromTo("#hud",{opacity:0},{opacity:1,duration:.8},0.1);')
for k,(i,txt) in enumerate(STAMPS):
    H.append(f'tl.fromTo("#stp{k}",{{opacity:0,scale:.92}},{{opacity:1,scale:1,duration:.35,ease:"power2.out",immediateRender:false}},{T(i)-0.1:.2f});tl.to("#stp{k}",{{opacity:0,duration:.5}},{T(i)+1.55:.2f});')
# elapsed keyframes (video time, seconds elapsed)
V=[0,10,20,30,40,50,60,70,80,90,100,115][:NS]
DR=[8,8,8,8,8,8,8,8,8,10,12,10][:NS]
K=[[0,0],[TB,0]]
for i in range(NS):
    t0=T(i); t1=T(i+1) if i<LAST else END
    if i==0: K.append([t1-0.01,DR[0]]); continue
    K.append([t0+0.7,V[i]]); K.append([t1-0.01,V[i]+DR[i]])
ST=[[0,"3cm","#fff","냉장고 다리 옆","#fff"],[T(0),"3cm","#fff","문 열림","#ffb347"],[T(0)+1.5,"3cm","#fff","엄마 등장","#ff6b6b"],[T(4),"3cm","#fff","선택의 순간","#ffb347"],[T(5),"3cm","#fff","벽으로","#7cc4ff"],[T(5)+2,"3cm","#fff","벽 옆","#7cc4ff"],[T(8),"3cm","#fff","발소리 접근","#ff6b6b"],[T(10),"3cm","#fff","발소리 멀어짐","#7cc4ff"],[T(11),"3cm","#fff","기계음","#ff6b6b"]]
if EN: ST=[[a,b,c,{"냉장고 다리 옆":"By the fridge leg","문 열림":"Door opens","엄마 등장":"Mom enters","선택의 순간":"Decision","벽으로":"To the wall","벽 옆":"At the wall","발소리 접근":"Footsteps near","발소리 멀어짐":"Footsteps fading","기계음":"Machine sound"}[d],e] for a,b,c,d,e in ST]
H.append("const K="+json.dumps([[round(a,3),b] for a,b in K])+";const ST="+json.dumps(ST,ensure_ascii=False)+";")
H.append(r"""const pad=n=>String(n).padStart(2,"0");
function el(t){if(t<=K[0][0])return 0;for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1];if(t<=b[0]){const u=(t-a[0])/Math.max(1e-3,b[0]-a[0]);const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;return a[1]+(b[1]-a[1])*(b[1]-a[1]>600?e:u);}}return K[K.length-1][1];}
"""+L["fmt"]+r"""""")
H.append(f'const pr={{t:0}};tl.to(pr,{{t:{END:.2f},duration:{END:.2f},ease:"none",onUpdate:()=>{{const t=pr.t;const s=Math.floor(t);document.getElementById("prog").textContent=pad(Math.floor(s/60))+":"+pad(s%60)+" / "+pad(Math.floor({END:.0f}/60))+":"+pad({END:.0f}%60);const e=el(t);const B=document.getElementById("big");B.textContent=fmt(e);B.className="";document.getElementById("fill").style.width=(t/{END:.2f}*100)+"%";let g=ST[0];for(const x of ST){{if(t>=x[0])g=x;}}const a=document.getElementById("st1"),c=document.getElementById("st2");a.textContent=g[1];a.style.color=g[2];c.textContent=g[3];c.style.color=g[4];}}}},0);')
H.append('window.__timelines["main"]=tl;tl.seek(0);</script></body></html>')
open(OUTD+"/index.html","w").write("\n".join(H))
print("END",round(END,2))
