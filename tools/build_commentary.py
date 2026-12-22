#!/usr/bin/env python3
"""Build public-domain commentary JSON + key comments (stdlib only). See tools/CONTRACT.md, Agent A.

usage: python3 -I build_commentary.py [SOURCE_DIR] [OUTPUT_DIR]
Writes OUTPUT/comm/{BOOK}/{ch}.json and OUTPUT/key/{BOOK}.json.  Text is verbatim: only markup, editorial apparatus
(Latin parallel version, indexes, appendices of the printed Calvin) and whitespace are touched.
"""
import collections, glob, html, json, math, os, re, shutil, struct, sys, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/352347717357/scratchpad/src'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'build')
CODES = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS '
         'JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT '
         'PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split()
KJV = {}
NAMES = {}
for code, b in zip(CODES, json.load(open(SRC + '/KJV.json', encoding='utf-8'))['books']):
    NAMES[code] = b['name']
    for c in b['chapters']:
        KJV[code, c['chapter']] = {v['verse']: v['text'] for v in c['verses']}
AUTHORS = ['henry', 'spurgeon', 'calvin', 'meyer', 'wesley', 'jfb']
# notes[author][(book, ch)] = list of [start, end, text]
notes = {a: collections.defaultdict(list) for a in AUTHORS}


def last(book, ch):
    return len(KJV[book, ch])


# ---------------------------------------------------------------- text helpers
def tidy(t):
    """Decode entities, collapse whitespace inside paragraphs, normalise spacing around punctuation."""
    for _ in range(3):
        n = html.unescape(t)
        if n == t:
            break
        t = n
    t = re.sub(r'(?<!\{)\{(?=\w)', '(', t).replace('}', ')').replace(' \\ ', ' ').replace('\\r', ' ').replace('\u00ad', '').replace('\xa0', ' ').replace('\ufeff', '')
    t = re.sub(r'\s*(?<!-)--(?!-)\s*', '—', t)
    t = re.sub(r'_{2,}', '', t)
    paras = [re.sub(r'\s+', ' ', p).strip() for p in re.split(r'\n\s*\n', t)]
    paras = [re.sub(r' +([,;:.?!](?:\s|$))', r'\1', p) for p in paras if p]
    return '\n\n'.join(paras)


ABBR = {'mr', 'mrs', 'dr', 'st', 'rev', 'ver', 'vers', 'v', 'vs', 'ch', 'chap', 'cap', 'cf', 'etc', 'i.e', 'e.g', 'viz',
        'comp', 'lit', 'gen', 'exod', 'ex', 'lev', 'num', 'deut', 'josh', 'judg', 'sam', 'chron', 'neh', 'ps', 'psa', 'prov',
        'eccl', 'isa', 'jer', 'ezek', 'dan', 'hos', 'zech', 'mal', 'matt', 'rom', 'cor', 'gal', 'eph', 'phil', 'col',
        'thess', 'tim', 'heb', 'pet', 'jude', 'a.d', 'b.c', 'no', 'vol', 'p', 'pp', 'bp', 'r.v', 'a.v', 'fig', 'c', 'q.d', 'arab',
        'jun', 'sen', 'esq', 'messrs', 'prof', 'gr', 'hebr', 'sept', 'vulg', 'syr', 'mt', 'mk', 'lu', 'ge', 'de', 'is', 'jos'}
END = re.compile(r'([.!?]+)(["”’\')\]]*)(\s+)(?=["“‘\'(\[]*[A-Z0-9])')


def sentences(p):
    out, s = [], 0
    for m in END.finditer(p):
        w = p[s:m.start()].rsplit(None, 1)[-1:] or ['']
        w = w[0].strip('("“‘[\'').lower()
        if m[1] == '.' and (w in ABBR or re.fullmatch(r'[a-z]|\d+', w)):
            continue
        out.append(p[s:m.end(2)])
        s = m.end()
    if p[s:].strip():
        out.append(p[s:])
    return out


def reflow(t, limit=1100, target=650):
    """Break wall-of-text paragraphs at sentence ends (whitespace change only)."""
    out = []
    for p in t.split('\n\n'):
        if len(p) <= limit:
            out.append(p)
            continue
        cur, left = '', len(p)
        ss = sentences(p)
        for i, s in enumerate(ss):
            cur = cur + ' ' + s if cur else s
            left -= len(s) + 1
            quoted = cur.count('“') > cur.count('”') or cur.count('"') % 2
            glued = i + 1 < len(ss) and re.match(r'\(|Amen|— ?Amen', ss[i + 1])
            if left > 250 and not glued and (len(cur) >= target and not quoted or len(cur) > limit):
                out.append(cur)
                cur = ''
        if cur:
            out.append(cur)
    return '\n\n'.join(out)


def add(author, book, ch, a, b, text):
    text = tidy(text)
    if len(re.sub(r'\W', '', text)) < 3:
        return
    n = last(book, ch)
    if not 0 <= a <= n:
        warn(author, book, ch, a, 'out of range', text[:60])
        return
    L = notes[author][book, ch]
    b = max(a, min(b, n))
    if L and L[-1][2] == reflow(text):       # same note linked to consecutive verses
        L[-1][1] = max(L[-1][1], b)
        return
    L.append([a, b, reflow(text)])


warnings = []


def warn(*a):
    warnings.append(a)


def md(t):
    t = re.sub(r'!?\[([^\]]*)\]\([^)]*\)', r'\1', t)
    t = re.sub(r'\*+', '', t)
    t = re.sub(r'(?<!\w)_+|_+(?!\w)', '', t)
    return re.sub(r'\\([^\w\s])', r'\1', t)


def body(path):
    return open(path, encoding='utf-8').read().split('---', 2)[2]


