import json,math,shutil,os
for f in('ale.woff2','mona-sans.woff2'): shutil.copy('../kit/'+f,f)
st=json.load(open('steps.json'))
I={ # solid glyphs, 24 units
'home':'M3.2 11.4 12 3.6l8.8 7.8-1.6 1.6-.9-.8.3 8.2h-4.8v-5.6c0-2.6-3.6-2.6-3.6 0v5.6H5.4l.3-8.2-.9.8z',
'foryou':'M12.6 2.4c.5 3.6 5.9 6 5.9 11.6 0 4.4-2.8 7.4-6.5 7.4s-6.5-2.9-6.5-6.9c0-3 1.700-5 3.200-6.400.2 1.700.8 2.600 1.700 3.100-.3-3.200.300-6.200 2.200-8.800Z',
'journey':'M2.400 20.400 8.700 7.600l3 5 2.900-7.400 7 15.200h-6.100c-.4-2.400-3-2.800-2.500-5.200-2 1.500-1.300 3.300-3.200 5.200Z',
'bible':'M11.300 6.200C9 4.500 5.800 4.100 2.600 4.700v13.600c3.200-.500 6.300-.100 8.700 1.500Zm1.400 0c2.300-1.700 5.500-2.100 8.700-1.500v13.600c-3.200-.500-6.300-.100-8.700 1.500Z',
'friends':'M8.500 11.200a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400Zm8 .5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM1.700 20c0-4.800 2.800-7.500 6.800-7.500s6.800 2.700 6.800 7.500Zm15 0c0-2.700-.6-4.800-2-6.500 4.500-1.500 7.700 1.200 7.700 6.500Z',
'sermons':'M5.200 3.800h12.900c1.700 0 2.700 1.200 2.700 3v2h-3.400v8.500c0 2-1.200 3-3 3H5.700c-1.800 0-2.900-1.100-2.900-3v-1h3.400V6.600c0-1-.300-1.900-1-2.800Zm3.500 4.100v1.700h6V7.900Zm0 3.700v1.700h6v-1.700Z',
'share':'M14 3.700l7.700 6.900-7.700 7v-4.200c-5-.2-8.400 1.700-11.200 6.300C3.200 12.700 7.200 8.300 14 7.900Z',
'like':'M12 20.700C6.500 16.800 2.600 13.200 2.600 8.900c0-5 6.500-6.800 9.400-2.300 2.900-4.500 9.400-2.700 9.400 2.300 0 4.300-3.900 7.900-9.400 11.800Z',
'study':'M10.300 2.800a7.500 7.500 0 1 0 4.500 13.500l4.600 4.700 2-2-4.700-4.600A7.500 7.500 0 0 0 10.300 2.800Zm0 2.700a4.800 4.800 0 1 1 0 9.600 4.800 4.800 0 0 1 0-9.600Z',
'more':'M4.800 9.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Zm7.200 0a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Zm7.200 0a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Z',
'growth':'M11 21v-7.200C5.600 14 2.700 10.800 2.600 5.300c5.200-.2 8.200 1.700 9.300 5.300.9-4.400 4.300-7 9.500-6.900.1 6-2.900 9.700-8.100 10.100V21Z',
'story':'M4 3.500h10.500l5.500 5.300v11.700H4Zm9.300 1.900v4.600H18ZM7 12.300V14h10v-1.700Zm0 3.500v1.700h7v-1.700Z',
'items':'M8 7V5.700C8 1.700 16 1.700 16 5.700V7h3.300l1.500 13.500H3.200L4.700 7Zm2 0h4V5.900c0-1.700-4-1.700-4 0Zm.2 4v3.700h3.600V11Z',
'chests':'M3 11C3 6.500 5 4.300 8.200 4.300h7.600C19 4.300 21 6.500 21 11h-6.700V9.500H9.700V11Zm0 1.600h6.700v2.700h4.600v-2.700H21v7.700H3Z',
'profile':'M12 11.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9ZM3.600 21c0-5.300 3.300-8.200 8.400-8.200s8.400 2.900 8.400 8.200Z',
'coin':'M12.300 2.700c5.300.1 9 4 8.900 9.400-.1 5.400-4 9.300-9.300 9.200-5.300-.1-9.100-4-9-9.400.1-5.300 4-9.300 9.400-9.200Zm.2 4.200c-1.300 2-4 3.600-3.900 6.400.1 2.200 1.500 3.600 3.500 3.600 2.100 0 3.500-1.500 3.400-3.700-.1-2.500-2.300-3.900-3-6.300Z',
'back':'M14.700 4.200 17 6.300 11.200 12l5.800 5.700-2.300 2.100L6.700 12Z',
'play':'M6.500 3.600c5 2.300 9.500 5 13.300 8.400-3.800 3.400-8.300 6.100-13.300 8.400.8-5.600.8-11.200 0-16.800Z',
'g_staff':'M9.200 21.700 10 9.200C9.700 5.400 11.300 2.300 14.700 2.300c3.200 0 4.700 2.500 3.900 5.400-.5 1.700-2.900 1.900-3.100.2l1.100-.6c.5-1.300-.3-2.700-1.800-2.700-1.700 0-2.400 1.900-2.200 4.700l-.7 12.500Z',
'g_cloak':'M12 1.800c2.900.3 4.300 2.600 3.900 5.700 3 1.300 4.200 6.500 5.300 13-1.900 1.100-4.700 1.700-7.900 1.800L12.700 11.500c1-.9 1.600-2.100 1.500-3.700-.1-1.600-1-2.500-2.200-2.500S9.900 6.200 9.800 7.800c-.1 1.600.5 2.800 1.500 3.700l-.6 10.800c-3.200-.1-6-.7-7.900-1.800 1.100-6.500 2.300-11.700 5.300-13C7.700 4.400 9.100 2.100 12 1.800Z',
'g_lamp':'M2.300 10.700c2.800.7 5.300.2 7.700-1.300h4.300c1.500 1.200 3 1.600 4.300 1 2.200-1 4.100.6 3 2.700-.8 1.700-2.700 2.200-4.300 1.900-.9 1.600-2.300 2.700-4 3.200l.8 2H8.400l.8-2c-3.400-1.200-5.300-3.900-6.900-7.500ZM3.800 3c1.800 1.900 2.400 3.400 1.500 5.700C3.100 8.300 2.300 6 3.800 3Z',
'g_sandal':'M2.500 17.600c5.500 1.600 13 1.700 19 .3.7 1.400.2 2.600-1.200 2.900-5.600 1-11.300 1-16.800 0-1.300-.3-1.700-1.700-1-3.200ZM4 5.500c1-.3 2-.3 3 0l.3 2.300c3.300 3.600 7.200 6.300 12.200 7.500l1 1.300c-1.500.4-3 .6-4.500.7-1.300-1.800-3.300-2.900-5.500-3l-1.200 3c-2.200-.1-4.300-.3-6.300-.7ZM6.300 10.500l-.3 5h1.500l1.200-2.900Z',
'g_bag':'M7 8C7 1 17 1 17 8c2.700 3 4.200 6.400 3.700 10-.5 2.700-3 3.600-8.700 3.600S3.800 20.700 3.300 18C2.800 14.400 4.300 11 7 8Zm2.300-.7c1.700.6 3.700.6 5.400 0C14.400 3.900 9.600 3.900 9.300 7.300Z'}
ic=lambda n,s=26,c='':f'<svg class="i {c}" width="{s}" height="{s}" viewBox="0 0 24 24"><path d="{I[n]}"/></svg>'
EM="M9 15C52 6 140 11 226 7c44-2 78 1 105-6-7 13-6 23-11 36-6 15-22 19-50 20-78 3-160-3-228 3C19 62 5 55 3 41 2 31 3 20 9 15Z"
def button(txt,icon,y,x=28,w=334,h=62,cls=''):
    return f'<div class="btn {cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><img src="ember.png" alt=""><span>{ic(icon,24)}{txt}</span></div>'
