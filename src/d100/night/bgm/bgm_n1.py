"""만약 3cm로 하룻밤 BGM (합성): 차가운 밤 패드 + 오르골 + 끝에 따뜻한 화음
사용: python3 bgm_n1.py <timing.json> <tail>"""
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
ans=KT('정답은');curl=KT('깊숙이') or KT('웅크리');warm=KT('온기') or curl;cold=KT('찬 공기')
out=np.zeros((N,2))
# cold pad: Dm9-ish, slow swell
CH=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[130.81,196,246.94,293.66],[110,164.81,220,277.18]]
L=6.0;ts=0.0;k=0
while ts<END:
    n=int(min(L+3,END-ts)*SR);i0=int(ts*SR);tt=np.arange(n)/SR;e=np.minimum(1,np.minimum(tt/2.5,(n/SR-tt)/2.5)).clip(0)
    for f in CH[k%4]:
        for det,ch in [(-.5,0),(.5,1)]:
            out[i0:i0+n,ch]+=e*(np.sin(2*np.pi*(f+det)*tt)+.2*np.sin(4*np.pi*(f+det)*tt))/4
    ts+=L;k+=1
for c in (0,1):out[:,c]=lp(out[:,c],1200)
g=np.interp(t,[0,1.5,(cold or 8),ans,ans+2,END-2,END],[.0,.5,.6,.45,.5,.45,0])
out*=g[:,None]*.2
# music box notes (sparse, high), warmer after the answer
notes=[880,987.77,1174.66,1318.51,1174.66,987.77,880,659.25]
st=2.0;i=0
while st<END-1.5:
    f=notes[i%len(notes)]*(1 if st<ans else .75);n=int(1.6*SR);tt=np.arange(n)/SR
    s=(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*2.01*f*tt))*np.exp(-tt*3.2)
    i0=int(st*SR);m=min(n,N-i0);pan=.3 if i%2 else -.3
    out[i0:i0+m,0]+=s[:m]*.045*np.sqrt(.5*(1-pan));out[i0:i0+m,1]+=s[:m]*.045*np.sqrt(.5*(1+pan))
    st+=1.5 if st<ans else 1.2;i+=1
# warm chord when curled inside
if warm:
    i0=int(warm*SR);n=N-i0;tt=np.arange(n)/SR;e=np.minimum(1,tt/2)*np.minimum(1,(n/SR-tt)/1.5).clip(0)
    for f in [261.63,329.63,392,523.25]:
        s=e*np.sin(2*np.pi*f*tt)/4;out[i0:,0]+=s*.09;out[i0:,1]+=s*.09
out=out/max(1e-6,np.abs(out).max())*.5
wavfile.write('bgm.wav',SR,(out*32767).astype(np.int16))
