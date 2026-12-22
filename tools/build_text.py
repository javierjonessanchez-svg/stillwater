#!/usr/bin/env python3
"""Build Bible text, Hebrew/Greek word data, lexicon and cross references.

Usage: python3 -I tools/build_text.py [SOURCE_DIR]      (see tools/CONTRACT.md, part B)

Sources (read only, never executed):
  bsb.txt, KJV.json, kjv/*.json (only for the LORD/GOD small capitals and psalm-title limits)
  STEPBible TAHOT / TAGNT / TBESG / TBESH (CC BY 4.0, Tyndale House, www.STEPBible.org)
  Strong's dictionaries, 1890/1894 (public domain XML)
  OpenBible.info cross references (CC BY)
"""
import collections, difflib, glob, io, json, os, re, shutil, sys, unicodedata, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/352347717357/scratchpad/src'
APP, BUILD = ROOT + '/app/data', ROOT + '/build'

NAMES = """Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation""".split('|')
CODES = """GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV""".split()
OPENBIBLE = """Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev""".split()
KJV2 = """Gen Exo Lev Num Deu Jos Jdg Rth 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Eze Dan Hos Joe Amo Oba Jon Mic Nah Hab Zep Hag Zec Mal Mat Mar Luk Jhn Act Rom 1Co 2Co Gal Eph Phl Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jo 2Jo 3Jo Jde Rev""".split()

problems = collections.Counter()


def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))


def squeeze(s):
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------ English text
def load_kjv():
    """Returns {(book, ch, v): text}, {psalm: title}."""
    data = json.load(open(S + '/KJV.json', encoding='utf-8'))
    out, titles = {}, {}
    word = re.compile(r"[A-Za-zÆæ]+")
    for i, b in enumerate(data['books']):
        raw = open(f'{S}/kjv/{KJV2[i]}.json', encoding='utf-8', errors='replace').read()
        alt = {(int(c), int(v)): json.loads('"' + t + '"', strict=False) for c, v, t in
               re.findall(r'"[^"|]+\|(\d+)\|(\d+)"\s*:\s*\{\s*"en"\s*:\s*"((?:[^"\\]|\\.)*)"', raw)}
        for c in b['chapters']:
            for v in c['verses']:
                key = (CODES[i], c['chapter'], v['verse'])
                t = squeeze(v['text']).replace('–', '-').replace('[', '').replace(']', '')
                other = re.sub(r'\[[HG]\d+\]|</?em>', '', alt.get(key[1:], ''))
                # this KJV file lost the LORD / GOD capitals: copy them back by aligning the words
                a, o = list(word.finditer(t)), word.findall(re.sub(r'\[\[|\]\]', '', other))
                chars = list(t)
                if re.search(r'\b(LORD|GOD|JEHOVAH|JAH)\b', other):
                    sm = difflib.SequenceMatcher(None, [m[0].lower() for m in a], [w.lower() for w in o], autojunk=False)
                    for x, y, n in sm.get_matching_blocks():
                        for k in range(n):
                            if o[y + k] in ('LORD', 'GOD', 'JEHOVAH', 'JAH'):
                                chars[a[x + k].start():a[x + k].end()] = o[y + k]
                    t = ''.join(chars)
                if key[0] == 'PSA' and key[2] == 1:
                    m = re.search(r'\[\[(.*?)\]\]', other)
                    if m:       # psalm title: a heading, not part of verse 1
                        n = len(re.sub(r'[^A-Za-z]', '', m[1]))
                        p = 0
                        while n:
                            n -= t[p].isascii() and t[p].isalpha()
                            p += 1
                        end = re.match(r'[^\w\s]*\s+', t[p:]).end() + p
                        titles[str(key[1])], t = t[:end].strip(), t[end:]
                if key[:2] == ('PSA', 119):     # acrostic letter headings
                    t = re.sub(r'^[א-ת]\s*[A-Z]+\.\s*', '', t)
                out[key] = t
    return out, titles


def load_bsb():
    out, code = {}, dict(zip(NAMES, CODES))
    code['Psalm'] = 'PSA'
    for line in open(S + '/bible-cross-references/data/raw/bsb.txt', encoding='utf-8-sig'):
        m = re.match(r'^((?:\d )?[A-Z][A-Za-z ]+?) (\d+):(\d+)\t(.*)$', line.rstrip('\r\n'))
        if m:
            out[code[m[1]], int(m[2]), int(m[3])] = squeeze(m[4])
    return out


