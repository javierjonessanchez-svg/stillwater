import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
I={'home':'<path d="M4 11.2 12 4l8 7.2V19a1.4 1.4 0 0 1-1.4 1.4H15v-5.2h-6v5.2H5.4A1.4 1.4 0 0 1 4 19z"/>','foryou':'<path d="M12 20.4C6.6 16.6 5 13 6.2 9.6 7 7.200 9 5 12 3c3 2 5 4.200 5.800 6.600 1.200 3.400-.4 7-5.800 10.800z"/><path d="M12 20V11"/>',
'journey':'<path d="M7 20.500C7 16 17 16.500 17 12.300S8.500 9 8.500 5.800"/><path d="M8.500 3v0M4 20.500h16"/>','bible':'<path d="M12 6.500C9.800 4.900 7 4.600 3.800 5v13.200c3.200-.4 6-.1 8.200 1.500 2.200-1.600 5-1.900 8.200-1.500V5C17 4.600 14.200 4.900 12 6.500zM12 6.500v13"/>',
'friends':'<circle cx="8.700" cy="8.200" r="3.200"/><path d="M2.800 19.500c.4-3.900 2.700-5.900 5.900-5.900s5.500 2 5.900 5.900M15.400 5.300a3.200 3.200 0 0 1 0 5.900M17.300 14c2.300.7 3.600 2.600 3.900 5.500"/>',
'sermons':'<path d="M4.500 14.500V12a7.500 7.500 0 0 1 15 0v2.500"/><path d="M4.500 14c2.600-.4 3.600.7 3.600 3s-1.200 3.300-2.200 3.100c-1.300-.3-1.600-3-1.400-6.100zM19.500 14c-2.600-.4-3.600.7-3.600 3s1.200 3.300 2.200 3.100c1.300-.3 1.600-3 1.400-6.100z"/>',
'share':'<path d="M4 18.500c.6-6 4.600-9 10-9V5l6.500 6.700L14 18v-4.300c-4.300 0-7.400 1.300-10 4.800z"/>','heart':'<path d="M12 20.200C6 16.200 3.400 13 3.400 9.300 3.400 6.500 5.400 4.500 8 4.500c1.700 0 3.200 1 4 2.500.8-1.500 2.300-2.500 4-2.500 2.600 0 4.600 2 4.600 4.800 0 3.700-2.600 6.900-8.600 10.900z"/>',
'more':'<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3"/>','back':'<path d="M14.500 5 8 12l6.500 7"/>','arrow':'<path d="M4 12h15M13 6l6.300 6-6.300 6"/>',
'growth':'<path d="M12 21v-9M12 14c-4.600 0-7-2.300-7-6.600 4.400 0 7 2.100 7 6.600zM12 11.500c0-4.200 2.300-6.700 6.800-7 0 4.700-2.400 7-6.800 7z"/>','items':'<path d="M9 21.500 9.600 9C9.800 5 11.800 3 14.300 3.200c2.600.2 3.900 2.600 3 4.900"/>','chests':'<path d="M4 11.500C4 7.500 5.500 6 8 6h8c2.500 0 4 1.500 4 5.500zM4.300 11.500 5 19h14l.7-7.500M12 10.500v3.500"/>','profile':'<circle cx="12" cy="8" r="3.700"/><path d="M4.800 20.200c.6-4.300 3.300-6.500 7.200-6.500s6.600 2.200 7.200 6.500"/>',
'check':'<path d="M4.500 12.800 9.800 18 19.500 6.500"/>'}
def ic(n,s=24,w=1.9,x=''):return f'<svg class="ic" {x} width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'
STONE='M7 45C-1 23 24 5 74 3.500 130 2 184 11 214 29c6 4 5 8-2 11C168 57 112 63 63 62 30 61 12 59 7 45Z'
def btn(t,icon,w=212,h=62,st='',right=''):
    return f'''<a class="btn" style="width:{w}px;height:{h}px;{st}"><svg class="halo" viewBox="0 0 220 66" preserveAspectRatio="none"><path d="{STONE}" fill="#ff9a45"/></svg><svg viewBox="0 0 220 66" preserveAspectRatio="none"><path d="{STONE}" fill="url(#ember)"/><path d="M9 48C30 60 60 60.500 90 58.500 140 55 186 46 211 38 168 56 112 62 63 61 34 60 16 58 9 48Z" fill="#fffbe9" opacity=".75"/></svg><span>{icon}{t}{right}</span></a>'''
