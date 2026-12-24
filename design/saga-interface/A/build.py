I={
'home':'<path d="M4 11.2 12 4.4l8 6.8"/><path d="M6.2 9.8v9.4h4v-5h3.6v5h4V9.8"/>',
'foryou':'<path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M3.6 20h16.8M12 20v-6.5"/>',
'journey':'<path d="M7.5 20.5c0-4 9-3.6 9-7.8 0-3.6-7-3-7-6.2 0-1.500.9-2.400 2.500-3"/><path d="M4 20.500h3.500M16.600 20.500H20"/>',
'bible':'<path d="M12 6.600C10 5 7 4.600 3.800 5v13c3.200-.4 6.200 0 8.200 1.600 2-1.600 5-2 8.200-1.600V5C17 4.600 14 5 12 6.600Z"/><path d="M12 6.600v13"/>',
'friends':'<path d="M12 4.200c1.900 2.300 3.300 3.900 3.300 6a3.300 3.300 0 0 1-6.600 0c0-1.400.7-2.300 1.500-3.200"/><path d="m4.500 20 15-4.200M4.500 15.800l15 4.200"/>',
'sermons':'<path d="M9 4.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0Z"/><path d="M5.500 10.500a6.500 6.500 0 0 0 13 0M12 17v3.500M8.500 20.500h7"/>',
'share':'<path d="M4 12.500 20 4l-4.200 16-4.300-6.200Z"/><path d="M11.500 13.800 20 4"/>',
'like':'<path d="M12 19.800C7 16 3.900 13 3.900 9.300A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 8.100 2.100c0 3.700-3.100 6.700-8.100 10.500Z"/>',
'more':'<path d="M5 8h14M5 12.500h10M5 17h6"/>',
'growth':'<path d="M12 20.500v-9M12 13C12 9 9.500 6.800 5 6.800 5 11 7.500 13 12 13ZM12 11c0-4 2.400-6.600 7-6.600C19 8.800 16.600 11 12 11Z"/>',
'story':'<path d="M7 4.500h11.500v12.500M7 4.500A2.200 2.200 0 0 0 4.800 6.700V8.500H7m0-4V17.800a2.200 2.200 0 0 0 2.200 2.200h9.500a2.200 2.200 0 0 0 2.100-3H10.500"/><path d="M10.500 9h4.500M10.500 12.500h4.500"/>',
'items':'<path d="M8.500 20.500V8.200a4 4 0 0 1 8 0v1.300"/><path d="M6.700 13.500h3.600"/>',
'chests':'<path d="M4 11V9.500a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4V11M4 11h16v8H4Z"/><path d="M12 10v4"/>',
'profile':'<path d="M12 3.800c-3 0-4.500 2.400-4.500 5.200 0 1.700.5 3 1.300 4C5.900 14.200 4.600 17 4.400 20.300h15.200c-.2-3.300-1.500-6.100-4.400-7.300.8-1 1.300-2.300 1.300-4 0-2.800-1.500-5.200-4.500-5.200Z"/>',
'back':'<path d="M14.500 5.500 8 12l6.500 6.500"/>','go':'<path d="M4.500 12h14M13 6.500l5.500 5.500-5.500 5.500"/>'}
ic=lambda n,s=24,w=1.7:f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'
def tabs(on):
    return '<nav>'+''.join(f'<a class="{"on" if k==on else ""}">{ic(k,25)}<b>{t}</b></a>' for k,t in [('home','Home'),('foryou','For You'),('journey','Journey'),('bible','Bible'),('friends','Friends')])+'</nav>'
def btn(img,t,x,y,w,h,pre='',post=''):
    return f'<a class="stone" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background-image:url(art/{img}.png)">{pre}<span>{t}</span>{post}</a>'
def at(x,y,c,h,extra=''): return f'<div class="{c}" style="left:{x}px;top:{y}px;{extra}">{h}</div>'
LUKE='And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger, because there was no room for them in the inn.'
def home(day):
    h=f'<div class="phone {"day" if day else ""}" style="background-image:url(art/shore{"-day" if day else ""}.jpg)"><div class="calm"></div>'
    h+=at(28,64,'hi','Good evening, <b>Sam</b>')+at(28,104,'verse',LUKE,'width:336px;font-size:25px')+at(28,284 if 0 else 306,'ref','Luke 2:7')
    h+=btn('btn-start','Start',20,446,168,68,'',ic('go',22,2.2))
    for (x,y,k,t),o in zip([(66,662,'foryou','For You'),(152,634,'bible','Bible'),(238,666,'sermons','Sermons'),(324,640,'share','Share')],[1,1,1,1]):
        h+=f'<a class="way" style="left:{x-42}px;top:{y-34}px">{ic(k,30,1.8)}<b>{t}</b></a>'
    return h+tabs('home')+'</div>'
