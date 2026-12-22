"""app/data/daily.json: verse of the day, the same for everyone and for the widget. [[ref, text, "Reference"],...]"""
import json,re,os,random
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/'
refs=list(dict.fromkeys(re.findall(r'\b[1-3A-Z]{3}\.\d+\.\d+\b',open(R+'themes.js').read().split('THEMES=',1)[1])))
B={b[0]:b[1] for b in json.load(open(R+'data/books.json'))};out=[]
for r in refs:
    b,c,v=r.split('.');t=json.load(open(f'{R}data/bible/bsb/{b}.json'))[int(c)-1][int(v)-1]
    # must stand alone on a widget: not too long, and a finished thought
    if 25<len(t)<=210 and t[-1] in '.!?”’"' and t[0].isupper() and t.count('“')==t.count('”'): out.append([r,t,f"{'Psalm' if b=='PSA' else B[b]} {c}:{v}"])
random.Random(7).shuffle(out)
json.dump(out,open(R+'data/daily.json','w'),ensure_ascii=False,separators=(',',':'));print(len(out),'daily verses')