# ---------------------------------------------------------------- Matthew Henry (concise)
def henry():
    widen = []
    base = SRC + '/mhenry-concise/'
    slug = {}
    roman = {'I': '1', 'II': '2', 'III': '3'}
    for code, name in NAMES.items():
        w = name.replace(' of John', '').split()
        w[0] = roman.get(w[0], w[0])
        slug[code] = '-'.join(w).lower()
    for code in CODES:
        d = base + slug[code]
        for (book, ch) in [k for k in KJV if k[0] == code]:
            f = f'{d}/chapter-{ch}.md'
            if not os.path.exists(f):
                f = f'{d}/psalm-{ch}.md'
            if not os.path.exists(f):
                warn('henry', 'missing file', book, ch)
                continue
            intro, outline = [], ''
            if ch == 1:
                intro.append(md(body(d + '/_index.md')).strip())
            text = body(f)
            if not re.search(r'^## ', text, re.M):       # Amos 1: summary line, then one undivided note
                ps = [x.strip() for x in re.split(r'\n\s*\n', re.sub(r'^#.*', '', text.strip())) if x.strip()]
                add('henry', book, ch, 0, 0, '\n\n'.join(intro + [ps[0]]))
                add('henry', book, ch, 1, last(book, ch), md('\n\n'.join(ps[1:])).lstrip('—'))
                continue
            for part in re.split(r'^##\s+', text, flags=re.M):
                head, _, txt = part.partition('\n')
                if 'Outline' in head:
                    outline = txt
                    intro += [re.sub(r'^\s*[-*]\s+', '', x) for x in md(txt).strip().split('\n') if x.strip()]
                    continue
                m = re.match(r'(?:Verses?|Chapter)\s+(\d+)(?:\D+(\d+))?\s*$', head)
                if m:
                    if intro:
                        add('henry', book, ch, 0, 0, '\n\n'.join(intro))
                        intro = []
                    add('henry', book, ch, int(m[1]), int(m[2] or m[1]), md(txt))
                    for o in re.finditer(r'\((\d+)\s*[-–]\s*(\d+)\)', outline):
                        if o[1] == m[1] and int(o[2]) > int(m[2] or m[1]):   # heading range printed too short; outline has it right
                            widen.append((book, ch, int(m[1]), int(o[2])))
                elif txt.strip() and not head.startswith('#') and head.strip():
                    warn('henry', book, ch, 'odd heading', head)
    for book, ch, a, b in widen:
        L = notes['henry'][book, ch]
        nxt = min([n[0] for n in L if n[0] > a] + [last(book, ch) + 1])
        for n in L:
            if n[0] == a and min(b, nxt - 1) > n[1]:
                warn('henry', 'range widened from outline', book, ch, n[:2], min(b, nxt - 1))
                n[1] = min(b, nxt - 1)


# ---------------------------------------------------------------- Spurgeon, Treasury of David
def spurgeon():
    def parse(path, ch):
        cur, buf, seen, quote = 0, [], False, False

        def flush():
            if cur is not None and buf:
                a, b = cur if cur else (0, 0)
                add('spurgeon', 'PSA', ch, a, b, md('\n'.join(buf)))
            buf.clear()
        for line in body(path).split('\n'):
            h = re.match(r'#+\s*(.*?)\s*$', line)
            if h:
                m = re.match(r'(?:Exposition\s+)?Verses?\s+(\d+)(?:\D+(\d+))?$', h[1])
                if re.match(r'(Exposition$|Psalm \d+$)', h[1]) or line.startswith('# '):
                    continue
                flush()
                if re.match(r'Exposition', h[1]):
                    seen = True
                if m and cur is not None:
                    cur, quote = (int(m[1]), int(m[2] or m[1])), True
                elif m and seen and h[1].startswith('Exposition'):
                    cur, quote = (int(m[1]), int(m[2] or m[1])), True
                else:
                    cur = None       # Quaint Sayings / Hints / Works Upon: skipped until the next Exposition heading
                continue
            if line.startswith('>'):
                if quote or not buf:
                    continue
                line = line.lstrip('> ')
            elif line.strip():
                quote = False
            buf.append(line)
        flush()
    for f in glob.glob(SRC + '/chspurgeon-tod/volume-*/psalm-*.md'):
        parse(f, int(re.search(r'psalm-(\d+)\.md', f)[1]))
    d = glob.glob(SRC + '/chspurgeon-tod/volume-*/psalm-119')[0]
    parse(d + '/_index.md', 119)
    for f in sorted(glob.glob(d + '/verses-*.md'), key=lambda x: int(re.search(r'verses-(\d+)', x)[1])):
        parse(f, 119)


# ---------------------------------------------------------------- Calvin / Meyer
LAT = set('et in qui quae quod non est ad ut cum sunt ejus eius ex vel de per sed ab enim nos vos vobis nobis quia ego autem super '
          'jehova jehovae dominus domini deus dei deo sicut ipse erat erit si te tu tuum tuam meum me mihi tibi eum eos illis suum '
          'suam sua suis hoc haec ecce sic nec neque atque ergo dixit filii filius rex terra terram omnes omnia ac quoniam usque '
          'sermo verbum propter contra sub quum quando nunc hic ille illi esse fuit super iis apud christi christo jesu iesu'.split())
ENG = set('the and of to that he is was for with his this it not as which they be by from have are their shall i we you thy thou '
          'your our them him but all my ye unto will who hath were had when has me on what so'.split())


def is_latin(s):
    w = re.findall(r'[a-zæœ]+', s.lower())
    lat, eng = sum(x in LAT for x in w), sum(x in ENG for x in w)
    if w and w[0] in ('et', 'sic', 'tunc', 'quia', 'propterea', 'ideo', 'ecce', 'nam', 'tunc') and eng <= lat:
        return True
    return lat > eng and (lat >= 2 or eng == 0) or (bool(w) and eng == 0 and
                                                   sum(bool(re.search(r'(us|um|is|ae|it|nt|am|em|os|as|que)$', x)) for x in w) >= max(2, .45 * len(w)))


BOOKRX = (r'(?:(?:[1-3] )?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Psalms?|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|'
          r'Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|'
          r'Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude))')