def verse():
    h='<div class="phone" style="background-image:url(art/door.jpg)"><div class="calm door"></div>'
    h+=at(40,196,'verse','Come, let us sing for joy to the LORD; let us shout to the Rock of our salvation!','width:244px;font-size:30px;line-height:1.24')+at(40,398,'ref','Psalm 95:1')
    for i,(k,t) in enumerate([('like','Like'),('bible','Study'),('share','Share'),('more','More')]):
        h+=f'<a class="act a{i}" style="top:{334+i*84}px">{ic(k,31,1.8)}<b>{t}</b></a>'
    # hearths lit far down the valley
    for x,y,s in [(92,548,2.2),(101,552,1.6),(112,545,1.8),(84,556,1.4),(204,528,1.3),(211,531,1.1)]: h+=f'<i class="far" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px"></i>'
    return h+tabs('foryou')+'</div>'
COIN='<svg width="34" height="34" viewBox="0 0 34 34"><defs><radialGradient id="cg" cx=".62" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="#f0b957"/><stop offset="1" stop-color="#8a4d15"/></radialGradient></defs><path d="M17.500 2.200c8.300.1 14.300 6.700 14.200 14.800-.1 8.500-6.500 14.700-15 14.600C8.500 31.500 2.300 25.300 2.400 16.900 2.500 8.500 9 2.100 17.500 2.200Z" fill="url(#cg)"/><path d="M17 26V12M17 14c-3-.4-4.200-2-4.300-4.400C15.600 9.700 17 11.300 17 14Zm0 0c3-.4 4.200-2 4.300-4.400C18.400 9.700 17 11.300 17 14Zm0 5c-3-.4-4.400-2-4.500-4.400 3 .1 4.500 1.700 4.500 4.400Zm0 0c3-.4 4.400-2 4.500-4.400-3 .1-4.500 1.700-4.500 4.400Zm0 4.800c-3-.4-4.400-2-4.500-4.400 3 .1 4.500 1.700 4.500 4.400Zm0 0c3-.4 4.400-2 4.500-4.400-3 .1-4.500 1.700-4.500 4.400Z" fill="#6f3a0d"/></svg>'
TRAIL='<svg class="trail" width="214" height="30" viewBox="0 0 214 30"><defs><linearGradient id="tr"><stop offset="0" stop-color="#b8661f"/><stop offset="1" stop-color="#ffdc94"/></linearGradient><radialGradient id="tg"><stop offset="0" stop-color="#ffcf80" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a35" stop-opacity="0"/></radialGradient></defs><path d="M2 21C22 9 38 10 56 15s38 9 58 1 40-9 56-3 28 7 42 1l0 2.500c-14 6-26 5-42 1s-36-4-54 3-42 5-60 0S24 14 2 23Z" fill="#cdb59a" opacity=".42"/><path d="M2 21C22 9 38 10 56 15s38 9 58 1c6-2.400 12-4 18-5l1 4.500c-6 1-11 2.600-17 5-18 7-42 5-60 0S24 14 2 23Z" fill="url(#tr)"/><circle cx="133" cy="13" r="13" fill="url(#tg)"/><path d="M133 5.500c2.800 3.200 4.600 5.300 4.600 8a4.600 4.600 0 0 1-9.200 0c0-2.700 1.800-4.800 4.600-8Z" fill="#fff0c4"/></svg>'
def journey():
    h='<div class="phone" style="background-image:url(art/path.jpg)"><div class="calm path"></div>'
    h+=at(28,62,'name','Sam')+at(28,106,'hi','Level <b>4</b>')+at(28,134,'',TRAIL,'position:absolute')
    for i,(x,y,k,t,s,r) in enumerate([(24,588,'growth','Growth',19,0),(10,524,'story','Story',18,0),(176,468,'items','Items',17,0),(192,408,'chests','Chests',16,0),(272,362,'profile','Profile',15.5,0)]):
        h+=f'<a class="stop s{i}" style="left:{x}px;top:{y}px;font-size:{s}px">{ic(k,int(s*1.55),1.8)}<b>{t}</b></a>'
    return h+btn('btn-coin','Use your coin',18,684,212,68,COIN)+tabs('journey')+'</div>'