def tag(n,t,x,y,cls=''):return f'<a class="tag {cls}" style="left:{x}px;top:{y}px"><svg viewBox="0 0 220 66" preserveAspectRatio="none"><path d="{STONE}"/></svg><span>{ic(n,19)}{t}</span></a>'
def tabs(a):
    o=''
    for n,t in(('home','Home'),('foryou','For You'),('journey','Journey'),('bible','Bible'),('friends','Friends')):
        on=n==a;o+=f'<a class="{"on" if on else ""}">{"<svg class=dawn viewBox=&quot;0 0 78 60&quot;><ellipse cx=39 cy=60 rx=36 ry=34 fill=url(#rise) /><path d=&quot;M3 58.500Q39 53 75 58.500 39 61.500 3 58.500Z&quot; class=hz /></svg>".replace("&quot;",chr(34)) if on else ""}{ic(n,25)}<b>{t}</b></a>'
    return f'<nav>{o}</nav>'
def blade(p,w,st=''):
    return f'<svg class="blade" style="{st}" width="{w}" height="22" viewBox="0 0 200 22" preserveAspectRatio="none"><path d="M0 15Q90-2 200 9 100 13 0 15Z" class="tr"/><clipPath id="c{w}"><rect width="{200*p}" height="22"/></clipPath><path d="M0 15Q90-2 200 9 100 13 0 15Z" fill="url(#fillb)" clip-path="url(#c{w})"/></svg><svg width="60" height="60" viewBox="0 0 60 60" style="left:{24+w*p-31:.0f}px;top:100px"><circle cx="30" cy="30" r="28" fill="url(#gl)"/><circle cx="30" cy="30" r="5" fill="#fff0cf"/></svg>'