CUT = re.compile(r'\bEND OF (?:THE |VOL|FIRST|COMM)|\bEnd of (?:the )?(?:Comm|Epistle|First Ep|Second Ep)|\bA (?:New |NEW )?(?:Translation|TRANSLATION) (?:of|OF) (?:Calvin|CALVIN)|\bDissertation (?:\d|[A-Z]+\b)|\bDISSERTATIONS|\bAPPENDIX\b|\bDISSERTATIONS?\b|\bIndex of (?:Script|Greek|Hebrew|Latin)|'
                 r'\bFOOTNOTES\b|\bTHE ARGUMENT\b|\bThe addenda to|(?:\b\d{1,3}:\d{1,3}(?:-\d+)?[ ,]+){5,}')
HEADTAIL = re.compile(r'(?:\s|^)(?:' + BOOKRX + r' \d+:\d+(?:[-, ]+\d+)*|' + BOOKRX + r' \d+(?:-\d+)?|CHAPTER \d+|'
                      r'(?:LECTURE|Lecture) [A-Z][A-Za-z-]*(?: (?:and|[A-Z][A-Za-z-]*)){0,5}|PSALM \d+\.?)\s*$')


def strip_bilingual(t):
    """Remove the printed English/Latin parallel version ("3. And they ... 3. Et jaculati sunt ...")."""
    segs = re.split(r'(?:(?<=\s)|^)(?=\d{1,3}[.:]{0,2} [\["“(]*[A-Z(])', t)
    if len(segs) < 2 and not is_latin(t):
        return t, False
    out, hit, clean_after = [], False, False
    for s in segs:
        m = re.match(r'(\d{1,3})[.:]{0,2} ', s)
        if m:
            sents = sentences(s[m.end():])
            k = 0
            while k < len(sents) and is_latin(sents[k]):
                k += 1
            # absorb short "(vel, ...)" fragments between Latin sentences
            j = k
            while k and j < len(sents) and j < k + 2:
                j += 1
                if j < len(sents) and is_latin(sents[j]) and not any(len(set(re.findall(r'[a-z]+', x.lower())) & ENG) > 2 for x in sents[k:j]):
                    k = j + 1
                    while k < len(sents) and is_latin(sents[k]):
                        k += 1
                    j = k
            if k:
                lat = ' '.join(sents[:k])
                hit = True
                if out:
                    pm = re.match(r'(\d{1,3})[.:]{0,2} ', out[-1])
                    if pm and pm[1] == m[1] and len(out[-1]) < 2.4 * len(lat) + 80:
                        out.pop()
                s = ' '.join(sents[k:])
                if s:
                    out.append(s + ' ')
                continue
        out.append(s)
    t = ''.join(out).strip()
    return t, hit


ORD = (r'(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|[a-z]+teen(?:th)?|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ](?:one|two|three|four|five|six|seven|eight|nine)|[a-z]+tieth|'
       r'(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ]?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)|hundredth)')
LECTURE = re.compile(r'\s*\b(?:Lecture|LECTURE) (?i:(?:(?:one |two )?hundred (?:and )?)?(?:one )?' + ORD.replace('[- ]?(?:first', '[- ]*(?:first') + r')\b[.,]?\s*(?=[A-Z“‘(]|$)')
BETA = re.compile(r'\S*(?:&[lg]t;|&amp;[lg]t;|[{}|~<>])\S*')


def calvin_clean(t, book, ch, v):
    t = re.sub(r'\|(\w+)\|', r'\1', t)
    t = re.sub(r'\|(?=\()', '', t)
    m = CUT.search(t)
    if m and m.start() > 40:
        t = t[:m.start()]
    m = re.search(r'(?:\bCHAPTER %d\b|(?<=[.!?”—)] )Chapter %d\b[. ]*(?=[A-Z0-9]|$)|\bCHAPTER\.?$)' % (ch + 1, ch + 1), t)
    if m and m.start() > 40:                       # heading and Bible text of the following chapter
        t = t[:m.start()].strip()
    t, hit = strip_bilingual(t)
    t = LECTURE.sub('\n\n', t).strip()
    t = re.sub(r'\s+(?=(?:PRAYER|Prayer)\.? (?:Grant|O |Almighty|Since))', '\n\n', t)
    t = html.unescape(html.unescape(t))
    t = BETA.sub('', t)
    prev = None
    while prev != t:
        prev = t
        t = re.sub(r'(?:(?<=[.?!”)]) |(?<=\n))(?:It |Now |He |Let us )?(?:now |then |afterwards |therefore |next )*(?:follows|adds|proceed)(?: now| afterwards| then)?[ ,:;.—-]*$', '', t)
        t = (t[:-160] + HEADTAIL.sub('', t[-160:])).strip()
    # section range printed at the head of the block, e.g. "Psalm 23:1-4"
    end = None
    head = re.search(r'(?:' + BOOKRX + r'|Philemon) (?:%d:)?%d-(\d+)(?=[ .])' % (ch, v), t)
    lead = re.match(r'(?:COMMENTAR[A-Z ]+? )?(?:CHAPTER|Chapter|chapter) \d+\s+', t)
    if head and (head.start() < 160 or book == 'PSA'):
        end = int(head[1])
        if head.start() < 160:
            t = t[head.end():].strip()
        else:
            t = t[:head.start()].strip() + '\n\n' + t[head.start():]
    elif lead and lead.end() > 5:
        t = t[lead.end():]
    t = re.sub(r'^' + BOOKRX + r' \d+:\d+(?:, ?\d+)*\.? +(?=[A-Z0-9“"])', '', t)
    t = re.sub(r'^(?:PSALM \d+\.? )', '', t)
    t = re.sub(r'^(?:\d{1,3}|l)\.{0,2} +(?=[“"A-Z\[(‘])', '', t)
    t = re.sub(r'\s?\(\d{2,3}\)', '', t) if book not in ('NUM', 'EZR') else t
    return t.strip(' —'), end


