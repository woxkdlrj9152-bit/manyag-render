"""CH.4 효과음 (직접 합성: 저작권 걱정 없음)
문 삐걱·딸깍, 슬리퍼 발소리(쿵+펄럭), 주인공 종종걸음, 로봇청소기 윙, 방 공기음.
사용: python3 sfx_ch4.py ../vo/timing.json  -> sfx.wav"""
import numpy as np, json, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100;OFF=2.6
tm=json.load(open(sys.argv[1]));T=[o['start']+OFF for o in tm];END=tm[-1]['end']+OFF+5.0
N=int(END*SR);out=np.zeros((N,2));rng=np.random.default_rng(7)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def put(sig,at,gain=1.0,pan=0.0):
    i=int(at*SR);n=min(len(sig),N-i)
    if n<=0 or i<0:return
    l=np.sqrt(.5*(1-pan));r=np.sqrt(.5*(1+pan));out[i:i+n,0]+=sig[:n]*gain*l;out[i:i+n,1]+=sig[:n]*gain*r
# mom footsteps (same list as scene04.js)
MS=[(T[0]+1.05,33,-149),(T[0]+1.75,47,-128),(T[0]+2.45,57,-114),(T[1]+0.9,70,-104),(T[1]+2.3,83,-99),(T[2]+0.9,95,-90),(T[5]+1.2,88,-97),
    (T[8]+0.5,99,-101),(T[8]+1.35,104.5,-88.5),(T[9]+1.3,93,-91),(T[9]+3.3,103,-89.5),
    (T[10]+0.35,80,-110),(T[10]+0.95,66,-121),(T[10]+1.55,52,-136),(T[10]+2.15,43,-151),(T[10]+2.75,38,-176),(T[10]+3.3,42,-182)]
def hero(t):
    return (107.8,-82.2) if t<T[5]+1.0 else (113.1,-94.6)
def step(amp):
    n=int(.7*SR);tt=np.arange(n)/SR
    thump=np.sin(2*np.pi*(46+40*np.exp(-tt/.03))*tt)*np.exp(-tt/.16)
    body=lp(rng.standard_normal(n),260)*np.exp(-tt/.07)*2.2
    flap=bp(rng.standard_normal(n),900,4200)*np.exp(-np.maximum(0,tt-.015)/.03)*(tt>.012)*.6
    creak=np.sin(2*np.pi*(310+40*np.sin(tt*30))*tt)*np.exp(-tt/.12)*.06
    return (thump*1.1+body+flap+creak)*amp
for (t,x,z) in MS:
    hx,hz=hero(t);d=np.hypot(x-hx,z-hz);a=.3+.7*max(0,1-d/120);pan=np.clip((x-hx)/80,-.7,.7)
    put(step(a),t-.01,0.55,pan)
# door: creak + latch
n=int(1.6*SR);tt=np.arange(n)/SR
cr=bp(rng.standard_normal(n),500,1800)*.3+np.sin(2*np.pi*np.cumsum(220+160*np.sin(tt*5.5)**2)/SR)*.35
cr*=np.clip(tt/.15,0,1)*np.exp(-np.maximum(0,tt-1.0)/.25);put(cr,T[0]-.2,.16,-.4)
n=int(.12*SR);tt=np.arange(n)/SR;cl=bp(rng.standard_normal(n),2000,7000)*np.exp(-tt/.012);put(cl,T[0]-.3,.25,-.4)
put(cr[::-1][-int(.6*SR):]*.6,T[10]+3.3,.1,-.4);put(cl,T[10]+3.85,.22,-.4)
# hero tiny running patter
x=T[5]+0.05
while x<T[5]+1.7:
    n=int(.03*SR);tt=np.arange(n)/SR;put(bp(rng.standard_normal(n),3000,9000)*np.exp(-tt/.005),x,.05,.2);x+=.13
# robot vacuum: motor whine + brush hiss, growing
i0=int((T[11]-.8)*SR);n=N-i0;tt=np.arange(n)/SR
g=np.clip(tt/2.5,0,1)**1.5*(1-np.clip((tt-(n/SR-1.2))/1.2,0,1))
mot=(np.sin(2*np.pi*182*tt)+.5*np.sin(2*np.pi*364*tt+.3)+.25*np.sin(2*np.pi*546*tt))*(1+.08*np.sin(2*np.pi*6*tt))
hiss=bp(rng.standard_normal(n),1500,6000)*.6;rat=bp(rng.standard_normal(n),200,600)*(.5+.5*np.sin(2*np.pi*14*tt))
v=(mot*.35+hiss*.5+rat*.4)*g;out[i0:,0]+=v*.11;out[i0:,1]+=v*.09
# room tone
rt=lp(rng.standard_normal(N),180)*.02;out[:,0]+=rt;out[:,1]+=rt
out=np.clip(out,-1,1);wavfile.write('sfx.wav',SR,(out*32767).astype(np.int16));print('sfx ok',round(END,2))
