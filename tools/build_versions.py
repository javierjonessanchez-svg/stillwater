"""World English Bible, American Standard Version and Young's Literal Translation (all public domain) into app/data/bible/<id>/BOOK.json.
Usage: python3 -I tools/build_versions.py SOURCE_DIR   (web/ = npm package world-english-bible, ASV.json and YLT.json from scrollmapper/bible_databases)"""
import json,re,sys,os
S=sys.argv[1];A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/data/'
books=json.load(open(A+'books.json'));shape={b[0]:[len(c) for c in json.load(open(f'{A}bible/kjv/{b[0]}.json'))] for b in books}
sq=lambda s:re.sub(r'\s+([,.;:?!’”])',r'\1',re.sub(r'\s+',' ',s)).strip()
def write(v,out):
    os.makedirs(f'{A}bible/{v}',exist_ok=True);odd=[];empty=0;n=0
    for b in books:
        o=[]
        for ci,nv in enumerate(shape[b[0]]):
            got=out.get((b[0],ci+1),{});m=max([nv,*got]);row=[sq(got.get(i,'')) for i in range(1,m+1)]
            if m!=nv:odd.append(f'{b[0]} {ci+1}: {m} not {nv}')
            empty+=sum(not x for x in row);n+=len(row);o.append(row)
        json.dump(o,open(f'{A}bible/{v}/{b[0]}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(v,n,'verses,',empty,'empty, longer chapters:',odd)
for v in('ASV','YLT'):
    d=json.load(open(f'{S}/{v}.json'));out={}
    for i,b in enumerate(d['books']):
        for c in b['chapters']:
            for x in c['verses']:
                t=x['text'];t=re.sub(r'[\[\]{}]','',t).replace('--','—').replace('`','‘').replace("'",'’')
                t=re.sub(r'(^|[\s(—“])’(?=[A-Z])',r'\1‘',t);t=re.sub(r'(^|[\s(—‘])"',r'\1“',t).replace('"','”')
                out.setdefault((books[i][0],c['chapter']),{})[x['verse']]=t
    write(v.lower(),out)
out={}
for b in books:
    name=b[1].lower().replace(' ','');name={'psalm':'psalms'}.get(name,name)
    for x in json.load(open(f'{S}/web/package/json/{name}.json')):
        if x['type'] in('line text','paragraph text'):
            r=out.setdefault((b[0],x['chapterNumber']),{});r[x['verseNumber']]=r.get(x['verseNumber'],'')+' '+x['value']
# this edition prints the closing blessing of Romans after chapter 14: put it where the other versions have it
for i in(24,25,26):out['ROM',16][i+1]=out['ROM',14].pop(i)
write('web',out)
