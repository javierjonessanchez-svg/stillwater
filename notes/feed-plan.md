# For You: hold attention, then hand it over
Plan of 24 December 2026. **The owner said yes on 24 December. Built: 1, the end after twelve cards (2 and 3) and 4. Still open: linked cards on one passage, 5, 6 and 7.** From four pieces of research: how the big feeds work, the psychology, how people learn, and an audit of our own feed with pretend readers. Most sources were read as search extracts, not full papers, and none tested a Bible app. Treat the numbers as starting points.

**In one line:** borrow what makes a feed easy to start, refuse what makes it hard to stop, and judge it by what people remember.

## 1. What the big feeds do, and what we do with it
| They | Why it works | We |
|---|---|---|
| One thing fills the screen | nothing to choose, easy to begin | keep |
| Predict what you'll react to, from likes, saves and watch time | it feels made for you | keep, on the phone only. A like or a save counts more than time |
| Mix makers and topics, add surprises | you don't get bored or boxed in | keep. One card in five ignores your taste, and says so |
| Learn within the sitting | it follows your mood | keep, gently |
| Watch time as the goal | ads. YouTube itself moved on to asking people if they were satisfied | refuse. Goal: remembered, and opened in the Bible |
| No end, next one plays itself | the moment to stop never comes. The EU named both in its February 2026 finding on TikTok | refuse. A real end |
| Streak loss, rankings, bait notifications | fear and comparison | refuse. Days in a row stay kind, friends are never ranked |

"Dopamine" is mostly a slogan here: no study we found shows that random rewards in a feed work like a slot machine. Don't write it in the app.

## 2. What learning research says
- Trying to remember beats reading again (about half a standard deviation, many studies). Spread over days beats all at once.
- Fast jumping between unrelated things is the likely harm in short video (two small studies). Fewer jumps helped.
- Stories are remembered better than explanations. A wrong answer is useful if the right one follows at once.
- Liking something, or watching it long, doesn't show that it was learned.

## 3. Proposal: a sitting with a beginning, middle and end
| # | What | On the screen |
|---|---|---|
| 1 | **Remember this?** A verse you liked, saved, studied or fought with in story mode comes back after 1, 3, 7, 21 and 60 days. "Not yet" starts it again at 1. At most 2 in a sitting | the reference and the first words. Tap to see the rest. "Had it" or "Not yet" |
| 2 | **A sitting of 12.** 1 to 2 to remember, one passage in 3 or 4 linked cards (verse, plain words, story or question), the rest as today | no dots and no count of what's left over |
| 3 | **The end.** The verse of this sitting again, to take along | "Done" is the main button, "Read the chapter" next to it, "A few more" is small |
| 4 | **Read on.** Now and then a card shows the next lines fading out | "Read on, 2 minutes" opens the chapter |
| 5 | **A missed question** comes back once, 3 days later | no score, no word about the miss |
| 6 | **The whole message.** Topics for sin, judgement and repentance, with grace beside them, about 1 card in 12, fewer for someone in grief | needs the owner to read the verse list first |
| 7 | **Plain words under the verse,** not only on a separate card | one line, for verses people often misuse |

Build in that order. 1 and 3 give the most for the least.

**Judge it by, on the phone only:** verses remembered after 7 days, chapters opened from the feed, sittings ended with Done. **Never by** minutes or cards.

**What it costs:** people will scroll less. That is the point, but it will feel like less at first.

**How it's built:** `app/keep.js` holds the days and picks the verse, `again`, `rest`, `ending` and `onward` in `app/app.js` place the cards. Cards 3 and 8 of a sitting are for remembering, the 13th is the end, and it also comes as soon as the day's minutes are done. A verse that is shown but not answered waits 3 days. Points are never given for it. Test: `node test/sitting.cjs`.

## 4. Five questions for every new thing in the feed
1. Would we be glad to tell the person exactly why it's there?
2. Does it end by itself?
3. Does missing a day cost nothing?
4. Does it lead to the Bible, prayer or people, and not only to the next card?
5. Is it right for someone grieving, someone who feels guilty easily, and a child?

One no: change it or leave it out.

## 5. What the audit measured (before the fixes of 24 December)
- Someone who likes only comforting verses: 66% Peace, Hope and Grief late in 300 cards, against about 25% for others. It levels off there. Obedience drops from 3.8% to 1.7%.
- 25 cards a day for 90 days shows about 70% of the verses, from 60 books or more. Stories run out after two weeks: 18 is too few.
- Someone reading 8 cards a day never got a liked verse back.
- **Fixed:** the "That's today done" card got lost after a like and came back on reopening; prayer cards and private-need cards counted towards growth; six cards quoted Job's friends as if they were right (Job 42:7); 20 quizzes had "Wisdom" as a stand-in topic.
- **Open:** someone reading 100 cards a day sees repeats after about 15 days instead of 45.

## 6. Sources
[TikTok, how it recommends](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you) · [Instagram ranking explained](https://about.instagram.com/blog/announcements/instagram-ranking-explained/) · [YouTube's recommendation system](https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/) · [EU finding on TikTok](https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-tiktoks-addictive-design-breach-digital-services-act) · [what engagement ranking amplifies](https://academic.oup.com/pnasnexus/article/4/3/pgaf062/8052060) · [an app that asks before opening](https://pmc.ncbi.nlm.nih.gov/articles/PMC9974409) · [testing against rereading](https://pubmed.ncbi.nlm.nih.gov/25150680/) · [spaced recall](https://link.springer.com/10.1007/s10648-020-09572-8) · [short video and memory](https://arxiv.org/abs/2302.03714) · [stories](https://pubmed.ncbi.nlm.nih.gov/33410100/)
