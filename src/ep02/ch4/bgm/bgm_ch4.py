import numpy as np, json, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR=44100
tm=json.load(open(sys.argv[1]));TB=float(sys.argv[2]);OFF=2.6
S=[(o['start']+OFF,o['end']+OFF) for o in tm];T=lambda i:S[min(i,len(S)-1)][0];L_=len(S)-1;END=S[L_][1]+5.0
N=int(END*SR);t=np.arange(N)/SR
rng=np.random.default_rng(3)
def env(a,d,s,r,n):  # simple ADSR-ish window over n samples
    e=np.ones(n);A=min(n,int(a*SR));R=min(n,int(r*SR))
    if A>0:e[:A]=np.linspace(0,1,A)
    if R>0:e[-R:]*=np.linspace(1,0,R)
    return e
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def ramp(points):  # piecewise linear gain over time
    xs=[p[0] for p in points];ys=[p[1] for p in points];return np.interp(t,xs,ys)
out=np.zeros((N,2))
# 1. drone (A minor root), saw-ish via few harmonics, lowpassed, slow movement
dr=np.zeros(N)
for f,a in [(55,1),(55.3,.8),(110,.5),(82.41,.35),(164.8,.12)]:
    ph=2*np.pi*f*t
    dr+=a*(np.sin(ph)+.3*np.sin(2*ph)+.15*np.sin(3*ph))
dr=lp(dr,420)*(0.75+0.25*np.sin(2*np.pi*0.06*t))
g_dr=ramp([(0,0),(1.5,.5),(TB-0.3,.5),(TB-0.05,0.0),(TB+0.4,0.0),(TB+2.5,.5),(T(1),.65),(T(4),.75),(T(5),.55),(T(8),.7),(T(10),.6),(T(10)+1.5,.3),(T(11)-0.05,.45),(T(11)+.5,.7),(END-1.5,.35),(END,0)])
out+=np.stack([dr*g_dr,dr*g_dr],1)*0.18
# 2. pad chords
CH=[[220,261.63,329.63],[174.61,220,261.63],[146.83,174.61,220],[164.81,207.65,246.94]]  # Am F Dm E
pad=np.zeros((N,2));L=8.0;start=TB+0.6;k=0;ts0=start
while ts0<END:
    n=int(min(L+3,END-ts0)*SR);i0=int(ts0*SR);tt=np.arange(n)/SR
    e=env(2.5,0,1,3.0,n)
    for j,f in enumerate(CH[k%4]):
        for det,ch in [(-0.6,0),(0.6,1)]:
            pad[i0:i0+n,ch]+=e*(np.sin(2*np.pi*(f+det)*tt)+.25*np.sin(2*np.pi*2*(f+det)*tt))/3
    ts0+=L;k+=1
pad[:,0]=lp(pad[:,0],1400);pad[:,1]=lp(pad[:,1],1400)
g_pad=ramp([(0,0),(TB+0.6,0),(TB+3,.45),(T(1),.3),(T(3),.25),(T(5),.4),(T(6),.5),(T(8),.25),(T(10)+.5,.25),(T(10)+1.5,.6),(T(11)-0.05,.55),(T(11),.0),(S[L_][1]+0.3,.0),(S[L_][1]+0.8,.45),(END,0)])
out+=pad*g_pad[:,None]*0.16
# 3. clock tick s1..s6 (time passing)
tick=np.zeros(N)
for tk in []:
    i=int(tk*SR);n=int(.05*SR);clk=rng.standard_normal(n)*np.exp(-np.arange(n)/SR/0.006)
    tick[i:i+n]+=clk
tick=bp(tick,1800,5000)*0.12
out+=np.stack([tick*.8,tick],1)
# 4. sub booms: blink-open, power-out, final question
def boom(at,amp=1.0,f0=70,f1=32,dec=1.8):
    i=int(at*SR);n=int(min(dec*2.2,END-at)*SR)
    if n<=0:return
    tt=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-tt/0.25);ph=2*np.pi*np.cumsum(f)/SR
    s=np.sin(ph)*np.exp(-tt/dec)*amp;out[i:i+n]+=np.stack([s,s],1)*0.55