DEFS='''<svg width="0" height="0" style="position:absolute"><defs>
<radialGradient id="pg" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#ffb84d"/><stop offset=".45" stop-color="#ffe9bd"/><stop offset="1" stop-color="#fffaf0"/></radialGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#ffc56a" stop-opacity=".85"/><stop offset=".4" stop-color="#ff9a3c" stop-opacity=".3"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="ds"><stop offset="0" stop-color="#0c0805" stop-opacity=".75"/><stop offset="1" stop-color="#0c0805" stop-opacity="0"/></radialGradient><linearGradient id="bd" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#dcc6a8"/><stop offset="1" stop-color="#7a6550"/></linearGradient>
<linearGradient id="nx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2cf"/><stop offset=".5" stop-color="#ffbe5c"/><stop offset="1" stop-color="#c4600f"/></linearGradient>
<g id="bloom"><circle r="25" fill="url(#gl)"/><g><path id="pt" d="M0-1.500C-6-4.500-7-10.500-3-13.300c1.300-.8 2.200-.3 3 .8.800-1.100 1.700-1.600 3-.8C7-10.500 6-4.500 0-1.500Z" fill="url(#pg)"/><use href="#pt" transform="rotate(72)"/><use href="#pt" transform="rotate(144)"/><use href="#pt" transform="rotate(216)"/><use href="#pt" transform="rotate(288)"/></g><circle r="2.600" fill="#c8620f"/><g fill="#d9771c"><circle cx="0" cy="-5" r=".9"/><circle cx="4.700" cy="-1.500" r=".9"/><circle cx="3" cy="4" r=".9"/><circle cx="-3" cy="4" r=".9"/><circle cx="-4.700" cy="-1.500" r=".9"/></g></g>
<g id="bud"><circle r="17" fill="url(#ds)"/><path d="M0-9.500C4.600-5 6-1.500 5.200 2 4.400 5.200 2.300 6.800 0 6.800S-4.400 5.200-5.200 2C-6-1.500-4.600-5 0-9.500Z" fill="url(#bd)"/><path d="M0-9.500C1.500-4 1 1 0 6.800-3-1-2-5 0-9.500Z" fill="#40342a" opacity=".6"/><path d="M-6 3.500C-3.500 9.500 3.500 9.500 6 3.500 3.500 5.500 2 5 0 3.500-2 5-3.500 5.500-6 3.500Z" fill="#2b221b"/></g>
<g id="next"><circle r="38" fill="url(#gl)"/><path d="M0-17C8-9 11-3 9.500 3.500 8 9.500 4 12 0 12s-8-2.500-9.500-8.500C-11-3-8-9 0-17Z" fill="url(#nx)"/><path d="M0-17C-7-8-8 0-3 11.500-12 9-12.500-3 0-17ZM0-17C7-8 8 0 3 11.500 12 9 12.500-3 0-17Z" fill="#a85212" opacity=".62"/><path d="M-11 5C-7 16 7 16 11 5 6.500 9 3.500 8.500 0 6-3.500 8.500-6.500 9-11 5Z" fill="#4a2a12"/></g>
<g id="leaf"><path d="M0 0C3-3 8-3.500 11 0 8 3 3 3 0 0Z"/></g></defs></svg>'''
def tree():
    N={'wis':[(160,446),(140,382),(106,334),(116,262)],'kno':[(134,506),(78,486),(34,436),(46,364)],'cou':[(234,414),(262,352),(246,284),(290,228)],'per':[(250,476),(306,446),(322,384),(338,322)],'sel':[(126,566),(80,580),(32,552)],'kin':[(262,536),(312,552),(352,510)]}
    h='<div class="phone" style="background-image:url(art/tree.jpg)"><div class="calm tree"></div><svg class="nodes" width="390" height="844" viewBox="0 0 390 844">'
    import random;R=random.Random(5)
    for x,y in [(166,470),(150,418),(172,432),(146,400),(128,392),(152,366),(130,364),(178,484),(158,494),(120,372),(140,420),(176,456),(134,378),(124,356),(160,412),(116,352),(168,448),(145,392),(186,498)]:
        h+=f'<use href="#leaf" transform="translate({x+R.uniform(-5,5):.0f} {y+R.uniform(-5,5):.0f}) rotate({R.uniform(-160,-10):.0f}) scale({R.uniform(.75,1.15):.2f})" fill="{R.choice(["#ffd27a","#f2a63f","#ffe6ac","#d9832a"])}"/>'
    for k,L in N.items():
        for i,(x,y) in enumerate(L):
            t='bloom' if k=='wis' and i<2 else 'next' if k=='wis' and i==2 else 'bud'
            h+=f'<use href="#{t}" transform="translate({x} {y}) rotate({R.uniform(-14,14):.0f}) scale({1.0 if t!="bud" else 1.12})"/>'
    h+='<g transform="translate(176 172) scale(1.7)"><use href="#bud"/></g></svg>'
    h+=f'<a class="back">{ic("back",26,2)}</a>'
    for t,s in [('Love','left:146px;top:198px;width:60px;text-align:center;font-size:18px'),('Wisdom','left:22px;top:318px;color:#ffd48a;font-size:16px'),('Knowledge','left:8px;top:386px;'),('Courage','right:20px;top:190px'),('Perseverance','right:10px;top:284px'),('Self-control','left:12px;top:592px'),('Kindness','right:12px;top:472px')]:
        h+=f'<div class="limb" style="{s}">{t}</div>'
    pips=''.join(f'<svg width="24" height="28" viewBox="-14 -16 28 32"><use href="#{t}" transform="scale({s})"/></svg>' for t,s in [('bloom',.92),('bloom',.92),('next',.72),('bud',1.1)])
    h+=f'<div class="foot"><span class="fn">Wisdom</span><span class="pips">{pips}</span></div>'
    return h+btn('btn-open','Wake',248,756,122,64)+'</div>'
