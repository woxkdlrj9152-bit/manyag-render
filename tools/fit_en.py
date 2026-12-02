"""영어 녹음을 한국어판 문장 시작 시각에 맞춤 (장면을 그대로 재사용하기 위해).
사용: cd <vo_en> && python3 fit_en.py ../vo/timing.json"""
import json,subprocess,sys
ko=json.load(open(sys.argv[1]));sc=json.load(open('script.json'))
dur=lambda f:float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
END=ko[-1]['end'];out=[]
for i,o in enumerate(ko):
    st=o['start'];nxt=ko[i+1]['start'] if i+1<len(ko) else END+1.5
    slot=nxt-st-0.2;d=dur(f's{i}.mp3');tempo=min(1.3,max(1.08,d/slot))
    subprocess.run(['ffmpeg','-v','error','-y','-i',f's{i}.mp3','-af',f'atempo={tempo:.4f},aresample=44100','-ac','1',f'f{i}.wav'],check=True)
    nd=dur(f'f{i}.wav');out.append(dict(i=i,text=sc['sub'][i],start=round(st,3),end=round(st+nd,3),tempo=round(tempo,3)))
    print(i,round(d,2),round(slot,2),round(tempo,3),'OVER' if nd>slot+0.25 else '')
json.dump(out,open('timing.json','w'),ensure_ascii=False,indent=1)
inp=[];flt=[]
for k,o in enumerate(out):
    inp+=['-i',f"f{o['i']}.wav"];ms=int(o['start']*1000);flt.append(f"[{k}:a]adelay={ms}|{ms}[a{k}]")
flt.append(''.join(f'[a{k}]' for k in range(len(out)))+f'amix=inputs={len(out)}:normalize=0[o]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(flt),'-map','[o]','-ac','1','-ar','44100','narration.wav'],check=True)
