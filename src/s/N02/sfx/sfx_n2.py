"""N02 효과음 (합성): 방 소음, 청소기 모터(다가올수록 커짐), 흡입 휙, 관 속 바람, 먼지통 착지 툭,
우주에서는 바깥 소리 없음 → 몸 안의 소리(심장박동·숨)만. 사용: python3 sfx_n2.py <timing.json> <tail>"""
import numpy as np, json, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=44100
tm=json.load(open(sys.argv[1]));TAIL=float(sys.argv[2]);END=tm[-1]['end']+TAIL
N=int(END*SR);t=np.arange(N)/SR;rng=np.random.default_rng(7)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def KT(s):
    for o in tm:
        if s in o['text']:return o['start']
def KE(s):
    for o in tm:
        if s in o['text']:return o['end']
pull=KT('당기지 않습니다');push=KT('밀어 넣습니다');binS=KT('먼지통에');binE=KE('먼지통에');rev=binS+(binE-binS)*.6
gone=push+2.75;land=rev-.4;silent=KT('아무 소리도');breath=KT('숨을 참으면')
out=np.zeros(N)
def add(i0,s,g):
    i0=int(i0*SR);m=min(len(s),N-i0)
    if m>0:out[i0:i0+m]+=s[:m]*g
room=lp(rng.standard_normal(N),400)*.04;room*=np.interp(t,[0,gone,gone+.2],[1,1,0]);out+=room
# vacuum motor: hum + whine + brush, louder as it approaches; cut when swallowed
n=int((gone+.1)*SR);tt=np.arange(n)/SR
whine=np.sin(2*np.pi*(780+8*np.sin(tt*3))*tt)*.25+np.sin(2*np.pi*120*tt)*.5+np.sin(2*np.pi*240*tt)*.25
brush=bp(rng.standard_normal(n),900,4000)*.5
lv=np.interp(tt,[0,pull,push,gone-.3,gone],[.45,.6,.85,1,0])
add(0,(whine+brush)*lv,.15)
# suction whoosh (rising noise) during the push
n=int((gone-push)*SR);tt=np.arange(n)/SR;u=tt/(gone-push)
w=bp(rng.standard_normal(n),300,1800)*u**2;add(push,w,.22)
# tube wind (bright rushing noise, stereo-less)
n=int((land-gone)*SR);tt=np.arange(n)/SR;u=tt/max(.01,land-gone)
w=bp(rng.standard_normal(n),700,5000)*(np.minimum(1,u*5))*(1-.3*u)+bp(rng.standard_normal(n),80,300)*.6
add(gone,w,.22)
# bin landing thud
n=int(.5*SR);tt=np.arange(n)/SR;add(land,np.sin(2*np.pi*70*tt)*np.exp(-tt*12)+lp(rng.standard_normal(n),900)*np.exp(-tt*25)*.6,.45)
# space: only sounds from inside the body — heartbeat + soft breathing (muffled)
hb=np.zeros(N);st=rev+.4;bpm=96
while st<END-.5:
    for d,a in [(0,1),(.28,.65)]:
        n=int(.25*SR);tt=np.arange(n)/SR;s=(np.sin(2*np.pi*48*tt)+.55*np.sin(2*np.pi*110*tt)+.35*np.sin(2*np.pi*165*tt)*np.exp(-tt*40))*np.exp(-tt*22)*a;i0=int((st+d)*SR);m=min(n,N-i0)
        if m>0:hb[i0:i0+m]+=s[:m]
    bpm=max(60,bpm-.6);st+=60/bpm
hb=lp(hb,420);out+=hb*.33*np.interp(t,[rev,rev+1,END-1.5,END],[0,1,1,0])
if breath:
    n=int(1.8*SR);tt=np.arange(n)/SR;add(breath+1.2,lp(rng.standard_normal(n),1200)*np.sin(np.pi*tt/1.8)**2,.12)
out+=lp(rng.standard_normal(N),220)*.012*np.interp(t,[0,gone,gone+.3,END],[0,0,1,1])  # 아주 낮은 몸속 울림: 디지털 무음 방지
out=np.stack([out,out],1);out=out/max(1e-6,np.abs(out).max())*.5
wavfile.write('sfx.wav',SR,(out*32767).astype(np.int16))
print('sfx',round(END,2))