# ------------------------------------------------------------------ Greek grammar
CASE = dict(N='nominative', G='genitive', D='dative', A='accusative', V='vocative')
NUM = dict(S='singular', P='plural')
GEN = dict(M='masculine', F='feminine', N='neuter')
PERS = {'1': '1st person', '2': '2nd person', '3': '3rd person'}
TENSE = dict(P='present', I='imperfect', F='future', A='aorist', R='perfect', L='pluperfect')
VOICE = dict(A='active', M='middle', P='passive', E='middle or passive', D='middle form with active meaning',
             O='passive form with active meaning', N='middle or passive form with active meaning')
MOOD = dict(I='', S='subjunctive (may, might)', O='optative (wish)', M='imperative (command)', N='infinitive', P='participle')
GPOS = dict(N='noun', A='adjective', T='article', D='demonstrative pronoun', R='relative pronoun',
            I='question pronoun', X='indefinite pronoun', C='reciprocal pronoun', K='correlative pronoun',
            Q='question pronoun', F='reflexive pronoun', S='possessive pronoun', P='personal pronoun')
GFIX = {'CONJ': 'conjunction', 'CONJ-N': 'negative conjunction', 'PREP': 'preposition', 'ADV': 'adverb',
        'ADV-I': 'question adverb', 'ADV-N': 'negative adverb', 'ADV-C': 'adverb, comparative', 'ADV-S': 'adverb, superlative',
        'ADV-T': 'adverb', 'COND': 'conditional word (if)', 'PRT': 'particle', 'PRT-N': 'negative particle (not)',
        'PRT-I': 'question word', 'PRT-ARAM': 'particle, Aramaic', 'INJ': 'interjection', 'INJ-HEB': 'interjection, from Hebrew',
        'A-NUI': 'number'}
GEXTRA = {'P': 'name of a person', 'L': 'name of a place', 'LG': 'name of a people', 'PG': 'name of a people', 'T': 'title',
          'C': 'comparative', 'S': 'superlative', 'N': 'negative', 'ARAM': 'Aramaic word', 'HEB': 'Hebrew word',
          'LI': 'letter of the alphabet', 'ATT': None, 'ABB': None, 'K': None, 'I': None}


def cng(s):
    return f'{CASE[s[0]]} {NUM[s[1]]}' + (f' {GEN[s[2]]}' if len(s) > 2 else '')


def greek_grammar(code):
    code = code.strip()
    if code in GFIX:
        return GFIX[code]
    a = code.split('-')
    try:
        if a[0] == 'V':
            t, v, m = a[1].lstrip('2')
            s = f'verb, {TENSE[t]} {VOICE[v]}'
            if MOOD[m]:
                s += ' ' + MOOD[m]
            rest = [x for x in a[2:] if x not in ('ATT', 'ARAM', 'ABB', 'HEB')]
            if rest:
                s += ', ' + (f'{PERS[rest[0][0]]} {NUM[rest[0][1]]}' if rest[0][0].isdigit() else cng(rest[0]))
            return s
        pos, f = GPOS[a[0]], a[1]
        if a[0] == 'S':
            s = f'{pos}, {PERS[f[0]]} {NUM[f[1]]}, {cng(f[2:])}'
        elif f[0].isdigit():
            s = f'{pos}, {PERS[f[0]]} {cng(f[1:])}'
        elif a[0] == 'P':
            s = f'{pos}, 3rd person {cng(f)}'
        elif f in GEXTRA:
            s = f'{pos}, {GEXTRA[f]}'
        else:
            s = f'{pos}, {cng(f)}'
        for x in a[2:]:
            if x and GEXTRA[x]:
                s += f' ({GEXTRA[x]})'
        return s
    except (KeyError, IndexError, ValueError):
        problems['greek code ' + code] += 1
        return 'word'


def greek_gloss(s):
    s = re.sub(r'\{\d+\}', '', s)
    s = re.sub(r'\{[\d.]+\}', '', s)
    t = re.sub(r'<[^>]*>', '', s)
    if not re.search(r'\w', t):
        t = re.sub(r'[<>]', '', s)
    return squeeze(re.sub(r'[\[\]¶]', '', t)).strip(' ,.;:·“”‘’!—-"')


