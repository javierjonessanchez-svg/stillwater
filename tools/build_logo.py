import math,random
HZ=344
def tree(x,y,h,xm,seed,far=False):
    r=random.Random(seed);o='';n=6;w=h*.5;top=y-h
    dark,lite=('#1C5A4C','#2F7F69') if far else ('#07271F','#1D5F4A')
    for i in range(n):
        a=top+h*(i*.145);b=a+h*(.2+i*.026);ww=w*(.24+.76*(i+1)/n)/2
        pts=[(x,a)];k=5
        for j in range(k+1):
            t=j/k;px=x+ww-2*ww*t;pts.append((px,b-abs(t-.5)*h*.05+(h*.028 if j%2 else 0)))
        d='M%.1f %.1f'%pts[0]+'Q%.1f %.1f %.1f %.1f'%(x+ww*.35,(a+b)/2,*pts[1])+''.join('L%.1f %.1f'%p for p in pts[2:])+'Q%.1f %.1f %.1f %.1fZ'%(x-ww*.35,(a+b)/2,x,a)
        o=f'<path d="{d}" fill="{dark}"/><path d="M{x} {a:.1f}Q{x+(ww*.35 if x<256 else -ww*.35):.1f} {(a+b)/2:.1f} {x+(ww if x<256 else -ww):.1f} {b-h*.025:.1f}L{x} {b-h*.02:.1f}Z" fill="{lite}" opacity=".7"/>'+(f'<path d="M{x} {a:.1f}Q{x+ww*.35:.1f} {(a+b)/2:.1f} {x+ww*.92:.1f} {b-h*.03:.1f}Q{x+ww*.55:.1f} {b-h*.075:.1f} {x+ww*.3:.1f} {b-h*.045:.1f}Q{x} {b-h*.105:.1f} {x-ww*.3:.1f} {b-h*.045:.1f}Q{x-ww*.55:.1f} {b-h*.075:.1f} {x-ww*.92:.1f} {b-h*.03:.1f}Q{x-ww*.35:.1f} {(a+b)/2:.1f} {x} {a:.1f}Z" fill="#EFF8FC" opacity="{.5 if far else .9}"/>' if xm else '')+o
    return o