def pillar():
    for a, d in (('calvin', 'calvin'), ('meyer', 'fbmeyer')):
        for book, ch in KJV:
            f = f'{SRC}/pillar-commentary-data/c/{d}/{book}/{ch}.json'
            if not os.path.exists(f):
                continue
            rows = {}
            for b in json.load(open(f, encoding='utf-8'))['chapter']['content']:
                v, t, end = b['number'], b['content'][0]['text'], None
                if a == 'calvin':
                    m = re.match(r'(\d+)\. ', t)
                    if m and int(m[1]) != v:      # source filed the note under a truncated / wrong number
                        warn('calvin', 'refiled', book, ch, v, '->', int(m[1]))
                        v = int(m[1])
                    t, end = calvin_clean(t, book, ch, v)
                else:
                    m = re.match(r'(.*?) -- (.*?)\n', t)
                    if m:
                        r = re.search(r'%s %d:%d-(\d+)(?![\d:])' % (r'(?:\d )?\w+', ch, v), m[2])
                        end = int(r[1]) if r else None
                if len(t) < 25:
                    continue
                if v in rows:
                    rows[v][0] += '\n\n' + t
                else:
                    rows[v] = [t, end]
            vs = sorted(rows)
            for i, v in enumerate(vs):
                stop = vs[i + 1] - 1 if i + 1 < len(vs) else last(book, ch)
                t, end = rows[v]
                add(a, book, ch, v, min(stop, end) if end and end >= v else stop, t)


# ---------------------------------------------------------------- SWORD zCom
def sword(mod, fmt):
    base = f'{SRC}/gift/Study Guides/Commentaries and Reference/modules/comments/zcom/{mod}/'
    for tst, codes in (('ot', CODES[:39]), ('nt', CODES[39:])):
        rd = lambda x: open(base + tst + x, 'rb').read()
        idx = list(struct.iter_unpack(fmt, rd('.bzv')))
        z = rd('.bzz')
        blocks = [zlib.decompress(z[o:o + c]) for o, c, u in struct.iter_unpack('<III', rd('.bzs'))]
        i = 2                                      # module heading, testament heading
        owner = {}
        for book in codes:
            i += 1                                 # book heading
            for ch in range(1, 1 + sum(k[0] == book for k in KJV)):
                chead = idx[i]
                i += 1                             # chapter heading
                if mod == 'jfb' and chead[2]:
                    raw = blocks[chead[0]][chead[1]:chead[1] + chead[2]].decode('utf-8')
                    jfb_head = osis(raw)
                else:
                    jfb_head = ''
                for v in range(1, last(book, ch) + 1):
                    e = idx[i]
                    i += 1
                    if not e[2]:
                        continue
                    if owner.setdefault(e, (book, ch)) != (book, ch):
                        warn(mod, 'text linked from another chapter dropped', book, ch, v)
                        continue
                    raw = blocks[e[0]][e[1]:e[1] + e[2]].decode('utf-8', 'strict' if mod == 'jfb' else 'replace')
                    yield book, ch, v, raw, jfb_head
                    jfb_head = ''
        assert i == len(idx), (mod, tst, i, len(idx))


def osis(x):
    x = re.sub(r'<title[^>]*>', '\n\n\x01', x)
    x = re.sub(r'</title>|<div [se]ID="[^"]*" type="x-p"/>|<lb/>|<l [^>]*>', '\n\n', x)
    x = re.sub(r'<[^>]+>', '', x)
    paras = [p.strip() for p in re.split(r'\n\s*\n', x)]
    return '\n\n'.join(p for p in paras if p and not re.fullmatch(r'\x01?\s*(?:(?:CHAPTER|PSALM) \d+\.?)?', p))


def jfb():
    pend, carry = {}, ''
    for book, ch, v, raw, head in sword('jfb', '<III'):
        intro = head
        if v == 1:
            k = raw.rfind('type="introduction"/>')
            c1 = re.search(r'<title[^>]*>CHAPTER 1</title>', raw)
            if c1:
                k = max(k, c1.start() - 20)
            if k > 0:                               # book introduction precedes the note proper
                k = c1.start() if c1 and c1.start() >= k else k + len('type="introduction"/>')
                intro = '\n\n'.join(x for x in (intro, osis(raw[:k])) if x)
                raw = raw[k:]
        if intro:
            add('jfb', book, ch, 0, 0, intro.replace('\x01', ''))
        t = osis(raw)
        ps, tail = t.split('\n\n'), []
        while len(ps) > 1 and ps[-1].startswith('\x01'):      # a section title printed before the next verse
            tail.insert(0, ps.pop())
        t = '\n\n'.join(([carry] if carry else []) + ps)
        carry = '\n\n'.join(tail) if v < last(book, ch) else ''
        t = t.replace('\x01', '')
        first = re.search(r'(?:^|\n\n)(\d+)(?:-(\d+)|, ?(\d+))?\. ', t)
        end = v
        if first and int(first[1]) == v and (first[2] or first[3]):
            end = int(first[2] or first[3])
        t = re.sub(r'(^|\n\n)\d+(?:-\d+|(?:, ?\d+)+)?\. (?=\S)', r'\1', t, count=1)
        pend[book, ch, v] = end
        add('jfb', book, ch, v, v, t)
    for (book, ch), L in notes['jfb'].items():       # "3-6." notes whose later verses carry no note of their own
        starts = [n[0] for n in L] + [last(book, ch) + 1]
        for i, n in enumerate(L):
            if n[0]:
                n[1] = max(n[1], min(pend.get((book, ch, n[0]), n[1]), starts[i + 1] - 1))


def wesley():
    # the module prints compounds as "peace - offering"; rejoin those spelled with a hyphen by the other authors
    HYPH = {w.lower() for a in ('henry', 'spurgeon', 'jfb') for L in notes[a].values() for n in L for w in re.findall(r'\b\w+-\w+\b', n[2])}
    HYPH |= {'to-day', 'to-morrow', 'to-night', 'to-gether'}
    for book, ch, v, raw, _ in sword('wesley', '<IIH'):
        k = raw.find('It may be proper to subjoin here a short view')
        if k > 0:                                    # ASCII-art chronology table closing Revelation
            raw = raw[:k]
        t = re.sub(r'<br\s*/?>', '\n\n', raw)
        t = re.sub(r'<[^>]+>', '', t).replace('\ufffd', ' ')
        t = re.sub(r'(\w+) - (\w+)', lambda m: f'{m[1]}-{m[2]}' if f'{m[1]}-{m[2]}'.lower() in HYPH and (m[2][0].islower() or m[1][0].isupper()) else m[0], t)
        add('wesley', book, ch, v, v, t)


