# python export.py tag chest : packs the finished drawings for the openings
import sys,os
from PIL import Image
S='/tmp/claude-0/s/939525370805/scratchpad/b3/';tag,ch=sys.argv[1:3];o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out',ch);os.makedirs(o,exist_ok=True)
N={'0-hero':'open0','8-hero':'open8','20-hero':'open20','36-hero':'open36','52-hero':'open52','62-hero':'open62','0-hero_lid':'lid','0-hero_box':'box','0-low':'low0','62-low':'low62'}
for a,b in N.items():
    for x,y in(('','' ),('-glow','-glow'),('-neg','-ink')):
        im=Image.open(f'{S}{tag}-{a}-ink{x}.png');im=im.resize((im.width//2,im.height//2),1) if x=='-glow' else im;im.save(f'{o}/{b}{y}.webp',quality=88,method=5)
print(sum(os.path.getsize(o+'/'+f) for f in os.listdir(o))//1024,'KB')
