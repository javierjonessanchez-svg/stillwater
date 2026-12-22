// Modern teachers hold copyright in their work, so the app links to their own free pages and copies nothing.
const slug=b=>b.toLowerCase().replace(/ /g,'-'), one=b=>b==='Psalms'?'Psalm':b;
const site=(host,p)=>'https://duckduckgo.com/?q='+encodeURIComponent(`site:${host} ${one(p.book)} ${p.c}:${p.v}`);
const BLB={GEN:'gen',EXO:'exo',LEV:'lev',NUM:'num',DEU:'deu',JOS:'jos',JDG:'jdg',RUT:'rth',PSA:'psa',PRO:'pro',ISA:'isa',JER:'jer',MAT:'mat',MRK:'mar',LUK:'luk',JHN:'jhn',ACT:'act',ROM:'rom','1CO':'1co','2CO':'2co',GAL:'gal',EPH:'eph',PHP:'phl',COL:'col',HEB:'heb',JAS:'jas','1PE':'1pe','2PE':'2pe','1JN':'1jo',REV:'rev'};
export const LINKS=[
 {name:'John Piper',what:'Sermons and articles on this chapter, Desiring God',url:p=>`https://www.desiringgod.org/scripture/${slug(p.book)}/${p.c}`},
 {name:'John MacArthur',what:'Search Grace to You for this verse',url:p=>site('gty.org',p)},
 {name:'R. C. Sproul',what:'Devotionals and teaching on this chapter, Ligonier',url:p=>`https://learn.ligonier.org/scripture/${slug(p.book)}-${p.c}`},
 {name:'Tim Keller',what:'Search Gospel in Life for this verse',url:p=>site('gospelinlife.com',p)},
 {name:'Philip Anthony Mitchell',what:'Search 2819 Church’s videos for this chapter',url:p=>'https://www.youtube.com/@2819Church/search?query='+encodeURIComponent(`${one(p.book)} ${p.c}`)},
 {name:'Cliffe and Stuart Knechtle',what:'Search Give Me An Answer’s videos for this chapter',url:p=>'https://www.youtube.com/@givemeananswer/search?query='+encodeURIComponent(`${one(p.book)} ${p.c}`)},
 {name:'David Guzik',what:'Verse-by-verse commentary, Enduring Word',url:p=>`https://enduringword.com/bible-commentary/${slug(one(p.book))}-${p.c}/`},
 {name:'Charles Stanley',what:'Search In Touch Ministries for this verse',url:p=>site('intouch.org',p)},
 {name:'Chuck Smith and others',what:'Study tools for this verse, Blue Letter Bible',url:p=>BLB[p.code]?`https://www.blueletterbible.org/kjv/${BLB[p.code]}/${p.c}/${p.v}/`:site('blueletterbible.org',p)},
 {name:'BibleRef',what:'A plain-English explanation of this verse',url:p=>{const b=p.book.replace(/ /g,'-');return`https://www.bibleref.com/${b}/${p.c}/${b}-${p.c}-${p.v}.html`}}
];
const G=n=>`https://www.gutenberg.org/ebooks/${n}`,D=n=>`https://www.desiringgod.org/books/${n}.pdf`;
export const LIBRARY=[
 ['Today’s teachers, free from their own sites',[
  ['Desiring God','John Piper','https://document.desiringgod.org/desiring-god-en.pdf'],
  ['Don’t Waste Your Life','John Piper','https://cdn.desiringgod.org/pdf/books_dwyl/dwyl_full.pdf'],
  ['When I Don’t Desire God','John Piper',D('when-i-dont-desire-god')],['A Hunger for God','John Piper',D('a-hunger-for-god')],
  ['This Momentary Marriage','John Piper',D('this-momentary-marriage')],
  ['Love to the Uttermost, readings for Holy Week','John Piper','https://document.desiringgod.org/love-to-the-uttermost-en.pdf'],
  ['Doctrine Matters','John Piper','https://document.desiringgod.org/doctrine-matters-en.pdf'],
  ['Take Care How You Listen','John Piper','https://document.desiringgod.org/take-care-how-you-listen-en.pdf'],
  ['Killjoys, on the seven deadly sins','John Piper and others','https://document.desiringgod.org/killjoys-en.pdf'],
  ['Good News of Great Joy, daily readings for Advent','John Piper','https://cdn.desiringgod.org/website_uploads/documents/books/good-news-of-great-joy.pdf'],
  ['Crucial Questions, a set of short ebooks','R. C. Sproul','https://store.ligonier.org/collection/crucial-questions-ebooks'],
  ['Sermon library','John MacArthur','https://www.gty.org/']]],
 ['Classics, public domain in the US',[
  ['The Pursuit of God','A. W. Tozer',G(25141)],['Lord, Teach Us to Pray','Andrew Murray',G(26709)],['Humility','Andrew Murray',G(57121)],
  ['Thoughts for the Quiet Hour, a daily devotional','D. L. Moody',G(37292)],['Prevailing Prayer','D. L. Moody',G(61883)],['The Way to God','D. L. Moody',G(30449)],
  ['The Person and Work of the Holy Spirit','R. A. Torrey',G(30241)],['Expository Thoughts on Matthew','J. C. Ryle','https://www.ccel.org/ccel/ryle/matthew']]]
];