def item():
    fl=lambda on:f'<svg width="17" height="24" viewBox="0 0 17 24"><path d="M9 1c1 4.500 7 7.500 7 13.500C16 19.500 12.700 23 8.500 23S1 19.500 1 15c0-3.500 2-5 3-8 1.500 1 2 2 2.200 3.500C8 8 9.300 5 9 1Z" fill="{"#f0a6c4" if on else "#5d4a48"}"/><path d="M8.700 12c.3 2.500 3 3.600 3 6.500a3.200 3.200 0 0 1-6.400 0c0-2.500 2.400-3.600 3.400-6.500Z" fill="{"#ffe9ee" if on else "#3b2e2c"}"/></svg>'
    h=f'<div class="phone" style="background-image:url(art/staff.jpg)"><div class="calm item"></div><a class="back">{ic("back",26,2)}</a>'
    for x,y,s,o in [(232,128,3,.9),(300,118,2,.7),(206,190,2.5,.8),(286,250,2,.6),(182,262,2,.6),(338,150,2.4,.8),(252,210,1.8,.6),(160,330,2,.5)]: h+=f'<i class="spark" style="left:{x}px;top:{y}px;width:{s}px;height:{s*1.5}px;opacity:{o}"></i>'
    h+=at(28,560,'name','Shepherd’s Staff')+f'<div class="epic" style="left:28px;top:608px">{fl(1)*3}{fl(0)}<b>Epic</b></div>'
    h+=at(28,650,'verse','Your rod and Your staff, they comfort me.','width:320px;font-size:23px;line-height:1.25')+at(28,714,'ref','Psalm 23:4')
    return h+btn('btn-carry','Carry',202,748,168,68)+'</div>'
