"""story.json → 녹음 폴더 생성.
사용: python3 tools/story_build.py factory/stories/<ID>/story.json
만드는 것: src/s/<ID>/vo (KO 짧은판), src/s/<ID>/vo_en (EN 짧은판), src/s/<ID>L/vo (KO 긴판, 61초 이상)"""
import json,sys,os,shutil
S=json.load(open(sys.argv[1]));ID=S["id"];R=os.path.dirname(os.path.abspath(__file__))+"/.."
def w(d,hook,endq,lines,lang):
    os.makedirs(d,exist_ok=True)
    sub=[l[lang] for l in lines];tts=[l.get(lang+"_tts") or l[lang] for l in lines]
    json.dump({"hook":hook,"endq":endq,"sub":sub,"tts":tts},open(d+"/script.json","w"),ensure_ascii=False,indent=1)
    if lang=="ko": shutil.copy(R+"/tools/pace_ko.py",d+"/pace.py")
L=S["lines"];short=[l for l in L if not l.get("long_only")]
w(f"{R}/src/s/{ID}/vo",S["hook_ko"],S["end_ko"],short,"ko")
w(f"{R}/src/s/{ID}/vo_en",S["hook_en"],S["end_en"],short,"en")
w(f"{R}/src/s/{ID}L/vo",S["hook_ko"],S["end_ko"],L,"ko")
print("ok",ID,"짧은판",len(short),"줄 / 긴판",len(L),"줄")
