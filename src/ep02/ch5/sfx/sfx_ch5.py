"""CH.5 효과음 (직접 합성)
로봇청소기 모터·솔·흡입, 멀티탭 충돌(쿵+덜컹), 주인공 종종걸음·기어오르기, 부스러기 빨려 들어가는 소리,
충전 복귀 알림음, 배꼽시계, 방 공기음.
사용: python3 sfx_ch5.py <timing.json> <tail초>  -> sfx.wav"""
import numpy as np, json, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100
tm=json.load(open(sys.argv[1]));TAIL=float(sys.argv[2])
T=[o['start'] for o in tm];END=tm[-1]['end']+TAIL
N=int(END*SR);out=np.zeros((N,2));rng=np.random.default_rng(11);t=np.arange(N)/SR
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def put(sig,at,gain=1.0,pan=0.0):
    i=int(at*SR);n=min(len(sig),N-i)
    if n<=0 or i<0:return
    l=np.sqrt(.5*(1-pan));r=np.sqrt(.5*(1+pan));out[i:i+n,0]+=sig[:n]*gain*l;out[i:i+n,1]+=sig[:n]*gain*r
# same bump schedule as scene05.js
TB1=min(T[6]+2.6,T[7]-.25);b0=max(T[7]+.3,TB1+1.2)
n_b=max(2,min(4,int((T[8]-b0)//1.35)+1))
BUMPS=[TB1]+[b0+k*(T[8]-b0-.3)/max(1,n_b-1)*.92 for k in range(n_b)]
# robot vacuum: motor + brush hiss + rumble, loudness follows distance
g=np.interp(t,[0,T[2],T[3],T[7],T[8]+1,T[9],T[10],T[11]+.5,T[11]+2.5,END],[.55,.75,.9,1.0,.95,.7,.55,.3,0,0])
mot=(np.sin(2*np.pi*176*t)+.5*np.sin(2*np.pi*352*t+.3)+.25*np.sin(2*np.pi*528*t))*(1+.06*np.sin(2*np.pi*5*t))
hiss=bp(rng.standard_normal(N),1500,6500)*.55
rum=bp(rng.standard_normal(N),120,500)*(.55+.45*np.sin(2*np.pi*13*t))
v=(mot*.3+hiss*.45+rum*.45)*g
out[:,0]+=v*.12;out[:,1]+=v*.1
# crumbs being swept/sucked: tiny clicks while sweeping
for a,b,rate in [(T[1],T[2],18),(T[8]+1,T[9]+1,14)]:
    x=a
    while x<b:
        n=int(.012*SR);tt=np.arange(n)/SR;put(bp(rng.standard_normal(n),2500,9000)*np.exp(-tt/.003),x,.09*rng.uniform(.4,1),rng.uniform(-.5,.5));x+=rng.exponential(1/rate)
# bumps: deep thud + plastic clack + strip rattle
def bump(amp):
    n=int(.9*SR);tt=np.arange(n)/SR
    thud=np.sin(2*np.pi*(55+70*np.exp(-tt/.02))*tt)*np.exp(-tt/.14)
    clack=bp(rng.standard_normal(n),1200,5200)*np.exp(-tt/.02)*.9
    rat=bp(rng.standard_normal(n),700,3000)*np.exp(-tt/.18)*(np.abs(np.sin(tt*2*np.pi*22))**3)*.5
    return (thud*1.2+clack+rat)*amp
for k,b in enumerate(BUMPS):put(bump(1.0 if k else .8),b-.01,.5,.15)
# hero patter (run to the strip) + climbing scrabble
RUN0=T[5]+.7;RUN1=RUN0+2.605
x=RUN0
while x<RUN1:
    n=int(.03*SR);tt=np.arange(n)/SR;put(bp(rng.standard_normal(n),3000,9000)*np.exp(-tt/.005),x,.06,-.1);x+=.12
t0=RUN1+.25;HOPS=[(t0,.55),(t0+.75,.65),(t0+1.7,.8)]
for (h0,d) in HOPS:
    lift=h0+d*.22;land=h0+d
    n=int(.04*SR);tt=np.arange(n)/SR;put(bp(rng.standard_normal(n),1500,6000)*np.exp(-tt/.01),lift,.05,-.1)
    n=int(.09*SR);tt=np.arange(n)/SR;put((bp(rng.standard_normal(n),200,1800)*.8+np.sin(2*np.pi*140*tt)*.5)*np.exp(-tt/.025),land,.09,-.1)
# return-to-dock chime (two rising tones)
for dt,f in [(0,880),(.22,1318.5)]:
    n=int(.5*SR);tt=np.arange(n)/SR;s=(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*2*f*tt))*np.exp(-tt/.18)*np.clip(tt/.01,0,1)
    put(s,T[10]+.15+dt,.12,.0)
# stomach growl
n=int(1.4*SR);tt=np.arange(n)/SR
gr=lp(rng.standard_normal(n),240,4)*(.6+.4*np.sin(2*np.pi*(5+3*tt)*tt))*np.sin(np.pi*np.clip(tt/1.4,0,1))**1.5
gr+=np.sin(2*np.pi*np.cumsum(90+40*np.sin(tt*7))/SR)*.25*np.sin(np.pi*tt/1.4)
put(gr*1.8,T[11]+.35,.22,0)
# room tone
rt=lp(rng.standard_normal(N),180)*.02;out[:,0]+=rt;out[:,1]+=rt
out=np.clip(out,-1,1);wavfile.write('sfx.wav',SR,(out*32767).astype(np.int16));print('sfx ok',round(END,2),[round(b,2) for b in BUMPS])