def strong(tag):
    m = re.match(r'([GH])0*(\d+)', tag)
    return m[1] + m[2]


def tr_needs_h(t):
    return t[:1].islower() and t[0] not in 'hr'


def greek_word(form, translit, gloss, tags):
    """tags: 'G3361=PRT-N + G4218=PRT'"""
    parts = [x.strip().split('=', 1) for x in tags.split(' + ')]
    main = next((p for p in parts if not re.match('CONJ|PRT', p[1])), parts[0])
    if '\u0314' in unicodedata.normalize('NFD', form)[:4] and tr_needs_h(translit):
        translit = 'h' + translit       # the source drops the rough breathing on some words (ἵνα)
    form = unicodedata.normalize('NFC', re.sub(r"[^\w\u0300-\u036f᾽’ʼ'-]", '', form)).replace('ͅ', '')
    return [form.strip('·'), translit.replace("'", ''), greek_gloss(gloss), strong(main[0]),
            ' + '.join(dict.fromkeys(greek_grammar(p[1]) for p in parts))], main[0]


# ------------------------------------------------------------------ Hebrew grammar
HSTEM = dict(q='simple (Qal)', N='passive or reflexive (Niphal)', p='intensive (Piel)', P='intensive passive (Pual)',
             h='causative (Hiphil)', H='causative passive (Hophal)', t='reflexive (Hithpael)', v='reflexive (Hishtaphel)',
             u='reflexive passive (Hothpaal)', D='reflexive passive (Nithpael)', c='causative (Tiphil)')
ASTEM = dict(q='simple (Peal)', Q='simple passive (Peil)', u='passive or reflexive (Hithpeel)', p='intensive (Pael)',
             P='intensive passive (Ithpaal)', M='intensive passive (Hithpaal)', a='causative (Aphel)', h='causative (Haphel)',
             e='causative (Shaphel)', H='causative passive (Hophal)', i='passive or reflexive (Ithpeel)',
             v='causative passive (Ishtaphel)', s='causative (Saphel)', t='causative passive (Hishtaphel)')
HCONJ = dict(p='completed action (perfect)', q='continuing or future action (perfect with "and")',
             i='ongoing or future action (imperfect)', w='past narrative (imperfect with "and")',
             u='purpose or further action (imperfect with "and")', c='wish or resolve, "let me" (cohortative)',
             j='wish or command, "let him" (jussive)', v='command (imperative)')
HG = dict(m='masculine ', f='feminine ', c='', b='')
HN = dict(s='singular', p='plural', d='dual (a pair)')
HPN = dict(m='name of a man', f='name of a woman', l='name of a place or people', t='name or title')
HFIX = dict(C='conjunction', R='preposition', Rd='preposition', D='adverb', Tc='conjunction', Ti='question word', Tj='interjection',
            Tm='demonstrative (this, that)', Tn='negative (not)', To='marks the direct object', Tr='relative word (who, which)',
            Pi='question word', Td='article', Ta='article', Sd='direction ending', Sh='emphasis ending', Sn='emphasis ending')
HPRE = {'H9001': 'and', 'H9002': 'and', 'H9003': 'in', 'H9004': 'like', 'H9005': 'to', 'H9006': 'from', 'H9007': 'that',
        'H9008': 'question marker', 'H9009': 'the'}
NUMBER = re.compile(r"^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|"
                    r"seventy|eighty|ninety|hundred|thousand|ten thousand|myriad|ten\w*|half)\b", re.I)


