"""Reina-Valera 1909 (public domain) into app/data/bible/rv1909/BOOK.json.
Usage: python3 -I tools/build_spanish.py DIR   (DIR holds spaRV1909_vpl.txt from https://ebible.org/Scriptures/spaRV1909_vpl.zip)
Not a word is changed, apart from nine slips of whoever typed this copy (TYPO). Verses are numbered as in the other versions, psalm titles go to psalm_titles_es.json, and the printer's marks go:
brackets round added words, and capitals for the first word of a chapter."""
import json,re,sys,os,collections
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/data/';books=json.load(open(A+'books.json'))
src=[];
for l in open(sys.argv[1]+'/spaRV1909_vpl.txt',encoding='utf-8-sig'):
    b,ref,*t=l.rstrip('\n').split(' ',2);c,v=map(int,ref.split(':'));src.append((b,c,v,(t or[''])[0].strip()))
names=list(dict.fromkeys(x[0] for x in src));assert len(names)==66;N=dict(zip(names,[b[0] for b in books]))
D=collections.defaultdict(list)
for b,c,v,t in src:D[N[b]].append([c,v,t])
# this edition ends some chapters elsewhere and leaves the last verses empty. The running text is cut where the other versions cut it
CUT={('NUM',13,33):['También vimos allí'],('NUM',30,16):['Estas son las'],('1SA',24,22):['Entonces David juró'],('2SA',20,25):['é Ira Jaireo'],('JOB',35,15):['por eso Job abrió'],
 ('JOB',39,30):['Ella habita','Desde allí acecha','Sus pollos chupan','A más de eso','¿Es sabiduría','Y respondió Job','He aquí que yo','Una vez hablé'],
 ('1KI',22,53):['Porque sirvió á Baal'],('1CH',1,30):['Jetur, Naphis'],('1CH',21,30):['Mas David no pudo'],('2CH',33,10):['por lo cual'],('JDG',14,20):['Y la mujer de Samsón'],
 ('HOS',12,14):['Enojado ha Ephraim'],('JON',2,10):['Y mandó Jehová'],('ACT',19,40):['Y habiendo dicho esto'],('2CO',13,12):['Todos los santos']}
JOIN={('1KI',22,44),('1CH',1,32),('1CH',21,16),('JDG',14,19)} # these belong to the verse before
out={}
for b,_,shape in [(x[0],x[1],x[2]) for x in books]:
    run=[]
    for c,v,t in D[b]:
        if not t:continue
        parts=[t]
        for m in CUT.get((b,c,v),[]):
            assert parts[-1].count(m)==1,(b,c,v,m);i=parts[-1].index(m);parts[-1:]=[parts[-1][:i].strip(),parts[-1][i:]]
        if(b,c,v) in JOIN:run[-1]+=' '+parts.pop(0)
        run+=parts
    want=sum(shape)
    if len(run)!=want:print(b,'has',len(run),'verses, wants',want)
    o=[];i=0
    for n in shape:o.append(run[i:i+n]);i+=n
    out[b]=o
# who carried each letter from where is a later note, not part of the letter
NOTE=re.compile(r'(Amén\.) (?:(?:Fué e|E)scrita |Enviada |La (?:primera|segunda) |A (?:Tito|Filemón)).*$')
for b in out:
    t=out[b][-1][-1];u=NOTE.sub(r'\1',t)
    if u!=t:print('note taken off',b,'|',t[len(u):].strip());out[b][-1][-1]=u
out={b:[[re.sub(r'\s+',' ',re.sub(r'[\[\]]','',t)).strip() for t in c] for c in x] for b,x in out.items()}
TYPO=[('HEB', 12, 2, 'en al autor', 'en el autor'), ('PSA', 66, 19, 'antendió', 'atendió'), ('2CH', 7, 14, 'cuales ni nombre', 'cuales mi nombre'), ('ISA', 31, 8, 'cuhillo', 'cuchillo'), ('LAM', 3, 11, 'depedazóme', 'despedazóme'), ('1CH', 2, 39, 'engedró', 'engendró'), ('PSA', 94, 6, 'extanjero', 'extranjero'), ('EXO', 20, 21, 'osbcuridad', 'oscuridad'), ('ISA', 25, 2, 'reedeficada', 'reedificada')]
for b,c,v,x,y in TYPO:t=out[b][c-1][v-1];assert t.count(x)==1,(b,c,v);out[b][c-1][v-1]=t.replace(x,y)
# Psalm 119 prints the Hebrew letter's name before every eighth verse. No other version here does
for i in range(0,176,8):
    t=out['PSA'][118][i];u=re.sub(r'^[A-Z]+\b[.,]? (?=\S)','',t);assert u!=t,(i,t);out['PSA'][118][i]=u
# the first word of a chapter is in capitals. In the psalms it also shows where the title ends
CAP=r'A-ZÁÉÍÓÚÜÑ';low=collections.Counter(w for x in out.values() for c in x for t in c for w in re.findall(r"(?<=[a-záéíóúñ,;] )[\wÁÉÍÓÚÑáéíóúñ]+",t))
def small(m):
    o=[]
    for i,w in enumerate(re.split(r'(\W+)',m[0])):
        lw=w.lower();o.append(w if not re.fullmatch(f'[{CAP}]+',w) else lw if low[lw]>=low[lw.capitalize()] else lw.capitalize())
    t=''.join(o);return re.sub(r'\w',lambda k:k[0].upper(),t,count=1)
titles={}
for b,x in out.items():
    for ci,c in enumerate(x):
        t=c[0];m=re.search(f'(?:(?<![\\w])[{CAP}]+[ -]+)*(?<!\\w)[{CAP}]{{2,}}(?!\\w)(?:[ -]+[{CAP}]{{2,}}(?!\\w))*',t)
        if not m or(b!='PSA' and m.start()>3):
            if b=='PSA' or len(sys.argv)>2:print('no capitals',b,ci+1,t[:70])
            continue
        head=t[:m.start()];mark=re.search(r'[¿¡(«]+$',head);cut=mark.start() if mark else m.start()
        if b=='PSA' and head[:cut].strip():titles[str(ci+1)]=head[:cut].strip()
        elif b!='PSA':cut=0
        c[0]=t[cut:m.start()]+small(m)+t[m.end():]
# and where a chapter of this edition now starts inside one
for b,c,v in (('NUM',12,16),('NUM',29,40),('1SA',23,29),('2CH',33,25),('JOB',38,39),('JOB',40,6),('HOS',11,12),('JON',1,17),('LUK',1,5)):
    x=out[b][c-1];x[v-1]=re.sub(f'(?:[{CAP}]+ )*[{CAP}]{{2,}}(?![\\w])',small,x[v-1],count=1)
os.makedirs(A+'bible/rv1909',exist_ok=True)
for b,x in out.items():
    assert [len(c) for c in x]==next(k[2] for k in books if k[0]==b),b;assert all(t for c in x for t in c),b
    json.dump(x,open(f'{A}bible/rv1909/{b}.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(titles,open(A+'psalm_titles_es.json','w'),ensure_ascii=False,separators=(',',':'))
print(sum(len(c) for x in out.values() for c in x),'verses,',len(titles),'psalm titles')