CSS='''@font-face{font-family:H;src:url(art/hanken.woff2);font-weight:100 900}@font-face{font-family:Ale;src:url(../kit/ale.woff2)}
*{box-sizing:border-box;margin:0}body{background:#2a231d;padding:20px;display:flex;flex-wrap:wrap;gap:20px;font-family:H,sans-serif;width:2500px}
.phone{--ink:#fff1da;--soft:#ecd9bf;--amber:#ffcd80;--sh:0 1px 3px rgba(8,5,3,.85),0 0 14px rgba(8,5,3,.7);position:relative;width:390px;height:844px;overflow:hidden;background-size:390px 844px;color:var(--ink);flex:none}
.phone.day{--ink:#2b1a0d;--soft:#3d2815;--amber:#6e2f04;--sh:0 0 10px rgba(255,244,218,.9),0 0 3px rgba(255,244,218,.8)}
.phone>*{position:absolute}a{color:inherit;text-decoration:none}b{font-weight:600}
.calm{inset:0;background:radial-gradient(95% 26% at 42% 25%,rgba(14,9,6,.52),transparent),linear-gradient(transparent 78%,rgba(9,6,4,.72) 93%)}
.day .calm{background:radial-gradient(100% 26% at 42% 26%,rgba(255,240,208,.72),transparent),linear-gradient(transparent 80%,rgba(255,243,217,.75) 94%)}
.calm.door{background:radial-gradient(54% 24% at 42% 37%,rgba(12,8,5,.74),rgba(12,8,5,.5) 55%,transparent),radial-gradient(22% 40% at 92% 66%,rgba(12,8,5,.45),transparent),linear-gradient(transparent 78%,rgba(9,6,4,.78) 93%)}
.calm.path{background:radial-gradient(60% 14% at 20% 12%,rgba(12,8,5,.45),transparent),linear-gradient(transparent 76%,rgba(9,6,4,.86) 92%)}
.calm.tree{background:linear-gradient(transparent 82%,rgba(9,6,4,.62) 95%)}
.calm.item{background:linear-gradient(transparent 56%,rgba(12,8,5,.80) 69%,rgba(9,6,4,.93))}
.hi{font-size:19px;font-weight:450;color:var(--soft);text-shadow:var(--sh)}.hi b{color:var(--ink)}
.name{font-size:34px;font-weight:620;letter-spacing:-.6px;line-height:1.15;text-shadow:var(--sh)}
.pips svg{overflow:visible}.verse{font-family:Ale;line-height:1.3;text-shadow:var(--sh);text-wrap:balance}.ref{font-size:15px;font-weight:600;color:var(--amber);text-shadow:var(--sh)}
.stone{background-size:100% 100%;color:#2a1506;display:flex;align-items:center;justify-content:center;gap:10px;font-size:20px;font-weight:680;letter-spacing:-.2px;filter:drop-shadow(0 7px 9px rgba(5,3,2,.55))}
.day .stone{filter:drop-shadow(0 6px 8px rgba(90,56,24,.35))}
.way{width:84px;height:96px;display:flex;flex-direction:column;align-items:center;font-size:14.500px;text-shadow:var(--sh)}.way .i{margin-top:7px;filter:drop-shadow(0 1px 2px rgba(8,5,3,.9))}.way b{margin-top:38px}
.day .i{filter:none!important}
.act{left:304px;width:76px;height:70px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:13.500px;text-shadow:var(--sh)}.act .i,.stop .i{filter:drop-shadow(0 1px 3px rgba(8,5,3,.95))}
.a2{color:#f3e0c4}.a3{color:#e0cbae}
.far{border-radius:50%;background:#ffd695;box-shadow:0 0 5px 2px rgba(255,160,64,.6)}.spark{border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#ffc9d6;box-shadow:0 0 6px 2px rgba(240,120,160,.5)}
.stop{height:44px;padding:0 6px;display:flex;align-items:center;gap:8px;text-shadow:0 1px 3px #0a0604,0 0 12px #0a0604,0 0 22px rgba(10,6,4,.8)}.s2{color:#fbe9cd}.s3{color:#efdbbd}.s4{color:#e2cfb3}
nav{left:0;right:0;bottom:0;height:84px;display:flex;padding:0 6px 14px}nav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;color:#d3c1a8;position:relative;text-shadow:0 1px 3px rgba(8,5,3,.8)}nav b{font-weight:550}
nav.on{color:#ffd48c}nav .on:before{content:"";position:absolute;width:120px;height:84px;left:50%;top:-4px;margin-left:-60px;background:radial-gradient(50% 50% at 50% 46%,rgba(255,158,58,.42),rgba(255,140,40,.13) 55%,transparent);z-index:-1}nav{z-index:1}
.day nav a{color:#4d3721;text-shadow:none}.day nav .on{color:#7a3200}.day nav .on:before{background:radial-gradient(50% 50% at 50% 46%,rgba(255,176,70,.85),rgba(255,190,100,.25) 60%,transparent)}
.nodes{left:0;top:0}.back{left:12px;top:58px;width:44px;height:44px;display:grid;place-items:center}
.limb{font-size:14.500px;font-weight:600;color:#f6e6cd;text-shadow:0 1px 3px #0c0805,0 0 10px #0c0805,0 0 18px #0c0805}
.limb,.stop,.act{isolation:isolate}.limb:before,.stop:before,.act:before{content:"";position:absolute;inset:-14px -20px;z-index:-1;background:radial-gradient(50% 50%,rgba(12,8,5,.80),rgba(12,8,5,.55) 50%,transparent)}.stop:before{inset:-2px -22px;opacity:.72}.act:before{inset:-6px -6px;opacity:.62}
.foot{left:26px;top:756px;height:64px;display:flex;flex-direction:column;justify-content:center;gap:5px;text-shadow:var(--sh)}.fn{font-size:21px;font-weight:620}.pips{display:flex;gap:7px;margin-left:-3px}
.epic{display:flex;align-items:center;gap:5px;font-size:18px;color:#f6b3cd}.epic b{margin-left:7px}
'''
open('index.html','w').write('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>The Lantern</title><style>'+CSS+'</style><body>'+DEFS+home(0)+verse()+journey()+tree()+item()+home(1)+'</body></html>')