# ---------------------------------------------------------------- key sentences
STOP = set('''a an the and or but nor for of to in on at by with from into unto upon out up down over under as is are was were be been being am do
does did doth have has had hath having shall will would should may might must can could not no so that this these those which who whom whose what
when where why how he she it they we i you ye thou thee thy thine his her its their our my your me him them us himself themselves itself ourselves all any
every each some such than then there here if because also very more most much many own one only yet still even both either neither let'''.split())


def stem(w):
    for s in ('ings', 'ing', 'eth', 'est', 'edst', 'ness', 'ies', 'ed', 'es', 's', 'ly', 'e', 'y'):
        if w.endswith(s) and len(w) - len(s) >= 3:
            return w[:-len(s)]
    return w


def bag(t):
    return {stem(w) for w in re.findall(r"[a-z]+", t.lower().replace("'s", '').replace('’s', '')) if w not in STOP and len(w) > 2}


DF = collections.Counter()
VB = {}
for _k, _d in KJV.items():
    for _v, _t in _d.items():
        VB[_k + (_v,)] = _b = bag(_t)
        DF.update(_b)
IDF = lambda w: math.log(31102 / (1 + DF[w]))

BADSTART = re.compile(r'''(?:He|She|It|They|Them|His|Her|Hers|Him|Their|Theirs|Its|This|That|These|Those|Such|Thus|But|And|For|Or|Nor|So|Yet|Then|
Therefore|Wherefore|Hence|Thence|Here|There|Hereby|Herein|Thereby|Therein|However|Moreover|Besides|Also|Again|Now|Because|Which|Who|Whom|Whose|Whence|
Whereby|Wherein|Whereas|Though|Although|Further|Furthermore|Likewise|Accordingly|Consequently|Secondly|Thirdly|Fourthly|Firstly|First|Second|Third|
Lastly|Finally|Next|Indeed|Namely|Another|Others|Other|Some|Both|Either|Neither|Same|Still|Else|Otherwise|Nevertheless|Notwithstanding|Nay|Yea|Yes|No,|
Too|As|Observe|Note|Notice|See|Compare|Literally|Rather|Perhaps|Probably|Possibly|Meanwhile|Afterwards?|Accordingly|To\ this|To\ these|To\ that|By\ this|
By\ these|By\ that|By\ it|By\ which|By\ his|In\ this|In\ these|In\ that|In\ such|In\ his|In\ all\ this|In\ it|In\ them|In\ which|In\ either|In\ both|
In\ short|In\ fine|Of\ this|Of\ these|Of\ his|From\ this|From\ these|From\ his|From\ hence|On\ this|On\ these|At\ this|At\ that|At\ his|With\ this|
With\ these|With\ his|Under\ this|Under\ these|After\ this|After\ these|Upon\ this|Upon\ these|All\ this|All\ these|All\ which|All\ his|All\ that\ is\ here|
Not\ that|Not\ so|Not\ only|Even\ so|Even\ this|Even\ these|Even\ he|Even\ his|I|I\ am|My|Mine|Me|If\ so|If\ this|If\ these|If\ they|If\ he|If\ it|If\ his|When\ this|
When\ these|When\ he|When\ they|When\ it|When\ his|Where\ this|Where\ he|Was|Were|Did|Does|Is\ this|Is\ it|Is\ he|Are\ they|Are\ these|Had\ he|Had\ they|Has|Out\ of\ this|
What\ follows|What\ he|What\ they|What\ is\ here|What\ is\ said|What\ then|What\ a\ contrast|How\ he|How\ they|How\ different|One|Just\ so|Similarly|Several|Many\ think|Until\ then|
Oh|O|Ah|Alas|Well|Selah|Amen|Verse|Let\ them|Let\ him|Let\ it|Let\ this|Let\ me|The\ former|The\ latter|The\ last|The\ next|The\ first|The\ second|The\ third|The\ other|
The\ same|The\ word|The\ words|The\ meaning|The\ sense|The\ expression|The\ phrase|The\ term|The\ clause|The\ sentence|The\ verb|The\ verse|The\ passage|The\ whole|The\ figure|
The\ Hebrew|The\ Greek|The\ original|The\ margin|The\ reason|The\ prophet|The\ Prophet|The\ apostle|The\ Apostle|The\ evangelist|The\ psalmist|The\ Psalmist|The\ next|The\ comparison|The\ metaphor|
The\ preceding|The\ following|The\ like|The\ poet|The\ writer|The\ king|The\ people|The\ more\ so|A\ like|A\ similar|A\ second|A\ third)(?![\w-])'''.replace('\n', ''), re.X)
BADIN = re.compile(r'''\d|[\[\](){}…*=/]|\.\.|—\s*$|\b(?:verses?|ver|chapter|chap|psalmist|clause|sentence|phrase|hebrew|greek|septuagint|vulgate|latin|syriac|chaldee|chaldea|margin|translat\w+|rendered|
render|renders|rendering|version|versions|expositors?|commentators?|interpreters?|jerome|augustine|luther|chrysostom|scott|gill|kimchi|erasmus|calmet|horsley|hengstenberg|delitzsch|alexander|bonar|perowne|lecture|reply|argument|prophet\ (?:now|speaks|says)|our\ prophet|
word|words|expression|metaphor|allusion|alludes|paragraph|parenthesis|signif\w+|denot\w+|implies|import|literally|figurative\w*|namely|viz|etc|ibid|i\.e|e\.g|aforesaid|aforementioned|above-mentioned|before-mentioned|
above|aforetime|foregoing|preceding|following|hereafter\ mentioned|as\ follows|we\ have\ (?:here|seen|read)|we\ read|we\ find|we\ may\ observe|says\ he|he\ says|saith\ he|he\ means|is\ meant|it\ is\ said|as\ if\ he|quoth|
jews?|jewish|judaism|even\ women|weaker\ sex|barbar\w+|wives|pulled\ out|papists?|popish|popery|papacy|turks?|heretics?|negro\w*|savages?|slaves?|concubines?|harlots?|whor\w+|circumcis\w+|dung|bowels|womb|niggard\w*|
here|hereby|herein|thereof|therein|thereby|therewith|whereof|former|latter|likewise|also|therefore|furthermore|moreover|however|others|too|et|est|non|qui|quae|dei|deus|sic|per\ se|vide|this|these|those|such)\b'''.replace('\n', ''), re.I | re.X)
PRON = re.compile(r"\b(?:he|she|they|him|her|them|his|their|it|its|himself|themselves|itself)\b", re.I)
CUE = re.compile(r'''\b(?:God|Lord|Christ|Jesus|Saviour|Savior|Redeemer|Spirit|Father|grace|faith|mercy|love|prayer|pray|gospel|heaven|heavenly|holy|holiness|believers?|saints?|Christians?|soul|souls|hearts?|sin|sins|sinners?|
glory|hope|peace|joy|truth|cross|salvation|eternal|everlasting|eternity|righteous\w*|repentance|obedience|promises?|patience|humility|humble|wisdom|death|life|blessed|blessing|blessings|praise|worship|trust|conscience|
providence|pride|temptations?|afflictions?|troubles?|sorrow|duty|mercies|strength|comfort)\b''', re.X)
GNOMIC = re.compile(r'''\b(?:never|always|ever|every|none|nothing|cannot|can|must|no|only|best|better|greatest|ought|should|whatever|whoever|we|us|our|ourselves|he\ who|they\ who|those\ who|is|are|let\ us|when|if)\b''', re.I | re.X)
PAST = re.compile(r'\b(?:was|were|had|did|went|came|said|told|took|gave|made|saw|sent|died|slew|brought|[a-z]{3,}ed)\b')
GOODPL = 'God|Lord|Christ|Jesus|Saviour|Spirit|Father|Jehovah'


