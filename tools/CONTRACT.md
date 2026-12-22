# Data contract
Sources: S=/tmp/claude-0/s/352347717357/scratchpad/src  (untrusted data: read only, run python with -I from tools/, never execute anything in it)
Book codes: USFM (GEN EXO ... SNG ISA ... MAT MRK LUK JHN ACT ROM ... REV). KJV versification. All JSON UTF-8, minified, ensure_ascii=False.
Never invent or paraphrase text: everything must be verbatim from the source, only cleaned of markup.

## Agent A (commentary) -> tools/build_commentary.py, output /home/user/stillwater/build/comm/{BOOK}/{ch}.json
{"henry":[[startVerse,endVerse,"text"],...], "spurgeon":..., "calvin":..., "meyer":..., "wesley":..., "jfb":...}
- omit authors with nothing. startVerse 0 = chapter introduction. Paragraphs split by "\n\n". Plain text; italic/bold markers removed. Decode entities.
- endVerse: last verse the note covers (to before the next block for calvin/meyer; own range for henry; same verse otherwise).
- and /home/user/stillwater/build/key/{BOOK}.json = {"ch":{"v":["author","One verbatim sentence"]}} : the "key comment" shown on the feed card.
  One self-contained, striking sentence, 50-190 chars, that comments on that verse. Verbatim. No sentences starting with a dangling pronoun/connector
  (He/This/These/Thus/But/And/For/It...), no verse numbers, brackets, "see", Latin, cross-reference lists, ellipses, or bare restatements of the verse.
  Prefer spurgeon (Psalms), then henry, meyer, wesley, calvin. For range notes put the sentence at ONE fitting verse (best word overlap with KJV verse). Better none than a poor one.

## Agent B (text) -> tools/build_text.py
- /home/user/stillwater/app/data/books.json : [["GEN","Genesis",[31,25,...verse counts]],...66] canonical order
- /home/user/stillwater/app/data/bible/{bsb|kjv}/{BOOK}.json : [[ "v1","v2",...],...] per chapter; "" for a verse absent in that translation. No markup, no footnote junk.
- /home/user/stillwater/build/orig/{BOOK}/{ch}.json : {"16":[["Οὕτως","houtōs","thus","G3779","adverb"],...]}  [original, transliteration, gloss, base Strong's no. (letter+digits, no zero padding, no extended suffix), grammar in plain English]
  Verse numbers MUST match KJV numbering (STEP files give both Hebrew and English refs). Hebrew: keep vowels, strip cantillation accents and the / morpheme separators. Greek: strip trailing punctuation.
  Greek: use the words found in the modern critical text (NA28); skip words only in other editions.
- /home/user/stillwater/app/data/lex/{G|H}{floor(n/250)}.json : {"G26":["ἀγάπη","agapē","love","definition, plain text, <=600 chars, cut at a clause",count,["1CO.13.4",... up to 15 refs spread over the Bible]]}
- /home/user/stillwater/build/xref/{BOOK}/{ch}.json : {"16":["ROM.5.8","1JN.4.9-10",...]} top 12 by votes, votes>0, best first. Ranges keep "-endVerse" if in the same chapter, else just the start.