def tabs(on,light=''):
    o=f'<nav class="{light}">'
    for k,n in(('home','Home'),('foryou','For You'),('journey','Journey'),('bible','Bible'),('friends','Friends')):
        o+=f'<a class="{"on" if k==on else ""}">{ic(k,25)}<b>{n}</b></a>'
    return o+'</nav>'
def phone(img,body,cls=''): return f'<div class="phone {cls}" style="background-image:url({img}.jpg)">{body}</div>\n'
def home(light):
    b='<h1 class="hello">Good evening,<em>Sam</em></h1>'
    for k,n,x,y in(('foryou','For You',52,322),('bible','Bible',138,340),('sermons','Sermons',228,388),('share','Share',318,440)): b+=f'<a class="it" style="left:{x-44}px;top:{y}px">{ic(k,30)}{n}</a>'
    b+='<div class="scr" style="left:28px;top:492px;width:334px"><h2>Luke 2:7</h2><p style="font-size:20.5px;line-height:27px">And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger, because there was no room for them in the inn.</p></div>'
    return b+button('Start','play',696)+tabs('home')
def hull(u,v):
    S=[(66,214),(86,286),(100,370),(113,460),(131,560),(158,660),(176,720)]; t=v*(len(S)-1); i=min(int(t),len(S)-2); f=t-i; a=[S[i][k]+(S[i+1][k]-S[i][k])*f for k in(0,1)]
    R=(402,318+v*398); B=((a[0]+R[0])/2-26*(1-v),(a[1]+R[1])/2+30-26*v); return tuple((1-u)**2*a[k]+2*u*(1-u)*B[k]+u*u*R[k] for k in(0,1))