boom(TB+0.15,1.0);boom(T(2)+0.85,0.8,dec=1.3);boom(T(5)-0.05,0.6,dec=1.4);boom(T(8)+1.3,0.7,dec=1.2);boom(T(11)-0.05,0.75,dec=1.2);boom(S[L_][1]+0.3,1.0,dec=2.5)
# 5. heartbeat during night (s6..s10) and faster s11
hb=np.zeros(N)
def beat(at,amp):
    for dt,a in [(0,1),(0.22,.7)]:
        i=int((at+dt)*SR);n=int(.25*SR)
        if i+n>=N:return
        tt=np.arange(n)/SR;hb[i:i+n]+=a*amp*np.sin(2*np.pi*(48+30*np.exp(-tt/.03))*tt)*np.exp(-tt/.07)
x=T(4)+0.3
while x<T(5)-0.2:beat(x,0.75);x+=0.85
x=T(8)+0.2
while x<T(10):beat(x,0.55);x+=0.7
out+=np.stack([hb,hb],1)*0.6
# 6. riser into the last line
i0=int(T(10)*SR);i1=int((T(11)-0.05)*SR);n=i1-i0
if n>0:
    tt=np.arange(n)/n
    nz=rng.standard_normal(n);nz=bp(nz,300,3000)*tt**2
    tone=np.sin(2*np.pi*np.cumsum(220+660*tt**2)/SR)*tt**3*.4
    r=(nz*.5+tone)*0.12;out[i0:i1]+=np.stack([r,r],1)
# 7. high shimmer on final question
i0=int((S[L_][1]+0.3)*SR);n=N-i0
if n>0:
    tt=np.arange(n)/SR;sh=(np.sin(2*np.pi*1318.5*tt)+np.sin(2*np.pi*1760*tt)*.6)*np.exp(-tt/2.0)*.05
    out[i0:]+=np.stack([sh,sh*.9],1)
hum=np.sin(2*np.pi*50*t)*.5+np.sin(2*np.pi*100*t)*.25;hg=ramp([(0,0),(T(8)-0.3,0),(T(8)+.3,1),(T(9)-.1,1),(T(9)+.6,0),(END,0)]);pass
# 8. crisis layer: fast low ostinato + taiko-like pulse when danger is near
g_ten=ramp([(0,0),(T(0)+.8,0),(T(1)-.3,.15),(T(1)+.6,.75),(T(2)+.9,1.0),(T(3)+1.0,.55),(T(4),.35),(T(5),.85),(T(5)+2.0,.4),(T(6)+.5,.15),(T(8)-.4,.2),(T(8)+.4,1.0),(T(9)+3.8,.85),(T(10)+.5,.4),(T(10)+2.0,0),(T(11)+.3,0),(T(11)+1.5,.55),(END-2.5,.45),(END-1,0),(END,0)])
step=60/140/4;ost=np.zeros(N);notes=[110,110,164.8,110,130.8,110,164.8,146.8]
k=0;x=0.0
while x<END:
    i=int(x*SR);n=int(step*.9*SR)
    if i+n<N:
        tt=np.arange(n)/SR;f=notes[k%8];w=(2*(tt*f%1)-1)*.6+np.sin(2*np.pi*f*tt)*.4
        ost[i:i+n]+=w*np.exp(-tt/.09)*(1.0 if k%4==0 else .6)
    x+=step;k+=1
ost=lp(ost,900)*g_ten
tk=np.zeros(N);x=0.0;k=0
while x<END:
    if k%4==0:
        i=int(x*SR);n=int(.35*SR)
        if i+n<N:
            tt=np.arange(n)/SR;tk[i:i+n]+=np.sin(2*np.pi*(60+50*np.exp(-tt/.02))*tt)*np.exp(-tt/.12)*(1.0 if k%8==0 else .55)
    x+=step;k+=1
tk*=g_ten
out+=np.stack([ost*.9,ost],1)*0.16+np.stack([tk,tk],1)*0.22
# reverb
ir_n=int(2.6*SR);irt=np.arange(ir_n)/SR
for ch in range(2):
    ir=rng.standard_normal(ir_n)*np.exp(-irt/0.9);ir[0]=6;ir/=np.abs(ir).sum()**.5*8
    wet=fftconvolve(out[:,ch],ir)[:N]
    out[:,ch]=out[:,ch]*0.75+wet*0.45
out=hp(out.T,28).T
out/=np.abs(out).max()/0.5
wavfile.write("bgm.wav",SR,(out*32767).astype(np.int16))
print("END",END)
