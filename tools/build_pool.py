"""app/data/pool.json: cards for the For You feed.
{"t":[topics],"v":[[ref, BSB text, weight 0-99, [topic numbers], author?, sentence?],...],"w":[[Strong's no., word, letters, meaning, definition, times used, ref],...]}
Weight = how often other verses point to this one (OpenBible.info votes, CC BY). Topics spread from themes.js along the same links."""
import json,re,io,os,zipfile,math,collections as C
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/';S='/tmp/claude-0/s/352347717357/scratchpad/src'
J=lambda p:json.load(open(R+'data/'+p))
books=[b[0] for b in J('books.json')];bible={b:J(f'bible/bsb/{b}.json') for b in books}
raw=open(R+'themes.js').read().split('THEMES=',1)[1];themes={m[0]:m[1].split() for m in re.findall(r"'([^']+)':s\('([^']+)'\)",raw)};T=list(themes)
OS='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split();M=dict(zip(OS,books))
def ref(s):
    b,c,v=s.split('.');return f'{M[b]}.{c}.{v}'
deg=C.Counter();adj=C.defaultdict(C.Counter)
z=zipfile.ZipFile(S+'/bible-cross-references/data/raw/openbible-cross-references.zip')
for l in io.TextIOWrapper(z.open('cross_references.txt'),encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)<3 or not p[2].lstrip('-').isdigit() or int(p[2])<=0: continue
    a=ref(p[0]);b0=ref(p[1].split('-')[0]);n=int(p[2]);deg[b0]+=n**.5
    if '-' not in p[1]: adj[a][b0]+=n;adj[b0][a]+=n
TITLE=re.compile(r'^(?:(?:For the choirmaster|To the tune|With stringed|According to|A (?:Psalm|Maskil|Miktam|song|prayer|petition|Shiggaion|love song)|Of (?:David|Solomon|Asaph|the sons)|By |Of )[^.]*\.\s*(?:(?:When|Concerning|After)[^.]*\.\s*)?)+',re.I)
OUT={l.split('|')[0] for l in open(R+'../tools/quotes_out.txt')} # lines we leave out, and why
ALONE={l.split('|')[0] for l in open(R+'../tools/alone_out.txt')} # verses that say nothing good, or nothing at all, without the ones around them
text=lambda r:(lambda b,c,v:bible[b][int(c)-1][int(v)-1])(*r.split('.'))
START=re.compile(r'^[“‘]?(And|But|Then|So|Therefore|For|Now|Or|Nor|Because|Yet|Also|He|She|They|It|His|Their|These|Those|This|That|Thus|Which|Who|Whose|When he|After|Likewise|Moreover|Instead|Rather|Otherwise|Again|Meanwhile|Next|When|While|Early|As|On|Still|There they|See|Listen to|At|In the|During|Once|One day|Some|Here|Even so|Consequently|Accordingly|Finally|Such)\b')
STORY=re.compile(r'\b(cubits?|shekels|son of [A-Z]\w+,|the sons of|clans?|ephah|bases|curtains|talents|begat|father of [A-Z]|years old|reigned|descendants of|priest shall|burnt offering|unclean|discharge|foreskins?|concubines?|prostitutes?|adulter\w+|sexual\w*|harlots?|whore\w*|slaughter\w*|womb|desolat\w*|desolation|swords?|devour\w*|plunder\w*|corpses?|carcass\w*|flogg\w*|enemies’? (?:heads|necks)|landowner|vineyards?|went (?:to|out|up|down|into|away)|arrived|departed|replied|answered|asked him|came to|returned to|sent (?:word|messengers)|named|circumcis\w*|Levites?|oxen|goats?|bulls?|rams?|pharaoh)\b',re.I)
def alone(t,seed):
    if not(28<=len(t)<=230) or t[-1] not in '.!?”’' or t.count('“')!=t.count('”') or STORY.search(t): return False
    return seed or not START.match(t) and t.lstrip('“‘')[0].isupper()
score={}
for i,k in enumerate(T):
    for r in themes[k]: score.setdefault(r,C.Counter())[i]+=9
one=C.defaultdict(C.Counter)
for r,s in score.items():
    for q,n in adj[r].items():
        for i in s: one[q][i]+=min(n,40)**.5/ (1+math.log(1+len(adj[q])))
KEY={'Faith':r'faith|believ\w+|trust\w*','Creation':r'heavens|earth|sea|stars|sun|moon|mountains?|created?|maker','Justice':r'justice|poor|needy|oppress\w*|widow|fatherless|righteously','Salvation':r'sav(?:e|es|ed|ior)|salvation|redeem\w*|redemption|eternal life','Obedience':r'obey\w*|command(?:s|ments?)|walk in|deeds|keep my|precepts|statutes','Holy Spirit':r'(?:the|holy|my|his) spirit\b(?! of the)','Joy':r'joy\w*|rejoic\w*|glad\w*','Courage':r'afraid|fear not|courage\w*|do not fear','Humility':r'humbl\w*|humility|pride|proud|lowly','Speech':r'tongues?|lips|words?|speak\w*|mouth','Peace':r'peace|rest\b','Love':r'loves?\b|loved|loving','Hope':r'hope\w*|wait for','Prayer':r'pray\w*|call on|cry out|ask','Forgiveness':r'forgiv\w*|mercy|merciful|compassion\w*','Wisdom':r'wis(?:e|dom)|understanding|foolish|fools?','Strength':r'strength\w*|strong|refuge|fortress|shield','Gratitude':r'thank\w*|praise','Grief':r'weep\w*|tears|mourn\w*|broken|grie\w+|sorrow\w*'}
seeds=set(score);T+=[k for k in KEY if k not in T];RX=[(T.index(k),re.compile(r'\b(?:'+x+r')',re.I)) for k,x in KEY.items()];WJ=T.index('Words of Jesus');key={b:J(f'key/{b}.json') if os.path.exists(R+f'data/key/{b}.json') else {} for b in books}
# keep whole categories in: history and prophets have fewer links than Paul, so rank inside each book group too
grp=lambda b:next(i for i,e in enumerate((5,17,22,39,43,44,65,66)) if books.index(b)<e)
cand=[]
for b in books:
    for c,ch in enumerate(bible[b],1):
        for v,t in enumerate(ch,1):
            r=f'{b}.{c}.{v}'
            if b=='PSA' and v==1: t=TITLE.sub('',t)
            if b=='JOB' and re.match(r'(4|5|8|11|15|18|20|22|25)$',str(c)): continue  # Job's friends: God says they did not speak rightly about Him (Job 42:7)
            if t and r not in ALONE and alone(t,r in seeds): cand.append((deg[r],r,t))