def balanced(s):
    return s.count('“') == s.count('”') and s.count('"') % 2 == 0 and s.count('(') == s.count(')')


def dangling(s):
    """True when a third-person pronoun appears before anything it could refer to."""
    m = PRON.search(s)
    if not m:
        return False
    if re.match(r"(?:it is|it was|it does|it will|it were|it becomes)\b", s[m.start():], re.I) or re.match(r'(?:they|he|them|him) (?:who|that|whom)\b', s[m.start():], re.I):
        rest = s[m.end():]
        m2 = PRON.search(rest)
        return bool(m2) and m[0].lower() == 'it' and not has_noun(rest[:m2.start()], m2[0])
    pre = s[:m.start()]
    # "shed abroad in his heart": the human owner must have been named, God alone will not do
    if re.match(r'his (?:heart|soul|sins?|duty|actions|conscience|own heart|mind|faith|neighbour|family|life)\b', s[m.start():]) and not NOUNISH.search(pre) and not re.search(r'(?<=\s)(?!' + GOODPL + r'|Holy|Ghost|Divine)[A-Z][a-z]{2,}', ' ' + pre):
        return True
    return not has_noun(pre, m[0])


NOUNISH = re.compile(r"\b(?:man|men|people|person|persons|believers?|christians?|saints?|souls?|sinners?|hearts?|children|child|servants?|ones|soldiers?|kings?|princes?|priests?|ministers?|preachers?|"
                     r"wicked|righteous|godly|ungodly|world|church|faith|grace|sin|sins|love|prayer|mercy|mercies|truth|enemies|enemy|friends?|disciples|angels?|nations?|fathers?|sons?|parents|"
                     r"none|whoever|whosoever|he|they|hypocrites?|fools?|worldlings?|israel|jews|shepherd|sheep|judges?|rulers?|teachers?|prophets?|apostles?|martyrs?|everyone|satan|devil)\b", re.I)


def has_noun(pre, pron):
    p = pron.lower()
    if p in ('it', 'its', 'itself'):
        return len(bag(pre)) >= 1
    if p in ('they', 'them', 'their', 'themselves'):
        return bool(re.search(r'\b[A-Za-z]{3,}(?:s|men|people|children|wicked|righteous|godly)\b', pre)) and bool(bag(pre))
    if p in ('she', 'her'):
        return bool(re.search(r'\b(?:woman|church|wisdom|wife|mother|[A-Z][a-z]+)\b', pre[1:]))
    return bool(re.search(r'\b(?:' + GOODPL + r')\b', pre)) or bool(NOUNISH.search(pre)) or bool(re.search(r'(?<=\s)[A-Z][a-z]{2,}', pre))