def ship():
    b=''; V=[.03,.185,.34,.495,.65,.805,.94]
    def row(i,u,html,c):
        v=(V[i]+V[i+1])/2; x,y=hull(u,v); x2,y2=hull(u+.3,v); a=math.degrees(math.atan2(y2-y,x2-x)); return f'<a class="{c}" style="left:{x:.1f}px;top:{y-29:.1f}px;transform:rotate({a:.2f}deg)">{html}</a>'
    b+=row(0,.13,'Sam<i>Level 4</i>','plk name')
    for i,(k,n) in enumerate((('growth','Growth'),('story','Story'),('items','Items'),('chests','Chests'),('profile','Profile'))): b+=row(i+1,.13,ic(k,29)+n,'plk')
    pts=[hull(.075+.925*i/50,0) for i in range(51)]; d='M'+' L'.join(f'{x:.1f} {y-13:.1f}' for x,y in pts[:32]); 
    b+=f'<svg class="full" viewBox="0 0 390 844"><path d="{d}" fill="none" stroke="#ff8a2e"  stroke-opacity=".17" stroke-width="13" stroke-linecap="round"/><path d="{d}" fill="none" stroke="url(#rl)" stroke-width="4.600" stroke-linecap="round"/></svg>'
    return b+button('Use your coin','coin',702)+tabs('journey')
def verse():
    b='<div class="scr" style="left:28px;top:304px;width:320px"><p style="font-size:30px;line-height:40px">Come, let us sing<br>for joy to the LORD;<br>let us shout to the<br>Rock of our salvation!</p><h2 style="margin-top:14px">Psalm 95:1</h2></div>'
    for k,n,x,y in(('like','Like',246,152),('study','Study',292,226),('share','Share',326,300),('more','More',357,374)): b+=f'<a class="act {k}" style="left:{x-30}px;top:{y}px">'+(f'<svg class="fl" viewBox="-34 -34 68 68"><ellipse rx="34" ry="34" fill="url(#sg)"/><path d="{FL}" transform="translate(0 0) scale(2.05 1.75)" fill="url(#em)"/></svg>' if k=='study' else '')+f'{ic(k,29)}{n}</a>'
    return b+tabs('foryou')
