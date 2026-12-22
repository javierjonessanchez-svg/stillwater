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
for l in open(D+'quiz.txt'):
    if l[0]=='#':continue
    r,q,a,w1,w2,n=l.rstrip('\n').split('|');Q.append([r,vt(r),names[P[r][3][0]] if r in P and P[r][3] else 'Wisdom',q,a,w1,w2,n])
assert not bad,bad
json.dump({'s':S,'z':Q},open(ns['R']+'app/data/feed.json','w'),ensure_ascii=False,separators=(',',':'));print(len(S),'stories',len(Q),'quizzes, quotations checked')