cand.sort(reverse=True);quota={0:60,1:70,2:480,3:260,4:330,5:35,6:560,7:50};used=C.Counter();keep=[]
for d,r,t in cand:
    g=grp(r[:3])
    if r in seeds or used[g]<quota[g]: used[g]+=1;keep.append((d,r,t))
top=max(d for d,_,_ in keep);v=[]
for d,r,t in keep:
    s=C.Counter(one[r]);s.update(score.get(r,{}));
    if r not in seeds: s.pop(WJ,None)
    if r[:3] in('MAT','MRK','LUK','JHN') and '“' in t: s[WJ]+=1.2
    for i,x in RX: s[i]+=1.1*len(x.findall(t))
    best=[i for i,n in s.most_common(3) if n>=.9]
    k=key[r[:3]].get(r.split('.')[1],{}).get(r.split('.')[2]);v.append([r,t,round(99*(d/top)**.5),best]+(k if k and r not in OUT else []))
# words worth meeting on their own
W='G26 G25 G5368 G5485 G4102 G1680 G1515 G3056 G4151 G5479 G4561 G5590 G2222 G166 G225 G1343 G1344 G629 G3340 G3341 G859 G2288 G4982 G4990 G932 G1577 G2842 G1248 G3870 G3875 G5281 G3115 G4239 G5012 G4678 G1411 G1849 G1391 G40 G38 G3107 G2316 G2962 G5547 G5207 G3962 G721 G3144 G2098 G4335 G3563 G2588 G4893 G1656 G4698 G2307 G5046 G1981 G3306 G5055 H2617 H7965 H7307 H5315 H539 H530 H571 H6664 H4941 H3444 H3467 H1350 H7307 H8416 H1984 H3034 H157 H160 H7355 H7356 H2603 H2580 H6942 H6944 H3519 H1285 H8451 H1697 H3820 H3824 H2451 H8615 H6960 H982 H2620 H6697 H7462 H8085 H3045 H7200 H1288 H5545 H3722 H7725 H7673 H7676 H4899 H136 H430 H410 H7706 H6635 H2142 H1897 H5542 H8104 H5769 H3117 H216 H4325'.split()
pool={x[0] for x in v};order={x[0]:x[2] for x in v};words=[]
for n in dict.fromkeys(W):
    e=J(f'lex/{n[0]}{int(n[1:])//250}.json').get(n)
    if not e: print('no',n);continue
    refs=set(e[5]);best=None
    for b in (books[39:] if n[0]=='G' else books[:39]):
        for c in range(1,len(bible[b])+1):
            p=os.path.dirname(R[:-1])+f'/build/orig/{b}/{c}.json'
            if not os.path.exists(p): continue
            d=orig.setdefault(p,json.load(open(p))) if (orig:=globals().setdefault('ORIG',{})) is not None and p not in orig else orig[p]
            for vs,ws in d.items():
                r=f'{b}.{c}.{vs}'
                if r in pool and any(w[3]==n for w in ws) and (best is None or order[r]>order[best]): best=r
    df=re.split(r'\s*KJV:|:-',e[3])[0].strip(' ;:-')
    if len(df)>190: df=re.split(r'(?<=[;,.])\s',df[:190]);df=' '.join(df[:-1]).rstrip(' ;,') if len(df)>1 else df[0]
    if best and len(df)>8: words.append([n,e[0],e[1],e[2],df,e[4],best])
# definitions that lean on other Strong's numbers, reworded to stand alone
PLAIN={"G5368": "To be a friend to, to be fond of; to have affection for, as a matter of feeling and personal attachment", "G5590": "Breath, and so spirit; the living self", "G2316": "A deity, especially the supreme Divinity; figuratively, a magistrate", "G721": "A little lamb, a lambkin", "G5046": "Complete, in work, growth, or mental and moral character; as a noun, completeness"}
words=[[*w[:4],PLAIN.get(w[0],w[4]),*w[5:]] for w in words]
json.dump({'t':T,'v':v,'w':words},open(R+'data/pool.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(v),'verses',len(words),'words',os.path.getsize(R+'data/pool.json')//1024,'KB; topics',C.Counter(T[i] for x in v for i in x[3]),'none',sum(not x[3] for x in v),'quotes',sum(len(x)>4 for x in v))
import random;random.seed(4)
for x in random.sample(v,22): print(x[0],x[2],[T[i] for i in x[3]],x[1][:120])
for w in words[:4]+words[60:66]: print(w)