BUD="M0-9.500C4.600-5 6.600-1 5.800 3.400 5.100 7 2.700 9.200-.4 9.300-3.700 9.100-5.900 6.800-6.200 3.300-6.500-.9-3.900-4.700 0-9.500Z"
FL="M.8-15C2.200-8.500 8.600-4.500 8.300 3.200 8 8.700 4.600 11.800-.2 11.800-5.100 11.700-8.300 8.300-8.300 3.400-8.300-3.400-1.200-7 .8-15Z"
def seed(x,y,s,k=1):
    if s=='a': g=f'<path d="{BUD}" fill="#8a7464" transform="scale(.8)"/><path d="M-1.500 5C-3.500 1.500-1.500-2.500.300-5" stroke="#c0a68f" stroke-width="1.300" fill="none" stroke-linecap="round" transform="scale(.8)"/>'
    elif s=='n': g=f'<ellipse rx="34" ry="34" fill="url(#sg)"/><path d="{FL}" fill="#3a1c0c" stroke="#ffb45e" stroke-width="2.600" stroke-linejoin="round" transform="scale(1.250)"/><path d="{FL}" fill="#ffd894" transform="translate(0 4) scale(.62)"/>'
    else: g=f'<ellipse rx="19" ry="19" fill="url(#sg)"/><path d="{FL}" fill="#ffe3a8"/><path d="{FL}" fill="#fffaf0" transform="translate(0 3) scale(.5)"/>'
    return f'<g transform="translate({x} {y}) scale({k})">{g}</g>'
def tree():
    b='<svg class="full" viewBox="0 0 390 844">'
    for k,P in st.items():
        for i,(x,y) in enumerate(P): b+=seed(x,y,('w','w','n','a')[i] if k=='wisdom' else 'a',1 if k!='wisdom' or i!=2 else 1)
    b+=seed(196,212,'a',1.45)+'</svg>'
    for n,x,y,c in(('Love',197,116,'love'),('Wisdom',94,190,'wis'),('Courage',300,194,''),('Knowledge',60,316,''),('Perseverance',326,312,'sm'),('Self-control',56,469,'sm'),('Kindness',336,463,'')): b+=f'<b class="lf {c}" style="left:{x-60}px;top:{y-14}px">{n}</b>'
    b+=f'<a class="bk">{ic("back",26)}</a><div class="nx"><h2>Wisdom</h2><svg width="100" height="30" viewBox="0 0 100 30">'+''.join(seed(9+i*25,17,'wwna'[i] if i!=2 else 'a',.82) for i in range(4))+'</svg></div>'
    return b+button('Grow','growth',747,x=196,w=170,h=60)
def item():
    b=f'<a class="bk">{ic("back",26)}</a><div class="rar"><svg width="86" height="26" viewBox="0 0 86 26">'+''.join(f'<path d="{FL}" transform="translate({10+i*21} 15) scale(.8)" fill="{"#f3a3a0" if i<3 else "#5b3338"}"/>' for i in range(4))+'</svg><b>Epic</b></div>'
    b+='<h1 class="ttl">Shepherd’s Staff</h1><div class="scr" style="left:28px;top:598px;width:334px"><p style="font-size:22px;line-height:29px">Your rod and Your staff,<br>they comfort me.</p><h2 style="position:absolute;right:0;top:36px;font-size:15px">Psalm 23:4</h2></div><div class="gear">'
    for k in('g_staff','g_cloak','g_lamp','g_bag','g_sandal'): b+=f'<a class="{"on" if k=="g_staff" else ""}">{ic(k,36)}</a>'
    return b+'</div>'+button('Wear','g_staff',758)
