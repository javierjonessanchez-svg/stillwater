"""Versión Biblia Libre (© 2025 Jonathan Gallagher, CC BY-SA 4.0) into app/data/bible/vbl/BOOK.json.
Usage: python3 -I tools/build_vbl.py FILE.zip   (spavbl_usfm.zip from https://ebible.org/Scriptures/spavbl_usfm.zip)
Not a word is changed. Footnotes, Strong's numbers, speakers' names and Hebrew letter headings are left out; psalm titles go to psalm_titles_vbl.json."""
import json,re,sys,os,zipfile
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/data/';books=json.load(open(A+'books.json',encoding='utf-8'))
z=zipfile.ZipFile(sys.argv[1]);src={}
for n in z.namelist():
    m=re.fullmatch(r'(\d\d)-([A-Z0-9]{3})spavbl\.usfm',n)
    if m and m[2]!='FRT':src[m[2]]=z.read(n).decode('utf-8-sig')
def plain(t):
    t=re.sub(r'\\f .*?\\f\*','',t,flags=re.S);t=re.sub(r'\\w ([^|\\]*)(?:\|[^\\]*)?\\w\*',r'\1',t);t=re.sub(r'\\it\*? ?','',t)
    assert '\\' not in t and '|' not in t,t[:200]
    return re.sub(r'\s+',' ',t).strip()
out={};titles={}
for b,*_ in books:
    t=re.sub(r'\\f .*?\\f\*','',src[b],flags=re.S);o=[];cur=None
    for l in re.split(r'\n(?=\\)',t.replace('\r','')):
        k=re.match(r'\\([a-z]+\d*) ?',l);tag=k[1];rest=l[k.end():]
        if tag=='c':o.append([]);assert int(rest)==len(o),(b,rest)
        elif tag=='v':
            v,rest=re.match(r'(\d+) ?(.*)',rest,re.S).groups();assert int(v)==len(o[-1])+1,(b,len(o),v);o[-1].append(plain(rest))
        elif tag in('p','q1'):
            s=plain(rest)
            if s:assert o and o[-1],(b,len(o),s[:80]);o[-1][-1]=(o[-1][-1]+' '+s).strip()
        elif tag=='d':titles[len(o)]=plain(rest) if b=='PSA' else print('title outside Psalms',b,len(o),rest[:80])
        elif tag not in('id','h','toc1','toc2','toc3','mt1','qa','sp'):raise SystemExit((b,tag))
    out[b]=o
os.makedirs(A+'bible/vbl',exist_ok=True)
for b,x in out.items():
    want=next(k[2] for k in books if k[0]==b)
    if [len(c) for c in x]!=want:print('verse counts differ',b,[(i+1,len(c),w) for i,(c,w) in enumerate(zip(x,want)) if len(c)!=w])
    for i,c in enumerate(x):
        for j,t in enumerate(c):
            if not t:print('empty',b,i+1,j+1)
    json.dump(x,open(f'{A}bible/vbl/{b}.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,separators=(',',':'))
json.dump({str(k):v for k,v in titles.items() if v},open(A+'psalm_titles_vbl.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,separators=(',',':'))
print(sum(len(c) for x in out.values() for c in x),'verses,',len(titles),'psalm titles')
