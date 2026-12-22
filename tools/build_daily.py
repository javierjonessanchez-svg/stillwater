"""Verse for every day of the year, with its plain-English meaning.
In:  tools/meanings.txt + tools/ordinary.txt (any day), tools/special.txt (holidays and seasons)
Out: app/data/daily.json {days:[[ref,text,label,topic]], special:{key:[ref,text,label,topic,occasion]}}, app/data/meaning.json
Keys: MM-DD, E+n (days from Easter), MO/FA/TH (Mother's Day, Father's Day, Thanksgiving, US dates). See app/day.js."""
import json,re,random
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
rd=lambda f:json.load(open(R+'app/data/'+f));B={b[0]:b[1] for b in rd('books.json')}
TOP=dict(P='Peace',H='Hope',S='Strength',L='Love',F='Forgiveness',W='Wisdom',R='Prayer',G='Grief',T='Gratitude',J='Words of Jesus',N='Hope',A='Advent',C='Christmas',X='Holy Week',E='Easter')
th=open(R+'app/themes.js').read().split('THEMES=',1)[1];TH={m[0]:m[1].split() for m in re.findall(r"'([^']+)':s\('([^']+)'\)",th)}
# where a verse only stands alone if it starts or stops at a sentence: (start at, stop after, label)
CUT={'EXO.34.6':('The LORD, the LORD God',),'JOS.24.15':('As for me and my house',),'1KI.8.23':('O LORD, God',),'2CH.7.14':('if My people',),'2CH.16.9':(None,'devoted to Him.'),
'2CH.20.12':('We do not know',),'NEH.8.10':('Do not grieve',),'JOB.1.21':('Naked I came',),'ISA.43.1':('Do not fear',),'MAT.28.20':('And surely',),'ROM.10.9':('if you confess',),'1CO.10.13':('God is faithful',),
'REV.7.9':(None,'before the Lamb.'),'LUK.24.6':(None,'He has risen!'),'JHN.21.17':(None,'do you love Me?”'),'JHN.11.25':('I am the resurrection',),'JHN.14.6':('I am the way',),'JHN.6.35':('I am the bread',),'LUK.1.38':(None,'according to your word.”'),'PSA.121.1':('I lift',),'JER.31.3':('I have loved',),'ISA.40.3':('Prepare the way',)}
TITLE=re.compile(r'^(?:(?:For the choirmaster|To the tune of “[^”]*”|A Psalm[^.]*|Of [A-Z][^.]*|A Maskil[^.]*|A song[^.]*|According to [^.]*|Of the sons of Korah|A prayer[^.]*|A petition[^.]*)\.\s*)+')
def verse(r):
    b,c,v=r.split('.');ch=rd(f'bible/bsb/{b}.json')[int(c)-1];t=ch[int(v)-1];l=f"{'Psalm' if b=='PSA' else B[b]} {c}:{v}"
    if r=='GAL.5.22':t+=' '+ch[22].split('.')[0]+'.';l+='–23'
    if b=='PSA':t=TITLE.sub('',t)
    t=re.sub(r'\s*Selah\.?$','',t);k=CUT.get(r,())
    if k and k[0]:assert k[0] in t,(r,t);t=t[t.index(k[0]):]
    if len(k)>1:assert k[1] in t,(r,t);t=t[:t.index(k[1])+len(k[1])]
    for o,z in('“”','‘’'):
        n=t.count(o)-len(re.findall(z+r'(?![a-z])' if z=='’' else z,t))
        if z=='’':
            if n==1 and t[0]==o:t=t[1:]
            continue
        if n==1:
            if t[0]==o:t=t[1:]
            else:t+=z
        elif n==-1:
            if t[-1]==z:t=t[:-1]
            else:t=o+t
    t=re.sub(r'[,;:—]$','.',t);t=t[0].upper()+t[1:]
    assert t[-1] in '.!?”’' and t.count('“')==t.count('”') and 18<=len(t)<=225,(r,len(t),t)
    return [r,t,l]
if __name__!='__main__':raise SystemExit
old=[l.rstrip('\n').split('|') for l in open(R+'tools/meanings.txt')];new=[l.rstrip('\n').split('|') for l in open(R+'tools/ordinary.txt')];spec=[l.rstrip('\n').split('|') for l in open(R+'tools/special.txt')]
days=[verse(r)+[next((t for t in TH if r in TH[t]),'Prayer')] for r,_ in old]+[verse(r)+[TOP[t]] for r,t,_ in new]
random.Random(7).shuffle(days)
# avoid the same topic two days running where the shuffle allows it
for i in range(1,len(days)):
    if days[i][3]==days[i-1][3]:
        j=next((j for j in range(i+1,len(days)) if days[j][3]!=days[i-1][3]),None)
        if j:days[i],days[j]=days[j],days[i]
special={k:verse(r)+[TOP[t],o] for k,r,t,o,_ in spec}
refs=[x[0] for x in days]+[x[0] for x in special.values()];assert len(refs)==len(set(refs));assert len(days)>=336
json.dump({'days':days,'special':special},open(R+'app/data/daily.json','w'),ensure_ascii=False,separators=(',',':'))
M={r:m for r,m in old}|{r:m for r,_,m in new}|{r:m for _,r,_,_,m in spec};pool={x[0]:x for x in rd('pool.json')['v']}
json.dump({r:[m]+(pool[r][4:6] if r in pool and len(pool[r])>5 else []) for r,m in M.items()},open(R+'app/data/meaning.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(days),'ordinary days,',len(special),'special')