C={'r':('#FF5A4E','#FFC2B8'),'y':('#FFC233','#FFF2C2'),'b':('#4FB0FF','#D3ECFF'),'g':('#4FD07E','#D2FBDD')}
def bulb(x,y,k,a=0,s=1):
    c,l=C[k];return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a}) scale({s})"><circle cy="13" r="34" fill="url(#g{k})"/><rect x="-5" y="-3" width="10" height="9" rx="2" fill="#15382E"/><path d="M0 4c14 6 14 23 0 32c-14-9-14-26 0-32z" fill="{c}"/><path d="M0 9c8 4 8 15 0 21c-8-6-8-17 0-21z" fill="{l}" opacity=".7"/><ellipse cx="-4.5" cy="14" rx="2.4" ry="5" fill="#fff" opacity=".95"/></g>'
def logo(xm):
    sky=['#071F2B','#0F4448','#2C7F74','#A9CDB0','#FFE3A6'] if xm else ['#0B3B34','#17614F','#469175','#C9D9A4','#FFE09A']
    o=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512"><defs>']
    o.append('<linearGradient id="s" x2="0" y2="1">'+''.join(f'<stop offset="{p}" stop-color="{c}"/>' for p,c in zip((0,.42,.72,.93,1),sky))+'</linearGradient>')
    o.append('''<radialGradient id="h"><stop stop-color="#FFF6D8"/><stop offset=".22" stop-color="#FFEBB4" stop-opacity=".78"/><stop offset=".55" stop-color="#FFDF9A" stop-opacity=".26"/><stop offset="1" stop-color="#FFDF9A" stop-opacity="0"/></radialGradient>
<linearGradient id="f" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FFF8E6"/><stop offset="1" stop-color="#F6E3B4"/></linearGradient>
<linearGradient id="e" x2="0" y2="1"><stop stop-color="#D9C08C"/><stop offset="1" stop-color="#B48D4C"/></linearGradient>
<linearGradient id="m1" x2="0" y2="1"><stop stop-color="#3F8A75"/><stop offset="1" stop-color="#8DBB9B"/></linearGradient><linearGradient id="m2" x2="0" y2="1"><stop stop-color="#1B5B4B"/><stop offset="1" stop-color="#3F8468"/></linearGradient>
<linearGradient id="w" x2="0" y2="1"><stop stop-color="#0A463C" stop-opacity=".42"/><stop offset=".45" stop-color="#073A32" stop-opacity=".6"/><stop offset="1" stop-color="#03201D" stop-opacity=".94"/></linearGradient>
<linearGradient id="v" x2="0" y2="1"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".28"/></linearGradient>
<filter id="rip" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".006 .075" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="A"/><feGaussianBlur stdDeviation="1.3 .5"/></filter>
<filter id="b6"><feGaussianBlur stdDeviation="6"/></filter><filter id="b2"><feGaussianBlur stdDeviation="1.6"/></filter><clipPath id="wc"><path d="M0 344h512v200H0z"/></clipPath>''')
    for k,(c,_) in C.items():o.append(f'<radialGradient id="g{k}"><stop stop-color="{c}" stop-opacity=".85"/><stop offset=".45" stop-color="{c}" stop-opacity=".28"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>')
    o.append('</defs><g id="all">')
    o.append(f'<path fill="url(#s)" d="M0 0h512v{HZ}H0z"/>')
    r=random.Random(11)
    for _ in range(26 if xm else 12):
        o.append(f'<circle cx="{r.uniform(10,502):.0f}" cy="{r.uniform(8,150):.0f}" r="{r.uniform(.8,1.9):.1f}" fill="#fff" opacity="{r.uniform(.3,.85):.2f}"/>')
    o.append(f'<circle cx="256" cy="232" r="250" fill="url(#h)" opacity=".95"/>')
    for i in range(12):  # soft rays
        a=math.radians(i*30+15);b=.075;R=420
        o.append(f'<path d="M256 190L{256+R*math.cos(a-b):.0f} {190+R*math.sin(a-b):.0f}L{256+R*math.cos(a+b):.0f} {190+R*math.sin(a+b):.0f}Z" fill="#FFF3CC" opacity=".075" filter="url(#b6)"/>')
    o.append(f'<path fill="url(#m1)" opacity=".9" d="M0 {HZ}V262Q50 236 92 262T170 300Q214 318 256 326Q312 314 352 288T430 250Q474 236 512 262V{HZ}z"/>')
    o.append(f'<path fill="#fff" opacity=".2" filter="url(#b6)" d="M-20 322q120-22 276-4t276-6v28H-20z"/>')
    o.append(f'<path fill="url(#m2)" d="M0 {HZ}V298Q58 282 108 312T204 {HZ}zM512 {HZ}V292Q458 278 410 308T306 {HZ}z"/>')
    if xm:o.append(f'<path fill="#EAF5F8" opacity=".92" d="M0 298Q58 282 108 312T204 {HZ}Q120 334 92 322T0 316zM512 292Q458 278 410 308T306 {HZ}Q392 336 424 318T512 312z"/>')
    for x,y,h,far,sd in [(152,338,62,1,3),(368,338,56,1,4),(112,343,104,0,5),(404,343,92,0,6),(58,346,150,0,1),(458,346,138,0,2)]:o.append(tree(x,y,h,xm,sd,far))
    # the cross: a front face, a lit edge and a side in shade
    X='M236 70h40a5 5 0 0 1 5 5v85h73a5 5 0 0 1 5 5v36a5 5 0 0 1-5 5h-73v%dh-50V206h-73a5 5 0 0 1-5-5v-36a5 5 0 0 1 5-5h73V75a5 5 0 0 1 5-5z'%(HZ-206)
    o.append(f'<path d="{X}" fill="#FFE9A8" opacity=".8" filter="url(#b6)"/>')
    for d in range(10,0,-1):o.append(f'<path d="{X}" fill="url(#e)" transform="translate({d} {d*.45:.1f})"/>')
    o.append(f'<path d="{X}" fill="url(#f)"/><path d="M236 73.500V160M233.500 206v{HZ-206}M155.500 199v-33a4 4 0 0 1 4-4h74" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>')
    if xm:
        o.append('<path fill="#C9DCE8" d="M226 80q-3-15 10-17 5-12 20-8 14-6 22 5 16 2 12 19-3 10-12 7-7 9-16 2-9 8-17 0-7 7-13 1-5 1-6-9z"/><path fill="#fff" d="M226 77q-3-15 10-17 5-12 20-8 14-6 22 5 16 2 12 17-3 8-12 5-7 8-16 1-9 8-17 0-7 6-13 1-5 0-6-4z"/>')
        for q,c in((3.5,'#C9DCE8'),(0,'#fff')):o.append(f'<g transform="translate(0 {q+52}) scale(1 .7)" fill="{c}"><path d="M149 170q-6-17 10-20 7-11 21-7 11-8 23-1 13-5 21 4 8-1 9 6v13q-8 9-17 1-9 9-19 1-10 8-19 0-10 11-19 3-8 6-10 0z"/><path d="M282 152q5-9 16-8 9-9 21-3 13-6 22 4 14-2 17 10 14 4 9 17-9 8-18 1-9 9-19 0-9 8-18 1-10 8-18 1-7 4-12-3z"/></g>')
        def wire(p):return 'M%d %dQ%d %d %d %d'%p
        W=[(152,200,256,322,362,200)]
        for w in W:o.append(f'<path d="{wire(w)}" fill="none" stroke="#143B30" stroke-width="5" stroke-linecap="round"/>')
        at=lambda w,t:((1-t)**2*w[0]+2*t*(1-t)*w[2]+t*t*w[4],(1-t)**2*w[1]+2*t*(1-t)*w[3]+t*t*w[5])
        for w,t,k,a in[(W[0],.05,'r',10),(W[0],.23,'y',7),(W[0],.41,'b',3),(W[0],.59,'g',-3),(W[0],.77,'r',-7),(W[0],.95,'y',-10)]:
            x,y=at(w,t);o.append(bulb(x,y,k,a,1.3))
    o.append('</g>')
    # still water: the real picture upside down, gently broken
    o.append(f'<g clip-path="url(#wc)"><rect y="{HZ}" width="512" height="170" fill="#0F4A40"/><use xlink:href="#all" href="#all" transform="translate(-20.500 {2*HZ}) scale(1.08 -1)" filter="url(#rip)"/><path fill="url(#w)" d="M0 {HZ}h512v{512-HZ}H0z"/><path d="M231 {HZ}h50v120h-50z" fill="#FFF3CF" opacity=".5" filter="url(#rip)"/>')
    r=random.Random(3)
    for i in range(20):
        u=r.random()**1.3;y=HZ+5+u*140;w=r.uniform(18,60)*(1+u);x=256+r.gauss(0,34+u*52);o.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{w/2:.0f}" ry="{1+u*1.7:.1f}" fill="#FFF3CF" opacity="{(.62-u*.42):.2f}"/>')
    o.append('</g>')
    o.append(f'<path d="M0 {HZ}h512" stroke="#FFF6DC" stroke-width="2" opacity=".55" filter="url(#b2)"/>')
    if xm:
        r=random.Random(8)
        for _ in range(40):
            x,y,R=r.uniform(8,504),r.uniform(16,470),r.choice([2,3,4,6.5])
            if 140<x<378 and 50<y<350:continue
            o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R}" fill="#fff" opacity="{r.uniform(.55,.95):.2f}"'+(' filter="url(#b2)"' if R>5 else '')+'/>')
    o.append('<path fill="url(#v)" d="M0 360h512v152H0z"/></svg>')
    return ''.join(o)
import os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/icons/' # writes the two SVGs; screenshot them at 180, 192 and 512 for the PNGs
open(D+'icon.svg','w').write(logo(0));open(D+'christmas.svg','w').write(logo(1))