def quality(s):
    """None when the sentence cannot stand alone; otherwise an editorial score."""
    if not 50 <= len(s) <= 190 or not re.match(r'[A-Z]', s) or not re.search(r'[a-z][.!?]$', s):
        return None
    if BADSTART.match(s) or BADIN.search(s) or not balanced(s) or dangling(s) or re.search(r'\w - |"|[“”‘]', s):
        return None
    if re.search(r'[^\x00-\x7f’—æœÆéèê]', s) or re.search(r'\b[A-Z]{3,}\b', s) or len(re.findall(r'[;:]', s)) > 2:
        return None
    if re.search(r',? (?:he|she) (?:adds|speaks|calls|compares|shows|shews|describes|declares|mentions)\b|\b(?:David|Paul|Peter|John|Moses|Isaiah|Jeremiah|Luke|Matthew|Mark|Solomon|Job|author) (?:here|says?|speaks|adds|calls|means|shows|shews|tells|describes|declares|mentions|compares|refers|intimates|proceeds|uses|gives)\b', s):
        return None
    if s.endswith('?'):
        base = -1.2
    else:
        base = 0
    if re.search(r'\w-(?:the|an?|those|and|but|that|what|if|let|it|is|he|she|we|they|not|see|in|of|to) ', s):     # dash printed as hyphen
        return None
    w = s.split()
    if len(w) < 9 or not re.search(r'\b(?:is|are|was|were|be|has|have|had|can|cannot|will|shall|must|may|should|would|do|does|did|makes?|gives?|brings?|comes?|let|[a-z]+(?:ed|es|eth|s))\b', s):
        return None
    cues, gn, past = len(set(CUE.findall(s))), len({x.lower() for x in GNOMIC.findall(s)}), len(PAST.findall(s))
    # a past-tense plot recap rarely works on its own
    if past >= 2 and not re.search(r'\b(?:is|are|we|us|our|let|must|cannot|can|will)\b', s):
        base -= 1.6
    sc = base + .55 * min(cues, 4) + .35 * min(gn, 4) - .15 * past
    n = len(s)
    sc += .6 if 65 <= n <= 150 else 0
    sc -= .25 * max(0, len(PRON.findall(s)) - 1)
    sc -= .5 * bool(re.search(r'\b(?:perhaps|probably|seems?|supposed?|some think|many think|as it were|in question)\b', s))
    sc -= .7 * bool(re.search(r'^(?:We (?:have|see|here|are told|learn|may)|Jesus (?:was|went)|When|Let us (?:now|here))\b', s) and gn < 3)
    sc -= .8 * bool(re.search(r'\bthe (?:man|woman|men|place|thing|matter|city|land|house|day|time|event|story|narrative|account|case|occasion|subject|question|scene|incident|two|three)\b', s))
    sc -= .8 * bool(re.search(r"\b(?:I|my|me)\b", s))
    return sc


BONUS = {'spurgeon': 1.1, 'henry': .7, 'meyer': .55, 'wesley': .1, 'calvin': 0}
MIN_Q, MIN_TOTAL = {'spurgeon': .9, 'henry': .9, 'meyer': 1.0, 'wesley': 1.3, 'calvin': 1.8}, 2.1


# Hand-picked for well-known verses: the first words of a sentence that must occur in a note covering that verse
PICKS = '''GEN 1:1|From what we see of heaven and earth, we learn
GEN 1:27|Man, when he was made, was to glorify
GEN 50:20|Things do not happen by chance
EXO 14:14|If God brings his people into straits
DEU 6:5|We are to love God with all our heart
DEU 31:6|Those shall speed well, who have God with them
JOS 24:15|Those that are bound for heaven, must be willing
1SA 16:7|We can tell how men look
NEH 8:10|You may not be able to joy in yourself
JOB 1:21|If in all our troubles we look to the Lord
JOB 19:25|Job was taught of God to believe
PSA 1:1|O for grace to be thus separate
PSA 19:1|Any part of creation has more instruction
PSA 34:18|Broken hearts think God far away
PSA 46:10|Either by terror or love God will subdue
PSA 55:22|To cast our burden upon God, is to rest
PSA 90:12|We are more anxious to count the stars
PSA 118:24|Sabbath days ought to be rejoicing days
PSA 119:11|No cure for sin in the life is equal
PSA 121:1|Help comes to saints only from above
PRO 16:3|Roll the burden of thy care upon God
PRO 18:10|The Divine power, made known in and through
PRO 22:6|As soon as possible every child should be led
ECC 3:1|To expect unchanging happiness
ECC 12:13|Let us love God with the loving fear
ISA 9:6|Let us place the government of our lives
ISA 26:3|Our trust should be permanent
ISA 40:31|In the strength of Divine grace their souls
ISA 41:10|Heart and flesh might fail, but He
ISA 43:2|Those that have God for them need not fear
ISA 53:5|Our sins were the thorns in Christ
ISA 55:8|We forgive, and cannot forget
LAM 3:22|Bad as things are, it is owing
LAM 3:23|God's compassions fail not; of this
DAN 3:17|God will deliver us, either from death
MIC 6:8|The only path to real satisfaction
ZEP 3:17|Many are the troubles of the righteous, but
MAT 5:14|Beware of the bushel
MAT 5:16|Our light must shine, by doing
MAT 6:33|Thoughtfulness for our souls is the best cure
MAT 6:34|As we must not boast of tomorrow
MAT 11:28|Christ invites all to come to him for rest
MAT 28:19|The salvation they were to preach, is a common
MAT 28:20|Believers shall have the constant presence
MRK 10:45|If you are not called to suffer with Him
LUK 6:31|Let us then aim to be merciful
LUK 23:34|As soon as Christ was fastened to the cross
JHN 1:1|As speech reveals the hidden thoughts of men
JHN 1:14|Men discover their weaknesses to those most
JHN 3:3|Birth is the beginning of life; to be born again
JHN 3:16|Behold and wonder, that the great God
JHN 3:17|God sent One to save us, that was dearest
JHN 11:35|Tears of compassion resemble those of Christ
JHN 13:34|By this it appears, that if the followers
JHN 15:5|Abide in me, says the Lord, and I will be in thee
JHN 15:13|Our love is not like His, unless
ACT 2:38|There were no exceptions in Peter
ROM 1:16|Faith is all in all, both in the beginning
ROM 3:23|From the universal need the Apostle turns
ROM 5:8|Christ died to save us, not in our sins
ROM 6:23|Though the way is up-hill
ROM 8:1|Believers may be chastened of the Lord
ROM 8:28|Those who love God are loved by God
ROM 8:38|None can take Christ from the believer
ROM 8:39|Troubles neither cause nor show
ROM 12:1|If God be all we profess to believe
ROM 12:21|Learn to defeat ill designs against you
ROM 15:13|The outlook on the earth-side may be dark
1CO 13:4|Jesus sits for His portrait
1CO 16:14|Christians should be careful that charity
2CO 5:7|Faith is for this world, and sight
2CO 5:21|Our offended God has reconciled us
GAL 2:20|Those who have true faith, live by that faith
GAL 5:22|As we live and walk in the Spirit, we are safe
GAL 6:9|We are all very apt to tire in duty
EPH 2:8|All this is the gift of God
EPH 2:10|We have been created for good works
EPH 3:20|When he has given us exceeding, yea
EPH 4:32|Mark how God's forgiveness causes us
PHP 4:7|While we pray, the Angel of Peace
PHP 4:13|All things are possible to those who derive
PHP 4:19|God’s measure is his riches in glory
COL 3:23|No angel in heaven’s high temple
1TH 5:17|Prayer will help forward all lawful business
2TI 3:16|The infinite variety of Scripture adapts
HEB 4:12|When God sets it home by his Spirit
HEB 4:16|Mercy and grace are the things we want
HEB 11:6|Those who would find God, must seek him
JAS 1:2|Christianity teaches men to be joyful
JAS 4:7|If we yield to temptations, the devil
1PE 2:9|All true believers are a holy priesthood
1JN 1:9|Let us plead guilty before God
1JN 3:1|Little does the world think that these poor
1JN 4:19|We first venture on God
REV 3:20|Christ still graciously, by his word and Spirit
REV 21:4|The old world, with all its troubles'''.split('\n')