def hebrew_grammar(lang, code, tag, glosses):
    try:
        if code in HFIX:
            return HFIX[code]
        k = code[0]
        if k == 'V':
            stem = (HSTEM if lang == 'H' else ASTEM)[code[1]]
            c, rest = code[2], code[3:]
            if c in 'ca' and rest == c:
                return f'verb, {stem}, infinitive' + (', for emphasis' if c == 'a' else ' (to ...)')
            if c in 'rs':
                return f'verb, {stem}, {"passive " if c == "s" else ""}participle, {HG[rest[0]]}{HN[rest[1]]}'
            return f'verb, {stem}, {HCONJ[c]}, {PERS[rest[0]]} {HG[rest[1]]}{HN[rest[2]]}'
        if k in 'PS':
            return f'pronoun, {PERS[code[2]]} {HG[code[3]]}{HN[code[4]]}'
        if code[:2] == 'Np':
            return 'proper noun, ' + ('name of God' if tag[:5] in ('H3068', 'H3069', 'H3050') else HPN[code[2]])
        kind = {'Nc': 'noun', 'Ng': 'noun, name of a people', 'Nt': 'noun, title', 'Aa': 'adjective', 'Ao': 'number (order)',
                'Ac': 'number' if NUMBER.match(glosses.get(tag, '')) else 'adverb or preposition'}[code[:2]]
        if kind == 'adverb or preposition':
            return kind
        return f'{kind}, {HG[code[2]]}{HN[code[3]]}' + (' ("of" form)' if code[4:] == 'c' else '')
    except (KeyError, IndexError):
        problems[f'hebrew code {lang}{code}'] += 1
        return 'word'


def hebrew_form(s):
    s = re.sub(r'\\־(?=[א-ת])', '־', s)
    s = re.sub(r'\\.', '', s).replace('/', '')
    s = re.sub('[\u0591-\u05af\u05bd\u05c0\u05c3-\u05c6\u200d\u200c\u034f ]', '', s)
    return unicodedata.normalize('NFC', s).strip('־')


POSS = ('my', 'your', 'his', 'its', 'our', 'their')
SUBJ = ('I', 'you', 'he', 'she', 'it', 'we', 'they')


def hebrew_gloss(segs, root, tags, code):
    """Join the STEP piece-by-piece translation in English word order."""
    def clean(x):
        return squeeze(re.sub(r'[\[\]]|\{\d+\}', '', re.sub(r'<[^>]*>', '', x)))
    raw, t = segs, [clean(x) for x in segs]
    pre, r, suf = t[:root], t[root], t[root + 1:]
    stags = tags[root + 1:]
    if not r:
        inner = squeeze(re.sub(r'[<>\[\]]', '', raw[root]))
        if inner == 'obj.':
            r = '' if any(suf) else '(object marker)'
        elif not any(pre) and not any(suf):
            r = inner
    question = False
    if '¿' in pre:
        question, pre = True, [x for x in pre if x != '¿']
    front, tail = [], ''
    for s, g in zip(suf, stags):
        if g == 'H9011':
            if s.startswith('-'):
                r += s[1:]
            elif s:
                pos = 1 if pre and pre[0] in ('and', 'so') else 0
                pre.insert(pos, s)
        elif g in ('H9012', 'H9013', 'H9014') or not s:
            continue
        elif g == 'H9010' and s in ('the', 'O'):
            r = s + ' ' + re.sub(r'^the ', '', r)
        elif s.lower() in POSS or (s == 'her' and 'H9020' <= g <= 'H9029'):
            r = re.sub(r' of$', '', re.sub(r'^(the|a|an) ', '', r))
            m = re.match(r'((?:is|are|was|were|be|will be|am|has been|have been) )?(?:the )?(.*)$', r)
            r = f"{m[1] or ''}{s} {m[2]}"
            if pre:
                pre[-1] = re.sub(r'\bthe$', '', pre[-1]).strip()
        elif code[0] == 'V' and s in SUBJ and 'H9040' <= g <= 'H9049':
            front.append(s)
        else:
            tail += ' ' + s
    if pre and re.search(r'\bthe$', pre[-1]):
        r = re.sub(r'^the ', '', r)
    out = squeeze(' '.join([*pre, *front, r]) + tail).strip(' ,;').replace('¿', '?').replace('>', '')
    if question and not out.endswith('?'):
        out += '?'
    return out or squeeze(re.sub(r'[<>\[\]]', '', ' '.join(raw)))


SPLIT = re.compile(r'/(?:H9014)?[ \-־]?/')


