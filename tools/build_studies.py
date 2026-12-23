"""Studies: tools/studies.txt -> app/data/studies.json. Stops if a passage doesn't exist, or a quotation isn't in the passage's book."""
import json,re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C={}
def book(b):
    if b not in C:C[b]=json.load(open(f'{R}/app/data/bible/bsb/{b}.json',encoding='utf-8'))
    return C[b]
norm=lambda t:re.sub(r'\s+',' ',re.sub(r'[^a-z ]','',re.sub(r'[-—–]',' ',t.lower()))).strip()
def spans(p):  # MAT.5.1-16  ISA.40.9-11,28-31  GEN.1.31-2.3
    b,c,r=p.split('.',2);o=[]
    for x in r.split(','):
        m=re.fullmatch(r'(\d+)-(?:(\d+)\.)?(\d+)',x);v,c2,w=int(m[1]),int(m[2] or c),int(m[3]);B=book(b)
        assert 1<=v<=len(B[int(c)-1]) and w<=len(B[c2-1]) and (c2,w)>(int(c),v),p;o.append([int(c),v,c2,w])
    return b,o
# our own words in quotation marks, not Scripture
OWN=['how long lord','i was thinking of you','if only you had been here','whats it been like for you lately','im a child of god','what really hurt was','i let go of what they owe me','is there anything im not seeing','lord this is for you','nothing you do can stop me loving you','father i am your child','father ive sinned and im home','lord you forgave me i let go of what they owe me','jesus who are you','ive sinned i believe you died and rose for me be my lord','lord carry me today','lord i trust you','what do you think god wants to change in me']
out=[];bad=[]
for l in open(R+'/tools/studies.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l or l[0]=='#':continue
    if l[0]=='@':i,t,s=l[1:].split('|');out.append({'id':i,'t':t,'s':s,'d':[]});continue
    f=l.split('|');assert len(f)==5,l[:60];b,o=spans(f[1]);n=sum(sum(1 for c in range(a,c2+1) for v in range(1,len(book(b)[c-1])+1) if (a,v1)<=(c,v)<=(c2,w)) for a,v1,c2,w in o)
    every=norm(' '.join(' '.join(c) for c in book(b)))
    for q in re.findall(r'“([^”]{12,}?)[.,…]?”',f[2]+' '+f[3]+' '+f[4]):
        if norm(q) not in every and norm(q) not in OWN:bad.append((out[-1]['id'],f[1],q))
    if n>31:bad.append((out[-1]['id'],f[1],f'{n} verses'))
    out[-1]['d'].append([f[0],b,o,f[2],f[3],f[4]])
assert not bad,bad
# Teaching comes only from published work: Tyndale Open Study Notes (argument 1: the eng/json folder of github.com/BibleAquifer/AquiferOpenStudyNotes, CC BY-SA 4.0)
# and the public domain commentaries already in the app. The "closer look" text above is only a search query for choosing them. It is never published.
import sys,html,math,collections
SRC=sys.argv[1];ORDER=[x[0] for x in json.load(open(R+'/app/data/books.json'))];BK={b:i+1 for i,b in enumerate(ORDER)}
def words(t):return [re.sub(r"(ing|ed|es|s|ly)$",'',w) for w in re.findall(r'[a-z]{3,}',t.lower().replace('’',"'")) if w not in STOP]
STOP=set('the and for that this with from they them their his him her she was were are has had have not but you your our who what when where which will would into out all one also then than there these those been being about because can could did does its may more most says said'.split())
REF=r'(?:\d\s)?[A-Z][a-z]+(?: of [A-Z][a-z]+)?\s\d+[\d:–,;\s-]*'
def clean(h):
    h=re.sub(r'</?(ul|ol)>','',h);h=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',h))).strip().replace("'",'’')
    h=re.sub(r'\s*\((?:see|see also|compare|also see|for example,|for more[^)]*see)[^()]*\)','',h);h=re.sub(r'\s*\([^()]*\d+:\d+[^()]*\)','',h)
    h=re.sub(r'([a-z][.!?”])(?=[A-Za-z]{3,})',r'\1 ',h)
    return re.sub(r'"([^"]*)"',r'“\1”',re.sub(r'\s+([.,;])',r'\1',h)).strip()
def notes(b):
    o=[]
    for a in json.load(open(f'{SRC}/{BK[b]:02d}.content.json',encoding='utf-8')):
        p=a['associations']['passage'][0];s,e=[(int(p[k][2:5]),int(p[k][5:8])) for k in('start_ref','end_ref')]
        for x in re.findall(r'<li><p>(.*?)(?=</p></li><li>|</p></li></ul>$)',a['content']) or [a['content']]:
            t=clean(x)
            if 90<=len(t)<=560 and t[-1] in '.!?”' and not re.search(r'manuscript|Hebrew text|Greek text|Dead Sea|Septuagint|Masoretic|not clear whether|uncertain|literally',t) and not re.match(r'(And|But|So|Then|These|This is why)\b|\S+\s?\S*\. ',t) and (t[0].isupper() or t[0]=='“' or ':' in t[:120]):o.append((s,e,t))
    return o
NT={};
def rank(q,c,text):
    df=collections.Counter(w for x in c for w in set(words(text(x))));N=len(c);Q=collections.Counter(words(q))
    def sc(x):
        w=collections.Counter(words(text(x)));n=math.sqrt(sum(w.values())) or 1
        return sum(min(Q[k],2)*min(v,2)*math.log(1+N/df[k])**2 for k,v in w.items() if k in Q)/n
    return sorted(c,key=lambda x:-sc(x))
GOOD='god jesus christ lord love faith trust grace mercy hope forgive pray comfort spirit people heart life promise save care wisdom power'
SKIP=[l.rstrip('\n').split('|') for l in open(R+'/tools/studies_skip.txt',encoding='utf-8') if l[0]!='#']
def study(b,sp,q,at=('',0)):
    if b not in NT:NT[b]=notes(b)
    inn=lambda s,e:any((e>=(c,v) and s<=(c2,w)) for c,v,c2,w in sp);c=[x for x in NT[b] if inn(x[0],x[1])];tight=[x for x in c if any((x[0]>=(k,v) and x[1]<=(k2,w)) for k,v,k2,w in sp)];c=tight if len(tight)>=2 else c
    n=sorted(rank(q+' '+GOOD,c,lambda x:x[2])[:3],key=lambda x:x[0]);old=[]
    for ch in sorted({k for c1,_,c2,_ in sp for k in range(c1,c2+1)}):
        for a,l in json.load(open(f'{R}/app/data/study/{b}/{ch}.json',encoding='utf-8'))['c'].items():
            for v,w,t in l:
                if v and inn((ch,v),(ch,w)):
                    for p in t.split('\n\n'):
                        st=re.split(r'(?<=[.!?])\s+(?=[A-Z“])',re.sub(r'\s+',' ',p).strip())
                        for i in range(len(st)):
                            y=''
                            for s in st[i:i+4]:
                                y=(y+' '+s).strip()
                                if 130<=len(y)<=380 and y[0].isupper() and y[-1] in '.!?' and y.count('“')==y.count('”') and y.count('(')==y.count(')') and not re.search(r'[Α-ωא-ת]|\b(Comp|cf|viz|vulgate|Heb|Gr|ver|Rom|Cor|Gen|Isa|Psa)\.|\[|—\w+\.$|\bLXX',y) and not re.match(r'(But|And|For|So|Thus|Hence|Therefore|This|These|He |It |They|Nor|Or|Yet|Then|Such|That|Here|Now)\b',y):old.append((a,y))
    warm=[x for x in old if x[0] in('henry','meyer','spurgeon') and re.search(r'\b(we|us|our|you|your|thy|thee|God|Lord|Christ|Jesus)\b',x[1]) and not re.search(r'\b(wrath|vengeance|hell|damn|popish|papist|Jews|heathen|tyrant)',x[1])]
    no=[x[2] for x in SKIP if (x[0],int(x[1]))==at];ok=lambda t:not any(t.replace('’',"'").startswith(n.replace('’',"'")) for n in no)
    n=[x for x in sorted(rank(q+' '+GOOD,[x for x in c if ok(x[2])],lambda x:x[2])[:3],key=lambda x:x[0])]
    o=[] if '*' in no else rank(q+' '+GOOD,[x for x in warm or old if ok(x[1])],lambda x:x[1])[:1]
    f=lambda s,e:f'{s[1]}' if s==e else f'{s[1]}–{e[1]}' if s[0]==e[0] else f'{s[0]}:{s[1]}–{e[0]}:{e[1]}'
    return {'n':[[f(s,e),t] for s,e,t in n],'q':list(o[0]) if o else None}
os.makedirs(R+'/app/data/studies',exist_ok=True)
for f in os.listdir(R+'/app/data/studies'):os.remove(f'{R}/app/data/studies/{f}')
few=[]
def put(i,l):
    few.extend((i,k+1,len(x['n']),bool(x['q'])) for k,x in enumerate(l) if len(x['n'])<2 or not x['q'])
    json.dump(l,open(f'{R}/app/data/studies/{i}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
# Added to a day: m = a modern teacher's own words with the credit each owner asks for; w = videos; a, c, f, k = the arguments, two sides and checks (tools/answers.py).
sys.dont_write_bytecode=True;sys.path.insert(0,R+'/tools');import answers
MOD=json.load(open(R+'/tools/teachers.json',encoding='utf-8'));WATCH=collections.defaultdict(list)
for l in open(R+'/tools/watch.txt',encoding='utf-8'):
    if l[0]!='#':
        k,who,t,v=l.rstrip('\n').split('|');assert re.fullmatch(r'[\w-]{11}',v),l;WATCH[k].append([who,t,v])
DAYS={f"{s['id']}.{i+1}" for s in out for i in range(len(s['d']))};IDS={s['id'] for s in out}
assert not (set(MOD)|set(answers.A))-DAYS and not set(WATCH)-DAYS-IDS,((set(MOD)|set(answers.A))-DAYS,set(WATCH)-DAYS-IDS)
def by(m):
    if m['type']=='ebook':return '© Desiring God. Website: desiringGod.org'
    return f"© Ligonier Ministries {m['year']}. Used by permission of Ligonier Ministries."
def extra(k,x):
    if k in MOD:
        m=MOD[k];assert len(m['text'].split())<=250,k;x['m']={**{y:m[y] for y in('who','title','year','url','text')},'by':by(m)}
    x.update(answers.A.get(k,{}))
    if k in WATCH:x['w']=WATCH[k]
    return x
for s in out:
    put(s['id'],[extra(f"{s['id']}.{k+1}",study(d[1],d[2],' '.join([d[0],d[3],d[4]]),(s['id'],k+1))) for k,d in enumerate(s['d'])]);s['d']=[[d[0],d[1],d[2],d[4],d[5]] for d in s['d']]
for b in('JAS','PHP','RUT','MRK','JHN','ACT','PRO'):put('b-'+b,[study(b,[[c+1,1,c+1,len(v)]],' '.join(v)[:600]) for c,v in enumerate(book(b))])
json.dump(out,open(R+'/app/data/studies.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump({'p':answers.P,'g':answers.G,'w':{k:v for k,v in WATCH.items() if k in IDS}},open(R+'/app/data/share.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
F=R+'/app/data/files.json';json.dump(sorted(x for x in json.load(open(F)) if not x.startswith('data/studies') and x not in('data/studies.json','data/share.json'))+['data/share.json','data/studies.json']+['data/studies/'+x for x in sorted(os.listdir(R+'/app/data/studies'))],open(F,'w'),separators=(',',':'))
print(len(out),'studies',sum(len(s['d']) for s in out),'days; thin:',few)
