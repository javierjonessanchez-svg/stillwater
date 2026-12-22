"""Merge build/{comm,orig,xref} into one study file per chapter, copy key comments, list all files."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));L=lambda p:json.load(open(p,encoding='utf-8')) if os.path.exists(p) else {}
def W(p,o):
    os.makedirs(os.path.dirname(p),exist_ok=True);json.dump(o,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
for b,_,ch in L(R+'/app/data/books.json'):
    W(f'{R}/app/data/key/{b}.json',L(f'{R}/build/key/{b}.json'))
    for c in range(1,len(ch)+1):
        d={k:L(f'{R}/build/{n}/{b}/{c}.json') for k,n in (('c','comm'),('o','orig'),('x','xref'))}
        g={}  # grammar descriptions repeat a lot: store each once per chapter
        for ws in d['o'].values():
            for w in ws: w[4]=g.setdefault(w[4],len(g))
        d['g']=list(g)
        W(f'{R}/app/data/study/{b}/{c}.json',d)
fs=sorted(os.path.relpath(os.path.join(d,f),R+'/app') for d,_,n in os.walk(R+'/app/data') for f in n if f!='files.json')+sorted('fonts/'+f for f in os.listdir(R+'/app/fonts') if f.endswith('.woff2'))
W(R+'/app/data/files.json',fs)
print(len(fs),'files',round(sum(os.path.getsize(R+'/app/'+f) for f in fs)/1e6,1),'MB')