def hebrew_words(p, glosses):
    """One source row -> one or more words (a few rows hold two words written as one)."""
    cols = [SPLIT.split(p[i]) for i in (1, 2, 3, 4, 5)]
    n = {len(c) for c in cols}
    if len(n) > 1:
        cols = [[re.sub(SPLIT, '/', p[i])] for i in (1, 2, 3, 4, 5)]
        cols[4] = [p[5].replace('//', '/')]
        if n != {1}:
            problems['uneven split ' + p[0]] += 1
    lang = p[5][0]
    for form, tr, gl, tags, codes in zip(*cols):
        codes = re.sub('^[HA](?=[A-Zc])', '', codes) if codes[0] == lang else codes
        tags = re.sub(r'\\ ?\\?H?\d*', '', tags).strip().split('/')
        codes, segs = codes.split('/'), gl.split('/')
        if not len(tags) == len(codes) == len(segs):
            problems[f'uneven {p[0]} {tags} {codes} {segs}'] += 1
        roots = [i for i, x in enumerate(tags) if '{' in x]
        bare = [re.sub(r'[{}+ ]', '', x) for x in tags]
        # a pronoun fused to another word is not the head word
        root = next((i for i in roots if not codes[i].startswith('P')), roots[0]) if roots else len(tags) - 1
        g = hebrew_grammar(lang, codes[root], bare[root], glosses)
        if any(c[:1] == 'S' for c in codes[root + 1:]):
            g = g.replace(' ("of" form)', '')
        shown = bare[:root]
        if codes[root][0] == 'V' and codes[root][2] in 'wqu' and shown[-1:] in (['H9001'], ['H9002']):
            shown = shown[:-1]      # already said in the verb description
        if shown:
            g += ', with prefix ' + ' + '.join('"%s"' % HPRE.get(x, glosses.get(x, x)) if x != 'H9008' else 'question marker'
                                               for x in shown)
        for x, c, s in zip(bare[root + 1:], codes[root + 1:], segs[root + 1:]):
            s = re.sub(r'[<>\[\]]', '', s).strip()
            if c[:2] == 'Sp':
                g += f', with suffix "{s}"'
            elif c in ('Ta', 'Sd'):
                g += ', with suffix "%s"' % ('the' if c == 'Ta' else 'toward')
        translit = re.sub(r'[./·]', '', tr).replace('ֹ', '').lower().strip(' -')
        form, translit = hebrew_form(form), squeeze(translit)
        if re.search('ֹב$', form) and not translit.endswith('v'):
            translit += 'v'     # the source drops this final letter (Yaaqov)
        yield [form, translit, hebrew_gloss(segs, root, bare, codes[root]), strong(bare[root]), g], bare[root]


# ------------------------------------------------------------------ tagged texts
CATHOLIC = {'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD'}


def bracketed(b, c, v):
    """Passages NA28 prints in double brackets (tagged as non-NA words in the source)."""
    return (b == 'MRK' and c == 16 and v >= 9) or (b == 'JHN' and ((c, v) == (7, 53) or (c == 8 and v <= 11)))


def step_rows(pattern):
    for f in sorted(glob.glob(f'{S}/step/Translators Amalgamated OT+NT/{pattern}')):
        for line in open(f, encoding='utf-8-sig'):
            m = re.match(r'^(\w{3})\.(\d+)\.(\d+)(\S*)#(\d+)=(\S+)', line)
            if m:
                yield m, line.rstrip('\r\n').split('\t')


def load_original(glosses):
    orig = collections.defaultdict(list)            # (book, ch, v) -> words
    uses = collections.defaultdict(collections.Counter)     # Strong's -> disambiguated tags
    for m, p in step_rows('TAHOT*.txt'):
        if m[6].startswith('X') or not p[1].strip():    # words restored from Greek; Qere omissions
            continue
        for w, tag in hebrew_words(p, glosses):
            orig[m[1].upper(), int(m[2]), int(m[3])].append(w)
            uses[w[3]][tag] += 1
    for m, p in step_rows('TAGNT*.txt'):
        b, c, v = m[1].upper(), int(m[2]), int(m[3])
        k = re.search(r'\[(\d+)\.(\d+)\]', m[4])        # KJV verse number where it differs
        form, tr = re.match(r'(.*?)\s*\((.*?)\)\s*$', p[1]).groups()
        gloss, tags = p[2], p[3]
        if b in CATHOLIC or bracketed(b, c, v):
            # The N flag means NA27; in the catholic letters NA28 changed the text, so use the edition list.
            if 'NA28' not in p[5]:
                alt = next((x for x in map(str.strip, p[6].split(';'))
                            if re.search(r' in: .*NA28', x)), None)
                q = alt and re.match(r'(\S+) \(\w+=(.*?)\) (.*?) - (.*?) in:', alt)
                if not q:
                    continue
                form, tr, gloss, tags = q.groups()
        elif 'n' not in m[6].lower():
            continue
        if k:
            c, v = int(k[1]), int(k[2])
        w, tag = greek_word(form, tr, gloss, tags)
        orig[b, c, v].append(w)
        uses[w[3]][tag] += 1
    # STEP gives "in beginning" (the Hebrew has no article); use the BSB / KJV reading
    orig['GEN', 1, 1][0][2] = 'in the beginning'
    return orig, uses


