import re,json
s=open('tide.py').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("w=w0*(1-q)**.75*(1+.35*np.sin(q*np.pi))","w=w0*(1-q)**.75*(1+.35*np.sin(q*np.pi))*np.clip(q/.22+.04,0,1)**.6")
r("(S_>.42)&(tr>.12);o[fm]=C[5]","(n2>.70-.20*tr+.5*(1-sm(.40,.62,S_)));o[fm]=C[5]");r("&~fm&(S_>.42)&(tr>.12)","&~fm&(n2>.66-.20*tr+.5*(1-sm(.40,.62,S_)))")
r(".03*np.sin(S_*60)",".014*np.sin(S_*44)")
r("return o,np.ones((h,n),bool)","return o,(S_<.90+.22*(nz_(V*8,V*0+7,3,85)-.35))")
r("    e=np.linspace(0,1,40)[:,None];C_=A[-1]","    bs=np.stack([np.linspace(A[0,0]-.3*un,B[0,0]+.25*un,60),np.linspace(A[0,1],B[0,1],60)],1);\n    e=np.linspace(0,1,40)[:,None];k_=58;C_=A[k_]");r("*(1-e)+B[-1]*e;cr","*(1-e)+B[k_]*e;cr")
s+='''    for k,(dy,l) in enumerate(((-.10,.42),(.06,.34))):claws(im,bs+[0,dy*un],-1,(.35,-.35)[k],np.full(60,l*un*rise),seed+4+k,t,.55,mask) # foam at its foot
'''
open('tide.py','w').write(s)
s=open('lake.py').read()
r("50,68,84,134 # the drop","50,82,98,150 # the drop");r("FISH","FISH",0)
i=s.index(",[57,2,-7");j=s.index("]]\n",i)
s=s[:i]+",[57,2,-8,6.6,-.1,2.2,0,-4],[66,-8,-10,7.5,-.95,3.25,0,-5],[75,-17,-7,7.6,-1.15,2.5,0,2],[82,24,-11,5.4,0,2.55,0,5],[96,-30,-4,5.1,0,2.40,0,-8],[98,-14,-5,5.6,-.1,2.0,0,-3],[109,-10,-7,6.6,-.15,2.25,0,-1],[150,4,-9,6.2,-.1,2.32,0,2"+s[j:]
r("not in(50,84)","not in(50,98)");r("(LAND,.07,9))","(LAND,.07,9),(74,.09,9))")
r("WT=['04303d','0d667d','1fa5b8','7fe9e7','f4fffd']","WT=['061d36','10507f','1f8fb4','86e2e6','f6fffb']");r("fc(c) for c in(WT if front else('03222e','08455a','116f86','2ba3b2','8fdfe0'))","fc(c) for c in(WT if front else('051627','0b3a60','14688e','2f9db6','9adfe2'))")
r("u=sm(OPEN+2,BURST,t)","u=sm(71,BURST,t)")
r("range(100,134,6)","range(114,150,6)");r("((96,.0),(118,.0))","((112,.0),(133,.0))")
r("if t>=OPEN+3 or mk>.25","if t>=72 or .25<mk and t<OPEN");r("if e>=3:","if t>=72:")
# crowns get claw foam; a crown can stand anywhere
r("def wall(im,GL,c,t,t0,R,hgt,seed,zf,life=20,cx=1.25):","def wall(im,GL,c,t,t0,R,hgt,seed,zf,life=20,cx=1.25,ox=0.,oz=0.):");r("rr*np.sin(th)],1);o=np.stack","rr*np.sin(th)],1)+[ox,0,oz];o=np.stack");r("(rr+.35*y*sp+.03*a)*np.sin(th)],1);sheet","(rr+.35*y*sp+.03*a)*np.sin(th)],1)+[ox,0,oz];sheet")
r("None,.85+.1*u,True,2.4)","None,.85+.1*u,True,2.4)\n    if hgt>.5:q,z=c.p(o);b_=c.p(b)[0];q=q*.80+b_*.20;claws(im,q[4:-4],-1 if zf else -1,.5*np.sign(np.cos(seed)),(.26*hgt**.6*F/z*np.clip(1.15-u,0,1))[4:-4],seed+a//2%4,t,.85) if zf or 1 else 0")
r("def draw(t):","exec(open(__file__.rsplit('/',1)[0]+'/tide.py' if '/' in __file__ else 'tide.py').read())\nHD=lambda t:float(np.interp(t,[53,57,62,67,71,76,81,85],[7.6,11.0,13.9,15.9,17.6,21.2,25.6,29.6])) # the nose of the fish: fast up, hangs at the top, falls\nSPL=74;SX=dict(ox=-2.65,oz=-2.1)\ndef draw(t):")
r("top=.9+3.6*(1-np.exp(-e/5.)) if t<BURST else 3.6-(t-BURST)*.30;rad=.50*np.exp(-e/30.) if t<BURST","top=(.9+3.6*(1-np.exp(-e/5.)))*(1-sm(58,66,t)) if t<72 else 1.+2.6*sm(71,BURST,t) if t<BURST else 3.6-(t-BURST)*.30;sp0=t<59 or t>=73;fx=54<=t<BURST+2;rad=.50*np.exp(-e/30.) if t<72 else .34 if t<BURST")
s=s.replace("if t<BURST+2:spiral(im,GL,c,t,OPEN","if t<BURST+2 and sp0:g0=OPEN if t<60 else 71;spiral(im,GL,c,t,OPEN").replace("e/12+.1","(t-g0)/12+.1").replace("e/14+.05","(t-g0)/14+.05")
r("        if hero:\n            u=min(1,(t-LAND)/9+.15);","        if fx:droplets(im,c,t,58,70,33,(-.6,3.2,-.4),up=(-.02,.14),out=(.01,.09),g=.010,size=(.012,.05),zfront=False,life=34);fish(im,GL,c,t,HD(t),0,mask)\n        if t>=86:greatwave(im,GL,c,t,float(np.interp(t,[86,96,102,108,150],[.0,.55,1.05,1.0,.97])),None)\n        if hero:\n            u=min(1,(t-LAND)/9+.15);")
r("    if dark:im=","    if after and fx:\n        if t>=SPL:wall(im,GL,c,t,SPL,.95,2.1,25,False,26,1.1,**SX)\n        fish(im,GL,c,t,HD(t),1,mask)\n        if t>=SPL:wall(im,GL,c,t,SPL,.95,1.5,26,True,26,1.1,**SX);droplets(im,c,t,SPL,80,35,(-2.65,.2,-2.1),up=(.10,.30),out=(.02,.10),size=(.014,.06),life=60)\n        droplets(im,c,t,59,60,34,(-.9,3.4,-.8),up=(-.02,.14),out=(.01,.09),g=.010,size=(.012,.05),zfront=True,life=34)\n    elif after and SPL<=t<SPL+26:wall(im,GL,c,t,SPL,.95,2.1,25,False,26,1.1,**SX);wall(im,GL,c,t,SPL,.95,1.5,26,True,26,1.1,**SX);droplets(im,c,t,SPL,80,35,(-2.65,.2,-2.1),up=(.10,.30),out=(.02,.10),size=(.014,.06),life=60)\n    if dark:im=")
r("+3,1.1)]","+3,1.1)]\n    if t>=SPL:rings+=[(-2.65,-2.1,(t-SPL)*1.8+3,1.6)]")
open('lake.py','w').write(s)
