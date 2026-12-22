"""python finish.py RENDERS APP: packs the renders into app/img/xmas.webp (one strip) and the two snow caps. Needs pillow."""
import sys
from PIL import Image
src,app=sys.argv[1:3];C=120;im=lambda n:Image.open(f'{src}/{n}.png').convert('RGBA')
s=Image.new('RGBA',(C*10,C));x=0
for k in('bulb','glow'):
    for c in('gold','red','green','blue'):s.paste(im(k+c).resize((C//2,C),Image.LANCZOS),(x,0));x+=C//2
for n in('star','bauble','bell','cane','hat','holly'):
    i=im(n);h=C*i.height//i.width;s.paste(i.resize((C,h),Image.LANCZOS),(x,(C-h)//2));x+=C
s.save(app+'/img/xmas.webp',quality=88,method=6)
for n in('cap0','cap1'):im(n).resize((1200,146),Image.LANCZOS).save(f'{app}/img/{n}.webp',quality=82,method=6)