# ------------------------------------------------------------------ lexicon
def load_step_lexicon():
    rows = {}
    for f in glob.glob(S + '/step/Lexicons/TBES[GH]*.txt'):
        for line in open(f, encoding='utf-8-sig'):
            p = line.rstrip('\r\n').split('\t')
            if re.match(r'[GH]\d{4,5}\w?$', p[0]) and len(p) > 6:
                rows.setdefault(p[1].split()[0], p)
                rows.setdefault(p[0], p)
    return rows


def plain(x):
    x = re.sub(r'<(?:w|strongsref)\b[^>]*/>', ref, x)
    x = re.sub(r'<greek [^>]*unicode="([^"]*)"[^>]*/>', r'\1', x)
    x = re.sub(r'<[^>]+>', '', x)
    for a, b in (('&amp;', '&'), ('&lt;', '<'), ('&gt;', '>'), ('&quot;', '"'), ('&apos;', "'")):
        x = x.replace(a, b)
    return squeeze(re.sub(r'\[(?:idiom|phrase)\]|(?<!\w)[X+]\s+(?=[\w(+-])|[{}]', '', x.replace(':--', ' '))
                   ).replace(' ,', ',').replace('( ', '(').replace(' )', ')')


def ref(m):
    t = m[0]
    n = re.search(r'(?:src|strongs)="0*(\d+)"', t)
    lem = re.search(r'lemma="([^"]*)"', t)
    lang = 'G' if 'GREEK' in t else 'H'
    return (lem[1] + ' ' if lem else '') + (f'({lang}{n[1]})' if lem and n else f'{lang}{n[1]}' if n else '')


ETYM = re.compile(r"^\W*(?:(?:\w+ly|perhaps|or|the|a|an|as|also|by|middle voice|passive|neuter|feminine|masculine|plural|singular|present|active|future|adverb|participle|"
                  r"noun|root|form|word|particle|preposition|pronoun|first|third|second|person|indicative|prolonged|obsolete|"
                  r"prol\w*|contracted|alternate|strengthened|reduplicated|irregular|comparative|superlative|derivative|collateral|kindred|akin|same|base|genitive|"
                  r"presumed|compound|primary|primitive|defective|uncertain|unknown|foreign|Hebrew|Latin|Chaldee|Aramaic|Greek|origin|affinity|derivation|"
                  r"verb|and|of|from|to|in|with|if|not|negative|see|compare)\W+)*(?:from|of|affinity|origin|derivation|verb|word|root|to|with|particle|"
                  r"preposition|pronoun|corresponding|see|compare|primary|primitive|base|form|same)\b", re.I)


