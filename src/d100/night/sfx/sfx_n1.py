"""만약 3cm로 하룻밤 효과음 (합성): 방 공기음, 찬바람, 몸 떨림, 종종걸음, 천 스치는 소리, 따뜻한 숨
사용: python3 sfx_n1.py <timing.json> <tail>"""
import numpy as np, json, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100
tm=json.load(open(sys.argv[1]));TAIL=float(sys.argv[2]);END=tm[-1]['end']+TAIL
N=int(END*SR);out=np.zeros((N,2));rng=np.random.default_rng(5);t=np.arange(N)/SR
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def put(sig,at,g=1.0,pan=0.0):
    i=int(at*SR);n=min(len(sig),N-i)
    if n<=0 or i<0:return
    out[i:i+n,0]+=sig[:n]*g*np.sqrt(.5*(1-pan));out[i:i+n,1]+=sig[:n]*g*np.sqrt(.5*(1+pan))
def KT(s):
    for o in tm:
        if s in o['text']:return o['start']
    return None
small=KT('몸이 작아지면');cold=KT('찬 공기');two=KT('오늘 밤');ans=KT('정답은');tis=KT('휴지는');camp=KT('캠핑');curl=KT('깊숙이') or KT('웅크리')
# room tone
rt=lp(rng.standard_normal(N),300)*.05;out[:,0]+=rt;out[:,1]+=rt
# cold wind under the bed
w=bp(rng.standard_normal(N),250,1400)*(0.6+0.4*np.sin(2*np.pi*.13*t));gw=np.interp(t,[0,cold-1,cold+1,ans,tis,tis+2,END],[0,0,.18,.08,.08,.16,.03])
out[:,0]+=w*gw;out[:,1]+=w*gw*.8
# wake rustle
put(bp(rng.standard_normal(int(.8*SR)),800,5000)*np.hanning(int(.8*SR))*.25,1.6)
# shiver chatter (tiny teeth clicks)
x=small+.4
while x<two:
    n=int(.012*SR);put(bp(rng.standard_normal(n),3000,9000)*np.exp(-np.arange(n)/SR/.003),x,.05,.1);x+=.07+.05*rng.random()
# footsteps to the sock
x=ans+.7
for k in range(9):
    n=int(.03*SR);put(bp(rng.standard_normal(n),1500,7000)*np.exp(-np.arange(n)/SR/.006),x,.12,-.1+.02*k);x+=.17
# crawl into the sock: fabric rustle
c0=(camp+1.5) if camp else tis+1.8
n=int(2.2*SR);r=bp(rng.standard_normal(n),600,4500)*np.abs(np.sin(np.linspace(0,9*np.pi,n)))*np.hanning(n);put(r,c0,.3)
# warm soft breath inside
x=c0+2.6
while x<END-1:
    n=int(1.1*SR);tt=np.arange(n)/SR;put(lp(rng.standard_normal(n),900)*np.sin(np.pi*tt/1.1)**2*.18,x);x+=2.2
out=out/max(1e-6,np.abs(out).max())*.6
wavfile.write('sfx.wav',SR,(out*32767).astype(np.int16))
