"""대본을 고친 뒤: 녹음 폴더 script.json을 새로 만들고, 문장이 바뀐 녹음(s{i}.mp3)만 지운다.
사용: python3 tools/story_rerecord.py factory/stories/<ID>/story.json
그다음 커밋·푸시하고 story_tts.yml을 다시 실행하면 바뀐 문장만 새로 녹음된다."""
import json,sys,os,subprocess
P=sys.argv[1];ID=json.load(open(P))["id"];R=os.path.dirname(os.path.abspath(__file__))+"/.."
D=[f"{R}/src/s/{ID}/vo",f"{R}/src/s/{ID}L/vo",f"{R}/src/s/{ID}/vo_en"]
old={d:(json.load(open(d+"/script.json"))["tts"] if os.path.exists(d+"/script.json") else []) for d in D}
subprocess.run([sys.executable,f"{R}/tools/story_build.py",P],check=True)
n=0
for d in D:
    new=json.load(open(d+"/script.json"))["tts"]
    for i,t in enumerate(new):
        if i<len(old[d]) and old[d][i]==t: continue
        f=f"{d}/s{i}.mp3"
        if os.path.exists(f): os.remove(f);n+=1;print("다시 녹음:",os.path.relpath(f,R),"→",t)
    for i in range(len(new),len(old[d])):
        f=f"{d}/s{i}.mp3"
        if os.path.exists(f): os.remove(f);print("삭제(줄 줄어듦):",os.path.relpath(f,R))
print(f"지운 녹음 {n}개. 이제 커밋·푸시 후 story_tts.yml 실행.")