def clip(s, n=600):
    s = s.strip(' ;,')
    if len(s) <= n:
        return s
    cut = max(s.rfind(x, 0, n) for x in (';', '. ', ','))
    s = s[:cut if cut > n // 3 else s.rfind(' ', 0, n)].rstrip(' ,;.')
    if s.count('(') > s.count(')') and s.rfind('(') > n // 3:
        s = s[:s.rfind('(')].rstrip(' ,;.')
    return s


def load_strongs():
    """Strong's own definitions (public domain) as plain text."""
    out = {}
    src = open(S + '/strongs/hebrew/StrongHebrewG.xml', encoding='utf-8-sig').read()
    for n, body in re.findall(r'<div type="entry" n="(\d+)">(.*?)</div>', src, re.S):
        note = {k: plain(v) for k, v in re.findall(r'<note type="(\w+)">(.*?)</note>', body, re.S)}
        d = note.get('explanation') or note.get('exegesis', '')
        if '(Aramaic)' in note.get('exegesis', ''):
            d = '(Aramaic) ' + d
        out['H' + n] = d, note.get('translation', '')
    src = open(S + '/strongs/greek/StrongsGreekDictionaryXML_1.4/strongsgreek.xml', encoding='utf-8').read()
    for n, body in re.findall(r'<entry strongs="(\d+)">(.*?)</entry>', src, re.S):
        def tag(t):
            m = re.search(f'<{t}>(.*?)</{t}>', body, re.S)
            return plain(m[1]) if m else ''
        der, d = tag('strongs_derivation'), tag('strongs_def')
        if d:       # keep derivation clauses that carry meaning, drop pure etymology
            if der.count('(') == der.count(')'):
                keep = [x.strip() for x in der.split(';') if x.strip() and not ETYM.match(x.strip())]
                keep = [x for x in keep if x.count('(') == x.count(')')]
                d = '; '.join([*keep, d])
            else:
                d = der + ' ' + d
        else:
            d = der
        out['G%d' % int(n)] = d, tag('kjv_def')
    return out


def build_lexicon(orig, uses, step):
    strongs = load_strongs()
    count, places = collections.Counter(), collections.defaultdict(list)
    for b, c, v in sorted((k for k in orig), key=lambda k: (CODES.index(k[0]), k[1], k[2])):
        for w in orig[b, c, v]:
            count[w[3]] += 1
            r = f'{b}.{c}.{v or 1}'     # psalm titles stand above verse 1
            if (not places[w[3]] or places[w[3]][-1] != r):
                places[w[3]].append(r)
    files = collections.defaultdict(dict)
    for n in count:
        tag = uses[n].most_common(1)[0][0]
        row = step.get(tag) or step.get(n[0] + n[1:].zfill(4))
        if not row:
            problems['no lexicon row ' + n] += 1
            continue
        lemma, translit = row[3], row[4]
        if n[0] == 'H':
            lemma = re.sub('[\u0591-\u05af\u05bd]', '', lemma)
            translit = translit.replace('.', '')
        gloss = '(object marker)' if n == 'H853' else squeeze(re.sub(r'[\[\]]', '', row[6].split(':')[0]))
        d, kjv = strongs.get({'G6063': 'G1492'}.get(n, n), ('', ''))   # Strong treats oida under G1492
        if not d:
            if n[0] == 'G' or n >= 'H9':    # Abbott-Smith / Tyndale entries; the TBESH meanings for H1-H8674 are not used (rights)
                d = squeeze(re.sub(r'__|†', ' ', re.sub(r'<[^>]+>', ' ', row[7] if len(row) > 7 else ''))).replace(' ,', ',')
                d = re.sub(r'\s*\((?:AS|ML)\)\s*$', '', d)
            d = d or gloss
        d = d[0].upper() + d[1:]
        if kjv and len(d) < 560:
            d = d.rstrip('. ') + '. KJV: ' + kjv
        r = places[n]
        if len(r) > 15:
            r = [r[round(i * (len(r) - 1) / 14)] for i in range(15)]
        files[f'{n[0]}{int(n[1:]) // 250}'][n] = [unicodedata.normalize('NFC', squeeze(lemma)), squeeze(translit), gloss,
                                                 clip(d), count[n], r]
    return files


# ------------------------------------------------------------------ cross references
def build_xref(counts):
    code = dict(zip(OPENBIBLE, CODES))
    z = zipfile.ZipFile(S + '/bible-cross-references/data/raw/openbible-cross-references.zip')
    refs = collections.defaultdict(list)
    ok = lambda r: r[2] >= 1 and r[2] <= counts.get(r[:2], 0)

    def parse(s):
        b, c, v = s.split('.')
        return code[b], int(c), int(v)
    for line in io.TextIOWrapper(z.open('cross_references.txt'), encoding='utf-8'):
        p = line.rstrip('\r\n').split('\t')
        if p[0] == 'From Verse' or int(p[2]) <= 0:
            continue
        a, ends = parse(p[0]), [parse(x) for x in p[1].split('-')]
        if not ok(a) or not ok(ends[0]):
            problems['xref to a missing verse'] += 1
            continue
        t = '%s.%d.%d' % ends[0]
        if len(ends) > 1 and ends[1][:2] == ends[0][:2] and ok(ends[1]) and ends[1][2] > ends[0][2]:
            t += '-%d' % ends[1][2]
        refs[a].append((int(p[2]), t))
    out = {}
    for a, r in refs.items():
        r.sort(key=lambda x: -x[0])
        out[a] = list(dict.fromkeys(t for _, t in r))[:12]
    return out


# ------------------------------------------------------------------ main
def by_chapter(d, folder):
    ch = collections.defaultdict(dict)
    for b, c, v in sorted(d, key=lambda k: (CODES.index(k[0]), k[1], k[2])):
        ch[b, c][str(v)] = d[b, c, v]
    for (b, c), o in ch.items():
        dump(f'{folder}/{b}/{c}.json', o)


def size(path):
    return sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(path) for f in fs) / 1e6


