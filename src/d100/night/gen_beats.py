import json,sys
src,out,tail=sys.argv[1],sys.argv[2],float(sys.argv[3])
t=json.load(open(src))
keys={"wake":"눈을 떠","under":"침대 밑","dust":"먼지 뭉치","small":"몸이 작아지면","area":"몸집에 비해","cold":"찬 공기","mice":"생쥐","drain":"당신 몸의 열","two":"오늘 밤 잘 곳","q":"당신이라면","ans":"정답은","tissue":"휴지는","camp":"캠핑","curl":"깊숙이","warm":"온기가"}
K={}
for k,s in keys.items():
    for i,o in enumerate(t):
        if s in o["text"]:K[k]=o["start"];break
K["endv"]=t[-1]["end"]
END=round(t[-1]["end"]+tail,3)
open(out,"w").write("window.BEATS="+json.dumps({"T":[o["start"] for o in t],"K":K,"END":END})+";")
print(K,END)
