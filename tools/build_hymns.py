"""Slow, soft piano arrangements of public domain hymns.
Scores: Open Hymnal Project (each file says "copyright: public domain"), via github.com/mzealey/openhymnal, turned into MIDI with abc2midi (iconv to UTF-8 first).
Piano and strings: Fluid (R3) GM soundfont, MIT licence. Usage: python3 tools/build_hymns.py MIDI_DIR hymns|christmas"""
import mido,random,subprocess,sys,os
M,which=sys.argv[1:3];OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/audio/';SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
SET={'hymns':['Be_Thou_My_Vision','It_Is_Well','Come_Thou_Fount','Abide_With_Me','Amazing_Grace'],'christmas':['Silent_Night','Emmanuel','Little_Town','First_No']}[which]
rnd=random.Random(4);ev=[];now=2.0
def add(t,k,ch,n,v=0):ev.append((t,0 if k=='note_off' else 1,k,ch,n,v))
for name in SET:
    m=mido.MidiFile(f'{M}/{name}.mid');parts=[]
    for tr in m.tracks:
        t=0;on={};ns=[]
        for x in tr:
            t+=x.time
            if x.type=='note_on' and x.velocity:on[x.note]=t
            elif x.type in('note_off','note_on') and x.note in on:s=on.pop(x.note);ns.append((s/m.ticks_per_beat,(t-s)/m.ticks_per_beat,x.note))
        if ns:parts.append(ns)
    end=max(s+d for p in parts for s,d,_ in p);beat=60/58        # about 58 beats a minute
    for rep in(0,1):
        low={}
        for i,p in enumerate(parts):
            for s,d,n in p:
                if rep==0 and 0<i<len(parts)-1:continue            # first time through: only tune and bass
                j=rnd.uniform(-.012,.018)+(.012*i);v=(58 if i==0 else 40 if i==len(parts)-1 else 34)+rnd.randint(-4,4)
                a=now+s*beat+max(0,j);add(a,'note_on',0,n,v);add(now+(s+d*1.02)*beat,'note_off',0,n)
                if i==len(parts)-1 and d>=1 or (rep and i==1 and d>=2):add(now+s*beat,'note_on',1,n+(12 if n<48 else 0),30);add(now+(s+d)*beat+.5,'note_off',1,n+(12 if n<48 else 0))
        t=now
        while t<now+end*beat:ev.append((t,0,'pedal',0,0,0));ev.append((t+.09,1,'pedal',0,0,90));t+=beat*2   # soft pedalling
        now+=end*beat+(1.2 if rep==0 else 4.5)
ev.sort(key=lambda e:(e[0],e[1]));mid=mido.MidiFile(ticks_per_beat=500);tr=mido.MidiTrack();mid.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000))
for c,p,vol in((0,0,100),(1,49,52)):
    tr.append(mido.Message('program_change',channel=c,program=p));tr.append(mido.Message('control_change',channel=c,control=7,value=vol));tr.append(mido.Message('control_change',channel=c,control=91,value=90))
last=0
for t,_,k,ch,n,v in ev:
    dt=round(t*1000)-last;last+=dt
    tr.append(mido.Message('control_change',channel=0,control=64,value=v,time=dt) if k=='pedal' else mido.Message(k,channel=ch,note=n,velocity=v,time=dt))
tr.append(mido.MetaMessage('end_of_track',time=2500));w=f'/tmp/{which}.wav';mid.save(f'/tmp/{which}.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','.7','-R','1','-C','0','-o','synth.reverb.room-size=.8','-o','synth.reverb.damp=.4','-o','synth.reverb.level=.7','-r','44100','-F',w,SF,f'/tmp/{which}.mid'],check=True,stdout=subprocess.DEVNULL)
o=OUT+which+'.m4a';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','lowpass=f=5200,loudnorm=I=-27:TP=-6:LRA=9,aresample=32000','-c:a','aac','-b:a','64k','-map_metadata','-1','-movflags','+faststart',o],check=True);print(which,round(now),'s',os.path.getsize(o)//1000,'kB')
