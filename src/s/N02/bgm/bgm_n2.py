"""N02 BGM (합성): 방(가볍고 장난스러운 플럭) → 관(상승 라이저) → 우주(무음 뒤 넓은 패드) → 행성(밝은 화음 상승)
사용: python3 bgm_n2.py <timing.json> <tail>"""
import numpy as np, json, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=44100
tm=json.load(open(sys.argv[1]));TAIL=float(sys.argv[2]);END=tm[-1]['end']+TAIL
N=int(END*SR);t=np.arange(N)/SR
def lp(x,f):return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def KT(s):
    for o in tm:
        if s in o['text']:return o['start']
    return None
def KE(s):
    for o in tm:
        if s in o['text']:return o['end']
push=KT('밀어 넣습니다');binS=KT('먼지통에');binE=KE('먼지통에');rev=binS+(binE-binS)*.6
silent=KT('아무 소리도');swell=KT('부풀긴');stick=KT('달라붙기');earth=KT('지구도')
gone=push+2.75
out=np.zeros((N,2))
def add(i0,s,g,pan=0):
    i0=int(i0*SR);m=min(len(s),N-i0)
    if m<=0:return
    out[i0:i0+m,0]+=s[:m]*g*np.sqrt(.5*(1-pan));out[i0:i0+m,1]+=s[:m]*g*np.sqrt(.5*(1+pan))
# room: pizzicato-ish plucks (C major, light)
notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46]
st=0.3;i=0
while st<gone-.2:
    f=notes[i%8];n=int(.5*SR);tt=np.arange(n)/SR;s=(np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt))*np.exp(-tt*9)
    add(st,s,.05,.35 if i%2 else -.35);st+=.32 if st<push else .2;i+=1
# bass bounce in the room
st=0.3;k=0
while st<gone-.2:
    f=[130.81,98,110,98][k%4];n=int(.35*SR);tt=np.arange(n)/SR;add(st,np.sin(2*np.pi*f*tt)*np.exp(-tt*7),.07);st+=.64 if st<push else .4;k+=1
# tube riser (noise sweep + rising tone)
i0=gone-.4;dur=rev-.3-i0;n=int(dur*SR);tt=np.arange(n)/SR;u=tt/dur
nz=np.random.default_rng(3).standard_normal(n);nz=sosfilt(butter(2,[300,3000],'band',fs=SR,output='sos'),nz)
f=200+900*u**1.6;ph=2*np.pi*np.cumsum(f)/SR
add(i0,(nz*.6+np.sin(ph)*.5)*np.minimum(1,u*4)*u,.12)
# space pad: wide, slow (Am9 → Fmaj7 → Cadd9 → G), muted during the "silence" line
CH=[[110,164.81,246.94,329.63,493.88],[87.31,130.81,220,329.63,440],[130.81,196,293.66,329.63,587.33],[98,146.83,246.94,293.66,493.88]]
L=5.5;ts=rev;k=0;pad=np.zeros((N,2))
while ts<END:
    n=int(min(L+3,END-ts)*SR);i0=int(ts*SR);tt=np.arange(n)/SR;e=np.minimum(1,np.minimum(tt/2.2,(n/SR-tt)/2.2)).clip(0)
    for f in CH[k%4]:
        for det,ch in [(-.6,0),(.6,1)]:pad[i0:i0+n,ch]+=e*(np.sin(2*np.pi*(f+det)*tt)+.15*np.sin(4*np.pi*(f+det)*tt))/5
    ts+=L;k+=1
for c in (0,1):pad[:,c]=lp(pad[:,c],1500)
sil0=silent+.2;sil1=silent+2.6
g=np.interp(t,[0,rev,rev+1.2,sil0,sil0+.25,sil1,sil1+1.8,stick,earth,END-2.2,END],[0,0,.55,.55,0,0,.5,.55,.8,.85,0])
out+=pad*g[:,None]*.32
# planet bloom: bright rising arpeggio + shimmer from 'stick'
arp=[440,523.25,659.25,880,1046.5,1318.5]
st=stick+.3;i=0
while st<END-1.2:
    f=arp[i%6]*(1 if st<earth else 1.335);n=int(1.2*SR);tt=np.arange(n)/SR;s=np.sin(2*np.pi*f*tt)*np.exp(-tt*2.8)
    add(st,s,.03+.03*min(1,(st-stick)/6),.4 if i%2 else -.4);st+=.42 if st<earth else .3;i+=1
out=out/max(1e-6,np.abs(out).max())*.5
wavfile.write('bgm.wav',SR,(out*32767).astype(np.int16))
print('bgm',round(END,2))
