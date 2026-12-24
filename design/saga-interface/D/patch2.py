s=open('art.py').read()
def R(a,b):
    global s; assert a in s,a[:60]; s=s.replace(a,b)
R("(176,-9),(168,24),(150,58),(163,92),(146,132),(158,176)","(190,-9),(182,28),(170,58),(181,92),(163,132),(166,176)")
R(".a(),.72,(350,470),.85",".a(),.90,(350,470),.85"); R(".a(),.5,(440,540),.9",".a(),.84,(440,540),.9")
R("s.layer(m.a(),.42,tex=.03)","s.layer(m.a(),.60,tex=.02)")
R("s.lit(vm,'#ffd48c',.95)","s.lit(vm*(1-.55*ss(640,680,Y)),'#ffd48c',.92)")
R("if __name__=='__main__':",'''def ember_slab():   # the button: a glowing coal, hot in the middle, darker at its broken edge
    P=[(22,30),(60,25),(120,29),(190,24),(260,27),(330,22),(352,20),(349,32),(352,46),(345,62),(330,74),(270,77),(200,75),(130,79),(60,76),(30,78),(19,68),(16,50)]
    q=spline(P,9,True); m=M(); m.poly(rough(q+[q[0]],.045,7)); a=m.a(); inn=blur(a,9); n=noise(46,13,5,3,.6); n2=noise(120,18,4,8)
    t=np.clip(ss(.45,1.0,inn)*.78+.10+(n-.5)*.34+(n2-.5)*.25+.22*np.exp(-((X-150)/110)**2),0,1)[...,None]
    c0,c1,c2=hexc('#d9591a'),hexc('#ff9a3e'),hexc('#ffdc97'); c=np.where(t<.5,c0+(c1-c0)*t*2,c1+(c2-c1)*(t*2-1))
    e=np.clip(a-np.roll(a,3,0),0,1); c=c*(1-e[...,None]*.0)+e[...,None]*.35*hexc('#fff0c0'); e2=np.clip(a-np.roll(a,-4,0),0,1); c=c*(1-e2[...,None]*.45)
    im=np.dstack([np.clip(c,0,1),a])[20:180,20:724]; Image.fromarray((im*255).astype(np.uint8)).save('ember.png'); print('ember.png')
if __name__=='__main__':''')
R("'staff':staff}","'staff':staff,'ember':ember_slab}"); open('art.py','w').write(s)
s=open('build.py').read()
R('''<svg viewBox="0 0 334 64" preserveAspectRatio="none"><path d="{EM}" fill="url(#em)"/><path d="{EM}" fill="url(#hot)"/></svg><span>''','''<img src="ember.png" alt=""><span>''')
R(".btn svg:first-child{position:absolute;inset:0;width:100%;height:100%;overflow:visible}",".btn img{position:absolute;left:-2.4%;top:-16%;width:105.4%;height:128%}")
R("""stroke-opacity=".28" stroke-width="13" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#ffbe6e" stroke-width="5.500" """,""" stroke-opacity=".17" stroke-width="13" stroke-linecap="round"/><path d="{d}" fill="none" stroke="url(#rl)" stroke-width="4.600" """)
R('<radialGradient id="hot"','<linearGradient id="rl" gradientUnits="userSpaceOnUse" x1="85" y1="0" x2="275" y2="0"><stop stop-color="#e98236"/><stop offset=".75" stop-color="#ffb35c"/><stop offset="1" stop-color="#fff0c4"/></linearGradient><radialGradient id="hot"')
i=s.index("'g_sandal':'"); j=s.index("\n",i); s=s[:i]+"'g_sandal':'M2.500 17.600c5.500 1.600 13 1.700 19 .3.7 1.400.2 2.600-1.200 2.900-5.600 1-11.300 1-16.800 0-1.300-.3-1.700-1.700-1-3.200ZM4 5.500c1-.3 2-.3 3 0l.3 2.300c3.300 3.600 7.200 6.300 12.200 7.500l1 1.300c-1.500.4-3 .6-4.500.7-1.300-1.800-3.300-2.900-5.500-3l-1.200 3c-2.200-.1-4.300-.3-6.300-.7ZM6.300 10.500l-.3 5h1.500l1.200-2.900Z',"+s[j:]
R("""b+=f'<a class="act {k}" style="left:{x-30}px;top:{y}px">{ic(k,29)}{n}</a>'""","""b+=f'<a class="act {k}" style="left:{x-30}px;top:{y}px">'+(f'<svg class="fl" viewBox="-34 -34 68 68"><ellipse rx="34" ry="34" fill="url(#sg)"/><path d="{FL}" transform="translate(0 2) scale(2.05 1.85)" fill="url(#em)"/></svg>' if k=='study' else '')+f'{ic(k,29)}{n}</a>'""")
R(".lf{width",".act .i,.act{position:absolute}.act .i{position:relative}.fl{position:absolute;left:-9px;top:-26px;width:78px;height:78px}.lf{width")
R("else 1)\n    b+=seed(196,214,'a',1.5)","else 1)\n    b+=seed(196,212,'a',1.45)")
open('build.py','w').write(s)