def main():
    for d in (APP + '/bible/kjv', APP + '/bible/bsb', APP + '/lex', BUILD + '/orig', BUILD + '/xref'):
        shutil.rmtree(d, ignore_errors=True)
    kjv, titles = load_kjv()
    bsb = load_bsb()
    counts = collections.Counter(k[:2] for k in kjv)
    books = [[b, n, [counts[b, c] for c in range(1, 1 + sum(k[0] == b for k in counts))]] for b, n in zip(CODES, NAMES)]
    assert len(books) == 66 and len(counts) == 1189 and len(kjv) == 31102 and all(kjv.values()), 'KJV incomplete'
    assert set(kjv) == set(bsb), set(kjv) ^ set(bsb)
    dump(APP + '/books.json', books)
    dump(APP + '/psalm_titles.json', titles)
    for name, t in (('kjv', kjv), ('bsb', bsb)):
        for b, _, cs in books:
            dump(f'{APP}/bible/{name}/{b}.json', [[t[b, c + 1, v + 1] for v in range(n)] for c, n in enumerate(cs)])
        bad = [k for k, x in t.items() if re.search(r'[{}\[\]<>¶*#_\\|�]|\s\s|\xa0', x)]
        assert not bad, (name, bad[:5])
    other = {(CODES[i], c['chapter'], v['verse']): squeeze(v['text']) for i, b in
             enumerate(json.load(open(S + '/BSB.json', encoding='utf-8'))['books']) for c in b['chapters'] for v in c['verses']}
    print('BSB verses empty:', sum(not x for x in bsb.values()), '| differing from BSB.json:', sum(other[k] != bsb[k] for k in bsb))
    print('KJV LORD:', sum(len(re.findall(r'\bLORD\b', x)) for x in kjv.values()), '| psalm titles:', len(titles))

    step = load_step_lexicon()
    orig, uses = load_original({k: r[6] for k, r in step.items()})
    stray = [k for k in orig if k not in kjv and not (k[0] == 'PSA' and k[2] == 0)]
    assert not stray, stray[:10]
    by_chapter(orig, BUILD + '/orig')
    lex = build_lexicon(orig, uses, step)
    for k, o in lex.items():
        dump(f'{APP}/lex/{k}.json', dict(sorted(o.items(), key=lambda x: int(x[0][1:]))))
    have = {n for o in lex.values() for n in o}
    missing = {w[3] for ws in orig.values() for w in ws} - have
    assert not missing, sorted(missing)[:20]
    empty = collections.Counter(i for ws in orig.values() for w in ws for i in range(5) if not w[i])
    print('words:', sum(map(len, orig.values())), '| verses:', len(orig), '| lexicon entries:', len(have), '| empty fields:', dict(empty))
    print('KJV verses with no original text:', ' '.join('%s.%d.%d' % k for k in kjv if k not in orig))

    xref = build_xref(counts)
    by_chapter(xref, BUILD + '/xref')
    print('xref verses:', len(xref), '| links:', sum(map(len, xref.values())))
    for d in (APP + '/bible/kjv', APP + '/bible/bsb', APP + '/lex', BUILD + '/orig', BUILD + '/xref'):
        print(f'{size(d):7.1f} MB  {d}')
    print('problems:', problems.most_common(40))


if __name__ == '__main__':
    main()
