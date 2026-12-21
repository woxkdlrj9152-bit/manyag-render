import subprocess, json, re
S=json.load(open("script.json"));TT=S["tts"];SUB=S["sub"]
GAP=[0.3,0.25,0.2,0.35,0.45,0.35,0.5,0.3,0.35,0.35,0.4,0.4,0.5,0.5,0.5]
TARGET=5.0
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
def trim(src,dst):
    r=subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af","silencedetect=n=-50dB:d=0.05","-f","null","-"],capture_output=True,text=True).stderr
    ss=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",r)];se=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",r)]
    D=dur(src);head=0.0;tail=D
    if ss and ss[0]<0.01 and se: head=se[0]
    if ss and (len(se)<len(ss)): tail=ss[-1]
    head=max(0,head-0.05);tail=min(D,tail+0.08)
    subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-af",f"atrim={head}:{tail},asetpts=N/SR/TB","-ar","44100","-ac","1",dst],check=True)
out=[];t=0.15
for i in range(len(TT)):
    fin=f"f{i}.wav"
    if True:
        trim(f"s{i}.mp3",f"t{i}.wav");d=dur(f"t{i}.wav");n=len(re.sub(r"[^가-힣0-9]","",TT[i]));rate=n/d
        tempo=1.12
        subprocess.run(["ffmpeg","-v","error","-y","-i",f"t{i}.wav","-af",f"atempo={tempo:.3f}",fin],check=True)
    d2=dur(fin)
    out.append({"i":i,"text":SUB[i],"start":round(t,3),"end":round(t+d2,3),"rate_before":round(rate,2)})
    t+=d2+(GAP[min(i,len(GAP)-1)] if i<len(TT)-1 else 0)
json.dump(out,open("timing.json","w"),ensure_ascii=False,indent=1)
inputs=[];flt=[]
for k,o in enumerate(out):
    inputs+=["-i",f"f{o['i']}.wav"];ms=int(o["start"]*1000);flt.append(f"[{k}]adelay={ms}|{ms}[a{k}]")
flt.append("".join(f"[a{k}]" for k in range(len(out)))+f"amix=inputs={len(out)}:normalize=0[m]")
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(flt),"-map","[m]","-ar","44100","narration.wav"],check=True)
for o in out: print(o["i"],o["start"],o["end"],o["rate_before"])
