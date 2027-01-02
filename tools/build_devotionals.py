#!/usr/bin/env python3
"""The daily devotionals: tools/devotionals/en*.txt and es*.txt -> app/data/devotionals.json and devotionals_es.json
Written for Stillwater with AI help, from the passages themselves. Edit the text files, then run this.
  = LUK.2.30 | Title       one day, by the first verse of its reading
  plain lines              the part everybody reads
  t: living it | question | prayer     t under 18, y 18-29, a 30-64 and whoever chose no age, e 65 and over
  man 18: / woman 18:      and 30, 50, 65: men and women in the app's age ranges. All eight of a day, or none yet
  + LUK.2.30               go on with a day from an earlier file
  man: / woman:            when a day has no such eight, only where it makes a real difference
  need.grief:              for people who picked that in About you (names in app/needs.js)
Every quotation marked with quotation marks and a reference is checked word for word against BSB or Reina-Valera 1909."""
import json,re,glob,sys
R=__file__.rsplit('/',2)[0]+'/';J=lambda f:json.load(open(R+'app/data/'+f));BK=J('books.json');BOTH=[a+s for a in'ymoe'for s in'mw'] # men and women from 18, in each age range
ES=re.search(r"const ES='([^']+)'",open(R+'app/app.js').read())[1].split(',')
NEEDS=set(re.findall(r'^(\w+):\{name:',open(R+'app/needs.js').read(),re.M));words=lambda t:' '.join(re.findall(r"[^\W_]+",t.lower()));bad=[];loose=[];B={}
def bible(v,b):
    if(v,b)not in B:B[v,b]=J(f'bible/{v}/{b}.json')
    return B[v,b]
def build(lang):
    es=lang=='es';v='rv1909'if es else'bsb';name={(ES[i]if es else k[1]):k[0]for i,k in enumerate(BK)};name['Salmo'if es else'Psalm']='PSA'
    alt='|'.join(sorted(map(re.escape,name),key=len,reverse=True));q=r'«([^»]+)»'if es else r'“([^”]+)”'
    days={x[0]:x for d in[J('daily_es.json'if es else'daily.json')]for x in d['days']+list(d['special'].values())};out={};cur=None
    for f in sorted(glob.glob(R+f'tools/devotionals/{lang}*.txt')):
        for l in open(f):
            l=l.strip().replace("'",'’')
            if not l:continue
            if l[0]=='=':
                i,t=[x.strip()for x in l[1:].split('|')];assert i in days and i not in out,i;cur=out[i]={'t':t,'p':[],'a':{},'n':{}}
            elif l[0]=='+':cur=out[l[1:].strip()]
            elif m:=re.match(r'(man|woman) (18|30|50|65): (.+)',l):
                p=[x.strip()for x in m[3].split(' | ')];assert len(p)==3,l[:60];k={'18':'y','30':'m','50':'o','65':'e'}[m[2]]+m[1][0];assert k not in cur['a'],l[:60];cur['a'][k]=p
            elif m:=re.match(r'([tyae]): (.+)',l):
                p=[x.strip()for x in m[2].split(' | ')];assert len(p)==3,(i,l[:60]);cur['a'][m[1]]=p
            elif m:=re.match(r'(man|woman): (.+)',l):cur[m[1][0]]=m[2]
            elif m:=re.match(r'need\.(\w+): (.+)',l):assert m[1]in NEEDS,(i,m[1]);cur['n'][m[1]]=m[2]
            else:cur['p'].append(l)
    for i,d in out.items():
        assert set(d['a'])in({*'tyae'},{*'tyae',*BOTH})and 3<=len(d['p'])<=6 and d['n'],i
        b,c,_=i.split('.');chap=words(' '.join(bible(v,b)[int(c)-1])+' '+days[i][1])
        for t in d['p']+[x for a in d['a'].values()for x in a]+list(d['n'].values())+[d.get('m',''),d.get('w','')]:
            for r in re.finditer(rf'\(({alt}) (\d+):(\d+)(?:–(\d+))?\)',t):
                n=int(r[4]or r[3]);assert n<=len(bible(v,name[r[1]])[int(r[2])-1]),(i,r[0])
                before=re.split(r'\([^)]*\d:\d[^)]*\)',t[:r.start()])[-1];text=words(' '.join(bible(v,name[r[1]])[int(r[2])-1][int(r[3])-1:n]))
                for s in re.findall(q,before):
                    if words(s)not in text and words(s)not in chap:bad.append((lang,i,r[0],s))
            for s in re.findall(q,re.sub(rf'{q}[^“«]*?\((?:{alt}) \d+:\d+(?:–\d+)?\)','',t)):
                if words(s)not in chap:loose.append((lang,i,s))
        if es:
            for t in d['p']:assert not re.search('[“”]',t),i
    return out
en,es=build('en'),build('es');assert list(en)==list(es),set(en)^set(es)
for i in en:
    assert set(en[i]['n'])==set(es[i]['n'])and set(es[i]['a'])<=set(en[i]['a']),i # one language may have men and women apart before the other; that one then goes by age
    assert('m'in en[i],'w'in en[i])==('m'in es[i],'w'in es[i]),i
for x in bad:print('NOT IN THE BIBLE TEXT',*x)
if'-v'in sys.argv:
    for x in loose:print('quoted words that are not from this chapter:',*x)
if bad:sys.exit(1)
for f,d in(('devotionals',en),('devotionals_es',es)):json.dump(d,open(f'{R}app/data/{f}.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(en),'days in both languages; men and women apart:',*(sum('ym'in d['a']for d in x.values())for x in(en,es)),'(English, Spanish)')