CSS='''@font-face{font-family:Ale;src:url(ale.woff2)}@font-face{font-family:Mona;src:url(mona-sans.woff2);font-weight:200 900;font-stretch:75% 125%}
*{box-sizing:border-box;margin:0;padding:0}body{background:#2a211c;padding:24px;display:flex;flex-wrap:wrap;gap:24px;font-family:Mona,sans-serif;-webkit-font-smoothing:antialiased}
.phone{position:relative;width:390px;height:844px;overflow:hidden;background-size:390px 844px;color:#f8ecda;--em:#ffb661}
.phone>*{position:absolute}.i{fill:currentColor;display:block;flex:none}.full{inset:0;width:390px;height:844px;pointer-events:none}
.hello{left:26px;top:64px;font-size:19px;font-weight:500;line-height:1.1}.hello em{display:block;font-style:normal;font-size:56px;font-weight:750;letter-spacing:-2px;line-height:1.02;margin-left:-3px}
.it{width:88px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:15px;font-weight:600;min-height:52px}
.scr p{font-family:Ale;color:#fdf3e4}.scr h2{font-size:17px;font-weight:650;color:var(--em);margin-bottom:5px}
.btn{display:block}.btn img{position:absolute;left:-2.4%;top:-16%;width:105.4%;height:128%}.btn:before{content:"";position:absolute;inset:-34px -28px;background:radial-gradient(closest-side,rgba(255,130,40,.42),rgba(255,120,30,0))}
.btn span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:10px;color:#1d0d04;font-size:21px;font-weight:750;letter-spacing:-.2px}
nav{left:10px;right:10px;top:772px;height:62px;display:flex}nav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#b9a593}nav b{font-size:12px;font-weight:600}nav .on{color:var(--em)}
.plk{height:58px;display:flex;align-items:center;gap:14px;font-size:27px;font-weight:700;letter-spacing:-.6px;transform-origin:0 50%;white-space:nowrap}.plk .i{color:#d9bd9c}.name{font-size:40px;letter-spacing:-1.400px;font-weight:800}.name i{font-style:normal;font-size:17px;letter-spacing:0;font-weight:650;color:var(--em);margin-top:12px}
.act{width:60px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#1c100a;font-size:14px;font-weight:700}
.act .i,.act{position:absolute}.act .i{position:relative}.fl{position:absolute;left:-9px;top:-28px;width:78px;height:78px}.lf{width:120px;text-align:center;font-size:16px;font-weight:700;letter-spacing:-.2px;line-height:28px}.lf.sm{font-size:14.500px}.lf.love{font-size:25px;font-weight:800;letter-spacing:-.6px}.lf.wis{color:#ffc67c;font-size:18px}
.bk{left:14px;top:58px;width:44px;height:44px;display:grid;place-items:center}
.nx{left:28px;top:738px}.nx h2{font-size:30px;font-weight:800;letter-spacing:-1px;line-height:36px}.nx svg{margin-top:4px;overflow:visible}
.rar{left:26px;top:512px;display:flex;align-items:center;gap:8px;color:#f7b0ab;font-size:18px}.ttl{left:26px;top:542px;font-size:41px;font-weight:800;letter-spacing:-1.700px;line-height:48px;white-space:nowrap}
.gear{left:22px;top:688px;width:346px;display:flex;justify-content:space-between}.gear a{width:58px;height:54px;display:grid;place-items:center;color:#8d5f62}.gear .on{color:#ffc27a}
.light{color:#2b180d;--em:#9a3f0b}.light .scr p{color:#24140b}.light nav a{color:#5f4433}.light nav .on{color:#8f3808}.light .btn:before{background:radial-gradient(closest-side,rgba(255,150,60,.5),rgba(255,150,60,0))}'''
D='''<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="em" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#ffc674"/><stop offset=".5" stop-color="#fd9d45"/><stop offset="1" stop-color="#ef7a2c"/></linearGradient><linearGradient id="rl" gradientUnits="userSpaceOnUse" x1="85" y1="0" x2="275" y2="0"><stop stop-color="#e98236"/><stop offset=".75" stop-color="#ffb35c"/><stop offset="1" stop-color="#fff0c4"/></linearGradient><radialGradient id="hot" cx=".3" cy=".45" r=".42"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></radialGradient><radialGradient id="sg"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".85"/><stop offset=".45" stop-color="#ff8424" stop-opacity=".3"/><stop offset="1" stop-color="#ff7a18" stop-opacity="0"/></radialGradient></defs></svg>'''
h='<!doctype html><html lang="en"><meta charset="utf-8"><title>D: Silhouette and Ember</title><style>'+CSS+'.act.study{gap:11px;margin-top:-3px}.act{color:#120904}.scr p{text-wrap:pretty}</style><body>'+D
h+=phone('home',home(0))+phone('rock',verse())+phone('ship',ship())+phone('tree',tree())+phone('staff',item())+phone('home-light',home(1),'light')
open('index.html','w').write(h)