def picked():
    out = {}
    for p in PICKS:
        ref, start = p.split('|')
        book, cv = ref.split()
        ch, v = map(int, cv.split(':'))
        hit = [(a, s) for a in BONUS for x, y, t in notes[a].get((book, ch), []) if x and x <= v <= y
               for para in t.split('\n\n') for s in sentences(para) if s.startswith(start) and len(s) <= 190]
        if hit:
            out[book, ch, v] = hit[0]
        else:
            warn('pick', 'not found', p)
    return out


def build_keys():
    keys = collections.defaultdict(dict)
    pick = picked()
    used = {s for _, s in pick.values()}
    for (book, ch), verses in KJV.items():
        cand = collections.defaultdict(list)
        for a in BONUS:
            for s0, e0, text in notes[a].get((book, ch), []):
                if s0 == 0:
                    continue
                paras = text.split('\n\n')
                if a == 'meyer' and '—' in paras[0]:
                    paras = paras[1:]
                sents = [s for p in paras for s in sentences(p)]
                wide = e0 > s0
                for i, s in enumerate(sents):
                    q = quality(s)
                    if q is None or q < MIN_Q[a]:
                        continue
                    b = bag(s)
                    pos = s0 + (i + .5) / len(sents) * (e0 - s0 + 1) - .5
                    best = None
                    for v in range(s0, e0 + 1):
                        vb = VB[book, ch, v]
                        com = b & vb
                        ov = sum(IDF(x) for x in com)
                        # bare restatement of the verse
                        if len(com) >= 3 and (len(com) / max(1, len(b)) > .5):
                            continue
                        near = 1 - min(1, abs(v - pos) / max(3, .35 * (e0 - s0 + 1)))
                        if wide and (not com or ov < 3.2 or near <= 0):
                            continue
                        r = min(ov, 12) / 12 * 1.8 + (near * .9 if wide else .9)
                        if best is None or r > best[0]:
                            best = (r, v)
                    if best:
                        # opening exposition sentences usually speak to the verse as a whole
                        tot = q + best[0] + BONUS[a]
                        if tot >= MIN_TOTAL:
                            cand[best[1]].append((round(tot, 4), a, s))
        res = {str(v): list(pick[b, c, v]) for b, c, v in pick if (b, c) == (book, ch)}
        for v in sorted(cand):
            if str(v) in res:
                continue
            for tot, a, s in sorted(cand[v], key=lambda x: (-x[0], x[2])):
                if s not in used:
                    used.add(s)
                    res[str(v)] = [a, s]
                    break
        if res:
            keys[book][str(ch)] = dict(sorted(res.items(), key=lambda x: int(x[0])))
    return keys


# ---------------------------------------------------------------- output + validation
def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    return os.path.getsize(path)


def main():
    henry(); spurgeon(); pillar(); jfb(); wesley()
    for sub in ('comm', 'key'):
        shutil.rmtree(os.path.join(OUT, sub), ignore_errors=True)
    size = 0
    junk = re.compile(r'<[/a-zA-Z!]|&#?(?!c;)\w+;|\*\*|\x01|\ufffd|[{}|\\]|^#|\]\(')
    for (book, ch) in KJV:
        doc = {a: notes[a][book, ch] for a in AUTHORS if notes[a].get((book, ch))}
        for a, L in doc.items():
            L.sort(key=lambda n: (n[0], n[1]))
            for s, e, t in L:
                assert 0 <= s <= e <= last(book, ch) and t == t.strip() and t, (a, book, ch, s, e)
                if junk.search(t):
                    m = junk.search(t)
                    warn('JUNK', a, book, ch, s, t[max(0, m.start() - 30):m.end() + 30])
        if doc:
            size += dump(f'{OUT}/comm/{book}/{ch}.json', doc)
    keys = build_keys()
    ksize = sum(dump(f'{OUT}/key/{b}.json', d) for b, d in keys.items())
    print('author     notes  intros chapters books  verses-covered      chars')
    for a in AUTHORS:
        N = notes[a]
        cov = sum(len({v for s, e, _ in L if s for v in range(s, e + 1)}) for L in N.values())
        print(f'{a:9}{sum(n[0] > 0 for L in N.values() for n in L):7}{sum(n[0] == 0 for L in N.values() for n in L):7}{sum(bool(L) for L in N.values()):8}'
              f'{len({k[0] for k, L in N.items() if L}):6}{cov:15}{sum(len(n[2]) for L in N.values() for n in L):12}')
    total = sum(len(d) for b in keys.values() for d in b.values())
    byv = collections.Counter(x[0] for b in keys.values() for d in b.values() for x in d.values())
    print(f'key sentences: {total}/{sum(map(len, KJV.values()))} verses, {sum(len(b) for b in keys.values())}/{len(KJV)} chapters', dict(byv))
    print(f'size: comm {size / 1e6:.1f} MB, key {ksize / 1e6:.2f} MB; warnings: {len(warnings)}')
    grp = collections.defaultdict(list)
    for w in warnings:
        grp[' '.join(map(str, w[:2]))].append(w)
    for k, L in grp.items():
        print('  ', len(L), k, L[:6])


main()
