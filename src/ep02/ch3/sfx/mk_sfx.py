import numpy as np
from scipy.io import wavfile
SR=44100
T=[3.0,10.174,14.726,19.141,24.392,29.76,34.241,40.492,48.064,53.842,57.985,61.46];END=69.879
N=int(END*SR);out=np.zeros((N,2))
rd=lambda f:wavfile.read(f)[1].astype(np.float32)/32768
sc,th,dr=rd('scuttle.wav'),rd('thud.wav'),rd('drone.wav')
def put(x,at,g,fi=.05,fo=.15):
    i=int(at*SR);x=x[:max(0,N-i)].copy();n=len(x)
    if n<=0:return
    e=np.ones(n);a=int(fi*SR);b=int(fo*SR)
    if a:e[:min(a,n)]=np.linspace(0,1,min(a,n))
    if b:e[-min(b,n):]*=np.linspace(1,0,min(b,n))
    out[i:i+n]+=x*e[:,None]*g
def seg(x,a,b):return x[int(a*SR):int(b*SR)]
# beetle approach 1.0 -> T2
L=T[2]-1.0;s=np.concatenate([sc]*int(np.ceil(L/len(sc)*SR)+1))[:int(L*SR)]
ramp=np.linspace(.35,1,len(s));put(s*ramp[:,None],1.0,.55,.6,.5)
# lurch toward hero T6-.5 .. T6+1.2
put(seg(sc,2.0,3.7),T[6]-.5,.6,.05,.3)
# leaving after T9+1
L=END-(T[9]+1.0);s=np.concatenate([sc]*int(np.ceil(L/len(sc)*SR)+1))[:int(L*SR)]
put(s*np.linspace(.8,.1,len(s))[:,None],T[9]+1.0,.5,.3,1.0)
# footsteps thuds
hit=seg(th,1.38,2.55)
for k,q in enumerate([.35,1.15,1.95,2.75,3.55]):put(hit,T[11]+q-.02,1.0+.08*k,.005,.3)
# drone bed
d=np.concatenate([dr,dr])[:N];g=np.interp(np.arange(N)/SR,[0,2,T[11]-.2,T[11]+.2,END-1,END],[0,.18,.25,.08,.06,0])
out+=d*g[:,None]
out=np.clip(out,-1,1);wavfile.write('sfx.wav',SR,(out*32767).astype(np.int16));print('ok',out.std())
