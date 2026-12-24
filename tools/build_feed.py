"""Stories and quizzes for the For You feed: tools/stories.txt + tools/quiz.txt -> app/data/feed.json.
Every quotation of 12 letters or more has to appear word for word in the same book of the Berean Standard Bible, or this stops."""
import json,re,os
D=os.path.dirname(os.path.abspath(__file__))+'/';ns={'__file__':D+'build_daily.py','__name__':'x'}
try:exec(open(D+'build_daily.py').read(),ns)
except SystemExit:pass
rd,verse,TITLE=ns['rd'],ns['verse'],ns['TITLE'];T=rd('pool.json');P={x[0]:x for x in T['v']};names=T['t'];bad=[];S=[];Q=[]
norm=lambda t:re.sub(r'\s+',' ',re.sub(r'[^a-z ]','',t.lower().replace('-',' ').replace('—',' '))).strip()
def vt(r):
    try:return verse(r)[1]
    except AssertionError:b,c,v=r.split('.');return TITLE.sub('',rd(f'bible/bsb/{b}.json')[int(c)-1][int(v)-1]).strip('“”')
for l in open(D+'stories.txt'):
    if l[0]=='#':continue
    i,t,r,h,*b=l.rstrip('\n').split('|');assert t in names and 3<=len(b)<=5,i;S.append([i,r,vt(r),t,h,b]);book=norm(' '.join(' '.join(c) for c in rd(f'bible/bsb/{r[:3]}.json')))
    bad+=[(i,q) for q in re.findall(r'“([^”]{12,})”',' '.join(b)) if norm(q) not in book]
# topics for quiz verses the pool gives none, chosen by hand
TOPIC=dict(x.split(':') for x in 'PSA.23.1:Peace JHN.11.35:Grief GEN.1.1:Creation 1SA.16.7:Humility MAT.18.21:Forgiveness GAL.5.22:Holy Spirit EXO.3.14:Faith RUT.1.16:Love MIC.5.2:Salvation 1KI.19.12:Peace ISA.9.6:Hope JON.1.3:Obedience JOB.1.21:Grief LUK.2.7:Humility LUK.2.10:Joy MAT.4.4:Words of Jesus JOS.24.15:Obedience REV.21.4:Hope MRK.10.45:Humility ZEP.3.17:Joy'.replace('Holy Spirit','Holy_Spirit').replace('Words of Jesus','Words_of_Jesus').split())
for l in open(D+'quiz.txt'):
    if l[0]=='#':continue
    r,q,a,w1,w2,n=l.rstrip('\n').split('|');Q.append([r,vt(r),names[P[r][3][0]] if r in P and P[r][3] else TOPIC[r].replace('_',' '),q,a,w1,w2,n])
assert not bad,bad;assert all(q[2] in names for q in Q)
json.dump({'s':S,'z':Q},open(ns['R']+'app/data/feed.json','w'),ensure_ascii=False,separators=(',',':'));print(len(S),'stories',len(Q),'quizzes, quotations checked')