LUKE='And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger, because there was no room for them in the inn.'
def home(l):
    s='_l' if l else ''
    T=[('foryou','For You',8,604,200,175),('bible','Bible',196,592,140-8,109),('sermons','Sermons',272,628-8,132,109),('share','Share your faith',186,690,204,94)]
    T=[('foryou','For You',2,598,196,170),('bible','Bible',172,586,126,102),('sermons','Sermons',270,586,124,102),('share','Share your faith',178,680,214,96)]
    t=''.join(f'<a class="tile" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background-image:url(art/t_{n}{s}.webp)"><span class="{"big" if n=="foryou" else ""}">{ic(n,24 if n=="foryou" else 18)}{q}</span></a>' for n,q,x,y,w,h in T)
    return f'''<div class="phone {"light" if l else ""}"><img class="bg" src="art/{"light" if l else "home"}.jpg"><div class="low"></div>
<div class="hi">Good {"evening"},<br><b>Sam</b></div><p class="sc" style="top:166px;font-size:21.500px;line-height:28px">{LUKE}</p>
<div class="ref" style="top:352px">Luke 2:7</div>{btn('Start','',176,60,'right:14px;top:334px',ic('arrow',24,2.4))}{t}{tabs('home')}</div>'''
# --- tree steps, in kit picture pixels -> phone pixels
S=390/1021.;OY=(1312-1715*.7639)/2
def tp(x,y):return x*S+(390*.5-510*S),y*S+OY
STEP={'Wisdom':[(417,1165),(385,1035),(284,870),(284,740)],'Knowledge':[(348,1316),(203,1262),(92,1130),(112,960)],'Courage':[(606,1085),(684,925),(642,745),(748,592)],'Perseverance':[(660,1235),(800,1150),(842,1000),(885,850)],'Self-control':[(330,1473),(207,1500),(84,1432)],'Kindness':[(684,1393),(812,1437),(925,1320)]}
LAB={'Wisdom':(82,176),'Knowledge':(6,268),'Courage':(248,150),'Perseverance':(288,239),'Self-control':(8,484),'Kindness':(312,410)}
PET='M0 0C-7-4-7.500-12 0-16 7.500-12 7-4 0 0Z'
def bud(x,y,k,love=0):
    if k=='on':return f'<g transform="translate({x:.0f} {y:.0f})"><circle r="24" fill="url(#gl)"/>'+''.join(f'<path d="{PET}" transform="rotate({a}) scale({1 if a%72==0 else .7})" fill="{"#fff3cf" if a%72==0 else "#ffcf7a"}" stroke="#a85a1e" stroke-width=".7"/>' for a in [36,108,180,252,324,0,72,144,216,288])+'<circle r="3.600" fill="#d9772a"/></g>'
    if k=='next':return f'<g transform="translate({x:.0f} {y:.0f})"><circle r="46" fill="url(#gl)"/><path d="M0 19C-17 13-20-5-13-17c4 2 6 5 7 8C-5-16-3-21 0-26c3 5 5 10 6 17 1-3 3-6 7-8C20-5 17 13 0 19Z" fill="url(#nb)"/><path d="M0 19C-9 9-9-9 0-26 9-9 9 9 0 19Z" fill="#fff6d8"/><path d="M0 24C-9 22-14 16-15 8-8 9-3 13 0 18 3 13 8 9 15 8 14 16 9 22 0 24Z" fill="#6d4420"/></g>'
    z=1.5 if love else 1
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({z})"><path d="M0 9C-8 6-8.500-3 0-12 8.500-3 8 6 0 9Z" fill="{"#f0b49a" if love else "#c99a84"}" stroke="#1d120d" stroke-width="1.600"/><path d="M0 10C-6 9-8 5-8 1-4 2-1 5 0 8 1 5 4 2 8 1 8 5 6 9 0 10Z" fill="#4a3226"/></g>'
def tree():
    o='';lab=''
    for n,ps in STEP.items():
        for i,p in enumerate(ps):
            x,y=tp(*p);k='off'
            if n=='Wisdom':k='on' if i<2 else 'next' if i==2 else 'off'
            o+=bud(x,y,k)
        x,y=LAB[n];lab+=f'<span class="lab {"me" if n=="Wisdom" else ""}" style="left:{x}px;top:{y}px">{n}</span>'
    x,y=tp(500,500);o+=bud(x,y,'off',1);lab+=f'<span class="lab" style="left:{x+17:.0f}px;top:{y-13:.0f}px">Love</span>'
    return f'''<div class="phone"><img class="bg" src="art/tree.jpg"><div class="topv"></div><svg class="fx" viewBox="0 0 390 844">{o}</svg>{lab}
<a class="bk">{ic('back',26,2.2)}</a><div class="ttl" style="top:58px;left:58px">Growth</div><div class="cnt" style="top:62px;right:22px"><b>2</b>/23</div>{btn('Wake','',168,58,'left:111px;top:690px',ic('arrow',23,2.4))}{tabs('journey')}</div>'''
def gear(n,t,on,x,w,art):return f'<a class="gear {on}" style="left:{x}px;width:{w}px"><svg viewBox="0 0 100 96" preserveAspectRatio="none"><path d="M5 70C-2 40 14 8 46 5c30-3 48 16 50 40 2 26-14 44-44 46C24 93 9 86 5 70Z"/></svg><svg class="g" viewBox="0 0 48 48">{art}</svg><b>{t}</b></a>'
G=dict(staff='<path d="M19 45 20 17C20 8 25 4 31 5c6 1 8 8 4 12" fill="none" stroke="#3a2010" stroke-width="6" stroke-linecap="round"/><path d="M19 45 20 17C20 8 25 4 31 5c6 1 8 8 4 12" fill="none" stroke="#e0a05c" stroke-width="3.600" stroke-linecap="round"/><path d="m16.500 27 7 2M16.500 31l7 2" stroke="#7a2f16" stroke-width="2.400"/>',
cloak='<path d="M17 8c4 3 10 3 14 0 6 3 9 18 10 32-10 5-24 5-34 0C8 26 11 11 17 8Z" fill="#a4573a"/><path d="M24 11c-2 10-3 20-2 32M33 12c2 9 3 18 3 29M15 14c-2 8-3 17-3 27" stroke="#6b3020" stroke-width="2" fill="none"/><path d="M17 8c4 3 10 3 14 0l2 4c-6 4-12 4-18 0Z" fill="#e39a6a"/>',
lamp='<path d="M4 26c3-5 9-7 18-7s15 1 22 3c-2 8-9 15-21 15S6 33 4 26Z" fill="#b9754a"/><path d="M4 26c3-5 9-7 18-7s15 1 22 3c-8 2-32 4-40 4Z" fill="#e0a273"/><path d="M41 21c-4-3-2-8 1-13 3 5 5 10 1 13Z" fill="#ffd98a"/><path d="M17 38h14l2 4H15Z" fill="#7a4628"/>',
sandals='<path d="M9 40C5 30 5 14 12 9c7-1 9 8 8 15s1 12-2 16-7 4-9 0ZM28 40c-3-6-1-10-2-16s1-16 8-15c7 5 7 21 3 31-2 4-7 4-9 0Z" fill="#c08a58"/><path d="m7 22 13 5M7 29l13-6M26 27l14-5M27 23l13 6" stroke="#5b3018" stroke-width="2.800"/>')
def rar(n):return '<svg class="rar" width="78" height="26" viewBox="0 0 78 26">'+''.join(f'<path transform="translate({9+i*19} 14)" d="M0 9C-7 6-7.500-3 0-11 7.500-3 7 6 0 9Z" fill="{"url(#ep)" if i<n else "#0003"}" />' for i in range(4))+'</svg>'
item=f'''<div class="phone epic"><img class="bg" src="art/item.jpg"><div class="low2"></div><a class="bk">{ic('back',26,2.2)}</a>
<div class="ttl" style="top:466px;left:24px;font-size:37px;line-height:36px;width:300px">Shepherd’s<br>Staff</div><div class="epw" style="top:478px;right:20px">{rar(3)}<b>Epic</b></div>
<p class="sc" style="top:552px;font-size:22px;line-height:28px">Your rod and Your staff,<br>they comfort me.</p><div class="ref" style="top:614px">Psalm 23:4</div>
{gear('staff','Staff','on',14,98,G['staff'])}{gear('cloak','Cloak','',113,84,G['cloak'])}{gear('sandals','Sandals','',202,84,G['sandals'])}{gear('lamp','Lamp','',291,84,G['lamp'])}{btn('Carry','',210,62,'left:90px;top:762px',ic('check',23,2.6))}</div>'''
verse=f'''<div class="phone"><img class="bg" src="art/verse.jpg"><div class="topv"></div><p class="sc" style="top:92px;font-size:33px;line-height:41px;right:20px">Come, let us sing for joy to the LORD; let us shout to the Rock of our salvation!</p><div class="ref" style="top:306px;font-size:17px">Psalm 95:1</div>
<div class="acts"><a>{ic('heart',30,1.9)}<b>Like</b></a>{btn('Study','',160,60,'position:relative;flex:none',ic('arrow',23,2.4))}<a>{ic('share',30,1.9)}<b>Share</b></a><a>{ic('more',30,1.9)}<b>More</b></a></div>{tabs('foryou')}</div>'''
I['story']=I['bible']
coin='<svg class="ic" width="27" height="27" viewBox="0 0 28 28"><path d="M14 2.500c7 0 11.500 4.800 11.300 11.700C25 21 20.500 25.600 13.700 25.500 7 25.300 2.600 20.500 2.700 13.800 2.800 7 7.200 2.500 14 2.500Z" fill="#7a3a10"/><path d="M14 5.500c5 0 8.400 3.500 8.300 8.600-.2 5-3.500 8.400-8.500 8.400-4.900-.1-8.200-3.600-8.100-8.600C5.800 8.900 9 5.500 14 5.500Z" fill="#ffdc92"/><path d="M14 20.500v-6M14 16c-3.500 0-5-1.800-5-4.800 3.300 0 5 1.600 5 4.800ZM14 14.500c0-3 1.600-4.700 5-5 0 3.300-1.700 5-5 5Z" stroke="#7a3a10" stroke-width="1.500" fill="none"/></svg>'
journey=f'''<div class="phone"><img class="bg" src="art/journey.jpg"><div class="topv"></div><div class="huge" style="top:52px;left:24px">Sam</div><div class="cnt" style="top:64px;right:24px">Level <b>4</b></div>{blade(.62,342,'left:24px;top:122px')}
{tag('growth','Growth',30,430)}{tag('story','Story',270,416)}{tag('chests','Chests',232,548)}{tag('items','Items',14,628)}{tag('profile','Profile',266,704)}{btn('Use your coin',coin,234,66,'left:12px;top:694px')}{tabs('journey')}</div>'''
I['story']=I['bible'];journey=journey.replace('KeyError','')
css='''@font-face{font-family:Mona;src:url(mona-wdth.woff2);font-weight:200 900;font-stretch:75% 125%}@font-face{font-family:Ale;src:url(ale.woff2)}
*{box-sizing:border-box;margin:0}body{background:#2a2523;display:flex;flex-wrap:wrap;gap:22px;padding:22px;font-family:Mona,sans-serif}
.phone{position:relative;width:390px;height:844px;overflow:hidden;background:#120e0c;color:#fff4e2;--ink:#fff4e2;--soft:#e6cdb4;--em:#ffc67c;flex:none}
.phone>*{position:absolute}.bg{inset:0;width:100%;height:100%}.ic{flex:none}.fx{inset:0}
.low{left:0;right:0;bottom:0;height:290px;background:linear-gradient(#120d0b00,#120d0b99 50%,#120d0b)}.low2{left:0;right:0;bottom:0;height:440px;background:linear-gradient(#17100d00,#17100de6 34%,#17100d)}.topv{left:0;right:0;top:0;height:190px;background:linear-gradient(#1b1210b0,#1b121000)}
.phone:has(nav)::after{content:"";position:absolute;z-index:1;left:0;right:0;bottom:0;height:130px;background:linear-gradient(#120d0b00,#120d0bf2 52%,#120d0b)}
.hi{left:24px;top:58px;font-size:19px;font-weight:500;line-height:24px;color:var(--soft)}.hi b{font-size:54px;line-height:56px;font-weight:800;font-stretch:112%;letter-spacing:-.03em;color:var(--ink);display:block;margin-left:-2px}.hi br{display:none}
.sc{left:24px;right:24px;text-wrap:balance;font-family:Ale,serif;color:var(--ink)}.ref{left:24px;font-weight:650;font-size:16px;color:var(--em)}
.btn{z-index:3;display:block}.btn svg:not(.ic){position:absolute;inset:0;width:100%;height:100%;overflow:visible}.btn .halo{filter:blur(16px);opacity:.6}.btn span{position:absolute;inset:0 10px 1px 0;display:flex;align-items:center;justify-content:center;gap:10px;color:#2a1206;font-weight:750;font-size:21px;font-stretch:106%;letter-spacing:-.01em;white-space:nowrap}
.tile{background-size:100% 100%;z-index:2}.tile span{position:absolute;left:0;right:0;bottom:13%;display:flex;gap:7px;align-items:center;justify-content:center;font-weight:650;font-size:15.500px;color:var(--ink);white-space:nowrap}.tile .big{font-size:24px;font-weight:750;bottom:15%;gap:9px}
nav{left:0;right:0;bottom:14px;display:flex;padding:0 6px;z-index:3}nav a{flex:1;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#d3bba6;position:relative}nav b{font-size:12px;font-weight:600}nav .on{color:var(--em)}nav .on .ic,nav .on b{position:relative}nav .dawn{position:absolute;width:78px;height:60px;bottom:-7px}.hz{fill:#ffd596}
.tag{z-index:2;width:112px;height:44px;display:block}.tag svg:not(.ic){position:absolute;inset:0;width:100%;height:100%;fill:#33251feb}.tag span{position:absolute;inset:0 6px 0 0;display:flex;align-items:center;justify-content:center;gap:7px;font-weight:680;font-size:16px}.tag .ic{color:var(--em)}
.huge{font-size:62px;line-height:64px;font-weight:820;font-stretch:115%;letter-spacing:-.035em}.ttl{font-size:32px;line-height:36px;font-weight:780;font-stretch:110%;letter-spacing:-.025em}.cnt{font-size:19px;font-weight:550;color:var(--ink)}.cnt b{font-size:30px;font-weight:800;font-stretch:112%}
.blade .tr{fill:#1c1310b0}.bk{left:10px;top:54px;width:44px;height:44px;display:grid;place-items:center;z-index:3}
.lab{font-size:14.500px;font-weight:700;z-index:2;color:#fff4e2;text-shadow:0 0 3px #1c100b,0 0 5px #1c100b,0 0 8px #1c100b,0 0 13px #1c100b,0 1px 18px #1c100b}.lab.me{color:#ffdc9c;font-size:18px;font-weight:800}
.acts{left:16px;right:12px;bottom:92px;display:flex;align-items:center;justify-content:space-between;z-index:3}.acts>a:not(.btn){width:60px;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12.500px}.acts>a:not(.btn) b{font-weight:600}
.epw{text-align:center;color:#ffb79c;font-size:19px}.epw b{display:block;font-weight:780}.rar{display:block}
.gear{top:648px;height:104px}.gear>svg:first-child{position:absolute;left:0;top:0;width:100%;height:82px;fill:url(#st)}.gear .g{position:absolute;width:50px;height:50px;left:50%;top:15px;margin-left:-25px}.gear b{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:13.500px;font-weight:620;color:#e6cdb4}.gear.on>svg:first-child{fill:url(#sto)}.gear.on b{color:#ffc67c}
.light{--ink:#2c170c;--soft:#5b3420;--em:#8c3c0c;background:#f8e7cb}.light .low{background:linear-gradient(#fdf0d800,#fbeccfd9 40%,#fbeccf)}.phone.light::after{background:linear-gradient(#fbeccf00,#fbeccff2 52%,#fbeccf)}.light nav a{color:#5f4230}.light nav .on{color:#8c3c0c}.light .hz{fill:#d9691c}.light .btn .halo{opacity:.4}.light .btn path[fill*=ember]{fill:url(#emberl)}'''
defs='''<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="ember" cx=".34" cy="1.25" r="1.15" gradientTransform="matrix(1 0 0 1 0 0)"><stop offset="0" stop-color="#ffeab9"/><stop offset=".4" stop-color="#ffd28c"/><stop offset=".75" stop-color="#fbb066"/><stop offset="1" stop-color="#ee8f4c"/></radialGradient>
<radialGradient id="emberl" cx=".34" cy="1.25" r="1.15"><stop offset="0" stop-color="#ffd28c"/><stop offset=".45" stop-color="#ffb35e"/><stop offset="1" stop-color="#e2702a"/></radialGradient><radialGradient id="rise"><stop offset="0" stop-color="#ff9a45" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffd88c" stop-opacity=".95"/><stop offset=".4" stop-color="#ff9a45" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0"/></radialGradient>
<linearGradient id="fillb"><stop stop-color="#c9572a"/><stop offset=".6" stop-color="#ffd58c"/></linearGradient><linearGradient id="nb" x2="0" y2="1"><stop stop-color="#ffd58c"/><stop offset="1" stop-color="#e2742c"/></linearGradient><linearGradient id="ep" x2="0" y2="1"><stop stop-color="#ffd0b8"/><stop offset="1" stop-color="#e8694c"/></linearGradient>
<linearGradient id="st" x2=".3" y2="1"><stop stop-color="#5a473c"/><stop offset=".5" stop-color="#3a2d26"/><stop offset="1" stop-color="#261c18"/></linearGradient><linearGradient id="sto" x2=".3" y2="1"><stop stop-color="#c8624a"/><stop offset=".55" stop-color="#7c3526"/><stop offset="1" stop-color="#46201a"/></linearGradient></defs></svg>'''
open('index.html','w').write('<!doctype html><meta charset=utf-8><title>Before the dawn</title><style>'+css+'</style>'+defs+home(0)+verse+journey+tree()+item+home(1))
