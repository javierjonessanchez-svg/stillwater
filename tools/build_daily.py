"""Verse or short passage for every day of the year, with its plain-English meaning.
In:  tools/meanings.txt + tools/ordinary.txt (any day), tools/special.txt (holidays and seasons)
     tools/passages.txt: first verse|last verse|a day that this passage swallows. tools/quotes_out.txt: author's lines we leave out, and why
Out: app/data/daily_es.json (same days, Reina-Valera 1909), app/data/daily.json {days:[[ref,text,label,topic]], special:{key:[ref,text,label,topic,occasion]}}, app/data/meaning.json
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
'REV.7.9':(None,'before the Lamb.'),'LUK.24.6':(None,'He has risen!'),'JHN.21.17':(None,'do you love Me?”'),'JHN.11.25':('I am the resurrection',),'JHN.14.6':('I am the way',),'JHN.6.35':('I am the bread',),'LUK.1.38':(None,'according to your word.”'),'PSA.121.1':('I lift',),'JER.31.3':('I have loved',),'ISA.40.3':('Prepare the way',),'ZEC.4.6':('Not by might',)}
# the same for Reina-Valera 1909
CUT_ES={'EXO.34.6':('Jehová, Jehová, fuerte',),'JOS.24.15':('yo y mi casa',),'1KI.8.23':('Jehová Dios de Israel',),'2CH.7.14':(None,),'2CH.16.9':(None,'para con él.'),'2CH.20.12':('no sabemos',),'NEH.8.10':('no os entristezcáis',),'JOB.1.21':('Desnudo salí',),
'ISA.43.1':('No temas',),'MAT.28.20':('he aquí, yo',),'ROM.10.9':('si confesares',),'1CO.10.13':('fiel es Dios',),'REV.7.9':(None,'del Cordero'),'LUK.24.6':(None,'ha resucitado'),'JHN.21.17':(None,'¿me amas?'),'JHN.11.25':('Yo soy la resurrección',),'JHN.14.6':('Yo soy el camino',),'JHN.6.35':('Yo soy el pan',),
'LUK.1.38':(None,'conforme á tu palabra.'),'JER.31.3':('Con amor eterno',),'ISA.40.3':('Barred camino',),'HAB.3.19':(None,'sobre mis alturas.'),'ROM.8.1':(None,'en Cristo Jesús'),'MAT.6.9':('Padre nuestro',),'2CO.13.14':(None,'con vosotros todos.'),'2CO.5.7':('Porque por fe',),'EXO.33.14':('Mi rostro',),'MRK.9.24':('Creo, ayuda',),'ZEC.4.6':('No con ejército',),'GAL.5.22':(None,'templanza')}
END={};DROP=set()
for l in open(R+'tools/passages.txt'):
    r,e,d=l.rstrip('\n').split('|');END[r]=int(e);DROP|={d} if d else set()
TITLE=re.compile(r'^(?:(?:For the choirmaster|To the tune of “[^”]*”|A Psalm[^.]*|Of [A-Z][^.]*|A Maskil[^.]*|A song[^.]*|According to [^.]*|Of the sons of Korah|A prayer[^.]*|A petition[^.]*)\.\s*)+')
ES=re.search(r"const ES='([^']+)'",open(R+'app/app.js').read())[1].split(',');assert len(ES)==66
def verse(r,es=False):
    b,c,v=r.split('.');ch=rd(f"bible/{'rv1909' if es else 'bsb'}/{b}.json")[int(c)-1];v=int(v);e=END.get(r,v);n=[x[0] for x in rd('books.json')].index(b)
    l=f"{('Salmo' if es else 'Psalm') if b=='PSA' else ES[n] if es else B[b]} {c}:{v}"+(f'–{e}' if e>v else '');ts=ch[v-1:e]
    if b=='PSA' and not es:ts[0]=TITLE.sub('',ts[0])
    ts=[re.sub(r'\s*\(?Selah\.?\)?$','',t) for t in ts]
    if r=='GAL.5.22' and not es:ts[1]=ts[1].split('.')[0]+'.'
    k=(CUT_ES if es else CUT).get(r,())
    if k and k[0]:assert k[0] in ts[0],(r,ts[0]);ts[0]=ts[0][ts[0].index(k[0]):]
    if len(k)>1:assert k[1] in ts[-1],(r,ts);ts[-1]=ts[-1][:ts[-1].index(k[1])+len(k[1])]
    # Reina-Valera starts every verse with a capital. Inside a sentence that carries on, it goes small
    if es:ts=[ts[0]]+[b[0].lower()+b[1:] if a[-1] in ',;:' and not b.startswith('Jehová') else b for a,b in zip(ts,ts[1:])]
    t=' '.join(ts).replace('— ','—')
    if es:t=t.strip('()').rstrip(' ,;:)(');t=t if t[-1] in '.!?' else t+'.'
    else:t=mend(t)
    i=re.search(r'\w',t).start();t=t[:i]+t[i].upper()+t[i+1:]
    assert t[-1] in '.!?”’' and t.count('“')==t.count('”') and 18<=len(t)<=440,(r,len(t),t)
    return [r,t,l]
def mend(t):
    """close or open the quotation marks that a verse shares with its neighbours"""
    n=0;need=''
    for x in re.findall(r'[“”]',t):
        n+=1 if x=='“' else -1
        if n<0:need+='“';n=0
    t=need+t
    if n>0:
        if t[0]=='“' and n==1 and '”' not in t:t=t[1:]
        else:t+='”'*n
    if t.count('‘')==1 and not re.search(r'’(?![a-z])',t):t=t[1:] if t[0]=='‘' else t+'’'
    t=re.sub(r'[,;:—]$','.',t)
    return t[1:-1] if t[0]=='“' and t[-1]=='”' and t.count('“')==1 else t # one speaker from start to end needs no marks
if __name__!='__main__':raise SystemExit
old=[l.rstrip('\n').split('|') for l in open(R+'tools/meanings.txt')];new=[l.rstrip('\n').split('|') for l in open(R+'tools/ordinary.txt')];spec=[l.rstrip('\n').split('|') for l in open(R+'tools/special.txt')]
days=[verse(r)+[next((t for t in TH if r in TH[t]),'Prayer')] for r,_ in old]+[verse(r)+[TOP[t]] for r,t,_ in new]
assert DROP<={x[0] for x in days},DROP-{x[0] for x in days};days=[x for x in days if x[0] not in DROP]
random.Random(7).shuffle(days)
# avoid the same topic two days running where the shuffle allows it
for i in range(1,len(days)):
    if days[i][3]==days[i-1][3]:
        j=next((j for j in range(i+1,len(days)) if days[j][3]!=days[i-1][3]),None)
        if j:days[i],days[j]=days[j],days[i]
special={k:verse(r)+[TOP[t],o] for k,r,t,o,_ in spec}
refs=[x[0] for x in days]+[x[0] for x in special.values()];assert len(refs)==len(set(refs));assert len(days)>=336
assert not [r for r in refs for q in range(int(r.split('.')[2])+1,END.get(r,0)+1) if f"{r.rsplit('.',1)[0]}.{q}" in refs]
json.dump({'days':days,'special':special},open(R+'app/data/daily.json','w'),ensure_ascii=False,separators=(',',':'))
OCC=dict(l.rstrip('\n').split('|') for l in open(R+'tools/occasions_es.txt'))
json.dump({'days':[verse(x[0],True)+x[3:] for x in days],'special':{k:verse(x[0],True)+[x[3],OCC[x[4]]] for k,x in special.items()}},open(R+'app/data/daily_es.json','w'),ensure_ascii=False,separators=(',',':'))
OUT={l.split('|')[0] for l in open(R+'tools/quotes_out.txt')}
M={r:m for r,m in old}|{r:m for r,_,m in new}|{r:m for _,r,_,_,m in spec};pool={x[0]:x for x in rd('pool.json')['v']}
json.dump({r:[m]+(pool[r][4:6] if r in pool and len(pool[r])>5 and r not in OUT else []) for r,m in M.items()},open(R+'app/data/meaning.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(days),'ordinary days,',len(special),'special')
