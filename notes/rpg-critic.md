# RPG layer: how to do it so a careful pastor would hand it to a youth group

Reviewed against the repo at commit 2f5f3e7. Verses quoted are the app's own BSB text. "Checked" means I read or ran the code. "Judgement" means it is my opinion.

**Verdict: build it.** The draft already has the hard parts right: no odds, nothing lost, nothing for prayer, an off switch. Six things would stop a careful pastor. Fix those and it is a good gift.

1. Unlocking the "helmet of salvation" by level says you can earn salvation.
2. The devotional's points land on the "Amen" button, straight after confession.
3. Private studies would leak through event names. One leak like this exists already.
4. Friends' profiles would ignore the "hide my reading" setting and blocks.
5. A ladder of titles and visible levels turns friends into a ranking of who is the better Christian.
6. There is no daily limit, so "addictive in a good way" has no brake.

The rule to test everything against: **the game may celebrate that you showed up. It may never measure your faith, your prayer, or where you stand with God.**

---

## 1. Scripture, grace and prayer

### Armour of God: give it, don't unlock it (the biggest single change)
Ephesians 6:13 says "take up the full armor of God". It is God's armour, handed over complete, to every believer. The pieces are truth, righteousness, the gospel, faith, salvation and the word. A level 12 lock on "salvation" teaches the opposite of Ephesians 2:8: "this not from yourselves; it is the gift of God".

- **Everyone gets all six pieces on the first day, free.** A "Put on the armour" screen shows Ephesians 6:10-18, then all six go on together. Finish on verse 18, prayer.
- Same set for everyone. It never upgrades, breaks, dims or comes off for missed days.
- Levels unlock **ordinary** gear with ordinary names: bronze helmet, leather belt, round shield, travel cloak, colours and patterns.
- Say what the sword is: "The sword of the Spirit is the word of God." Verse 12 is worth showing too: "our struggle is not against flesh and blood".
- No enemies, battles, damage, or player against player.

### Prayer: move the reward off the Amen
Checked in `app.js`, `openDay`: the last pages are Give thanks, Be honest, Ask, then an **Amen** button, and that button marks the day done. So "nothing for prayer" is not true as drafted. Points would arrive a second after someone confessed something.

- Amen: no points, sound, confetti, chest or level up. Show the existing quiet "That's today" screen.
- Put anything earned on **Home**, when they get back.
- Never give points for: tapping "I prayed", posting a prayer request, marking one answered, writing a note, or the breathing page.
- Never count prayers anywhere.

### Scripture
- Points are for finishing something, never for a verse, a like, a save or a highlight.
- No points or badges drawn on top of verse text.
- **Quiz: same points for any answer**, 5 rather than 10, up to three a day. The app already explains the right answer. A new believer who gets it wrong should not be the only one paid nothing.
- **Stories: at most one a day earns.** Checked: a story counts as finished when you scroll to its last card, so this is pay for swiping. Dropping it is better still.
- Every item earns once. "Do it again" on a study earns nothing new.
- **No points for sharing, inviting, or telling a friend about Jesus.** Practice conversations are fine. Real people are not a quest.

### Grace
One line, always reachable from the character page: "This counts what you've done in the app. It doesn't measure your faith, and God doesn't love you more at level 20."

**Words the game never uses:** blessed, anointed, worthy, righteous, holy, faithful, chosen, saved, heavenly reward, "God is pleased", "God is proud of you", "well done, good and faithful servant".

**Name the currency plainly:** "points" or "steps". Not grace, faith, blessings, talents, manna or glory.

---

## 2. Items and titles

### Not as loot
| Leave out | Why |
|---|---|
| Ark of the covenant, mercy seat, priest's breastpiece, tablets of the law | Holy things. Uzzah died for handling the ark (2 Samuel 6:7) |
| Bread and cup, chalice, "grail", baptism as a badge | Sacraments are not achievements |
| Cross, crown of thorns, nails, spear, burial cloths, the stone of the tomb | What Jesus suffered is not an accessory |
| Jesus' robe | The soldiers cast lots for it (John 19:24). It would be loot in the worst sense |
| Crown of life or righteousness, white robes, throne, halo, wings, Book of Life, keys of the kingdom | God's to give, and mostly at the end |
| A dove as a pet, tongues of fire, "Lamb" | The Holy Spirit and Christ. A sheep, sparrow, raven or donkey is fine |
| Any name or title of God, or any drawing of God or Jesus | Third commandment, and many churches read the second this way |
| Thirty pieces of silver, Peter's sword, Jael's peg, Samson's jawbone, Goliath's head | Betrayal and gore |
| Prayer shawl, tefillin, skullcap, menorah, shofar | Living Jewish worship, not costume |
| Red cross on white, crusader kit | It means something ugly to many people |

### Fine, and fun
Sandals, staff, cloaks, satchel, lamp and oil jar, sling and five stones, harp, fishing net, small boat, tent, water jar, basket, scroll and pen, clay pots, loom, trowel, anchor, bronze helmet, round shield, plain sword, bow. Animals: donkey, sheep, camel, raven, sparrow, fish. Backgrounds: vineyard, fig tree, cedars, harbour, night desert, market, city wall, threshing floor.

### Free from the start, never earned
Skin tones, hair, head coverings, body shapes, glasses, hearing aid, stick, wheelchair. Every outfit fits every body and is drawn modestly. Nothing is locked to boys or girls.

### Attributes
- Never: Holiness, Faith, Love, Righteousness, Purity, Humility, Grace, Spirit, or the fruit of the Spirit.
- "Wisdom 3, Endurance 2" still reads as a verdict on a person, hardest of all on someone ill. **Best:** name the activity: Reading, Listening, Learning, Speaking.
- If the RPG names stay, write what each counts under it, for example "Courage: practice conversations finished". No totals out of a maximum.
- **Private either way.** Friends never see them. Private studies never move them.

### Titles
Gleaner to Captain has two problems. In Ruth, gleaning is what the poor and the foreigner did to eat, so it should not mean "beginner". And Jesus turned rank upside down: "whoever wants to be first must be the slave of all" (Mark 10:44).

- **Make titles a set you choose from, not a ladder.** Reaching a level adds one. No order is shown.
- Fine: Gleaner, Shepherd, Fisherman, Tentmaker, Potter, Weaver, Baker, Builder, Stonemason, Vinedresser, Harpist, Singer, Scribe, Messenger, Sailor, Scout, Watchman, Gatekeeper, Cupbearer, Captain.
- Not: Apostle, Prophet, Priest, Pastor, Elder, Deacon, Evangelist, Disciple, Saint, Martyr, Angel, Judge, King, Queen, Messiah, Anointed, Good Shepherd, Fisher of Men, Soul Winner, Slave, or anyone's illness or past (Leper, Harlot).
- If you want one last title, use **Doorkeeper**: "I would rather be a doorkeeper in the house of my God" (Psalm 84:10). It is the right joke, and a true one.

### Hidden treasures
Say "You found something", and let the verse be the point. The item is a keepsake.

- Award only in the Bible reader, after the person has stayed on the verse. Never in For You, a theme or a study, so nobody flicks through Scripture hunting.
- No "3 of 14" and no empty slots. Show only what has been found.
- **Never put one on a verse from "What are you facing?".** Nobody should open John 11:35 in grief and get a prize.

These 14 are clear of all 209 verses in `needs.js`, and of every chapter those verses or the 24 private studies use (checked):

| Verse | Keepsake | Verse | Keepsake |
|---|---|---|---|
| Matthew 13:44 | Field spade | Luke 5:6 | Fishing net |
| Matthew 13:45 | Pearl | Luke 19:4 | Sycamore background |
| Psalm 119:105 | Lamp | Acts 16:14 | Purple cloth |
| Psalm 33:2 | Ten-string harp | Acts 18:3 | Tent |
| 2 Kings 22:8 | Old scroll | Joshua 4:6 | River stones |
| Judges 7:16 | Jar and torch | Jeremiah 18:3 | Potter's wheel |
| Genesis 37:3 | Coat of many colours | Genesis 24:18 | Water jar |

Spares: Acts 27:29 (anchor), Proverbs 25:11 (golden apples), Numbers 22:28 (donkey).
Avoid: Ruth 2, 1 Samuel 17, Luke 15, John 21, 1 Kings 17, 2 Timothy 4. Private topics use those chapters.

---

## 3. Showing off to friends
Matthew 6:1: "Be careful not to perform your righteous acts before men to be seen by them." The parable of the talents is no cover for this. It is about serving with what you were given, not displaying a score, and its ending (the servant thrown out) would be cruel beside a missed week. Don't quote it anywhere in the game.

The way through: **show friends the character, not the record.** A blue cloak and a donkey are play. "Level 14, 212 devotionals" is a public prayer count.

- **Friends see:** first name, character, what it is wearing, banner, chosen title.
- **Friends never see:** points, attributes, dates, "last active", what earned an item, unopened chests, how many items you own, or anything not yet earned.
- **Level:** hidden by default, with its own switch. If shown, only on the opened profile, never in the group list. The owner asked for level to be visible. This keeps it possible without making it the first thing friends compare.
- No leaderboard, sorting, side-by-side view, "ahead of you", or "Sam reached level 9" message.
- **Put the pride in the group.** One shared picture that fills in as the group finishes days: a wall, a vineyard, a boat. Show the group total only, never who added what.
- Sharing the character starts **off**, with a preview of exactly what friends will see.

---

## 4. Comparison and shame
- Levels never fall, items never go, the character never looks sad, dusty, asleep or disappointed.
- Friends can't send, trade, gift or request items. Teenagers will use that to include and exclude.
- Don't link the game to the group pact ("What happens if someone misses it").
- No rarity colours or tiers. "Common" is an insult and "legendary" is a craving.
- No profile text box. Titles and banners come from a list, so there is nothing to moderate or bully with.
- Someone who reads twice a week should still get everything wearable within about a year. If the level curve fails that test, flatten it.

---

## 5. Private studies: what leaks
### What the app promises now (checked)
- `studies.js`: "This study and your answers stay on this phone, like everything about what you're facing."
- `needs.js`: what someone picks "is never sent to the account".
- About you: "It isn't in your account, and friends never see it."
- `sync.js`, `pack()`: leaves out `about`, `st` and `prac`, and rewrites a `need:` theme to Peace.

The account is readable by whoever runs the app. Here that is a friend. So "only in the account" is still not private.

### Event names that would leak
`studies.js` already calls `finishDay('study:' + id + '.' + day)`. `app.js` ignores that text today. **The moment a points log stores it and syncs, the promise is broken.**

| Name | What it tells people |
|---|---|
| `study:grief.0`, `study:widow.2`, `study:ill.1`, `study:longing.3`, `study:habit.4`, `study:apart.0` and the same for all 24 private ids | The person's exact trouble, and which day they are on |
| `need:<id>`, `n:<id>`, `theme:need:<id>` | The same |
| `treasure:JHN.11.35` or any verse from `needs.js` | A strong hint |
| `sermon:heaviness.1`, `sermon:aged.0`, `sermon:reed.2`, `sermon:prodigal.1` | The app recommends these from private topics. Sermon progress already syncs, but don't show it to friends |
| `prac:0` ("Why is there cancer?"), `prac:5` ("I want to believe, but I can't") | A hint. `prac` does not sync today, so keep it that way |
| `item:from-grief`, a "Comforted" title, "Finished Five days of grief" | The same leak, dressed up |

The 24 ids: worry, low, lonely, grief, widow, ill, carer, marriage, apart, parent, longing, single, self, peers, study, purpose, work, money, habit, anger, doubt, start, nest, older.
Safe to name: `b-` books, `g-` group plans, `x-` share-your-faith plans.

### Quieter leaks
- **Amount.** 30 for a devotional and 20 for a plan day means a day worth 20 says "a study, not the devotional".
- **Attributes.** Endurance rising on a day with no visible plan.
- **Items.** Anything only a private study can unlock.
- **Timing.** "Levelled up at 03:12", or five equal days in a row.
- **Absence.** "Finished today" with no points, if both can be seen.

### The design that fixes all of them
1. **One award for the day: 30, called only `day`.** The first of these to finish gives it: devotional, plan day, private study, or the minutes goal. They are then identical.
2. **Sync only a number for each date**, such as `{"2026-12-22": 45}`, with no reasons. Merge by the higher number, as `days` and `done` do now. Keep "already earned" lists on the phone.
3. If a private study is a second thing that day, it adds nothing and the app says nothing about it.
4. Chests count finished days (`S.done`), which already syncs and never says why.
5. **No game anywhere inside a private topic.** No points, treasure, chest, level up, sound or vibration in the need page, its study, its verses or its sermon. Anything earned waits on Home until the next day.
6. Friends' cards hold only item, title and banner ids from a fixed list. The reader's app ignores any id it doesn't know, because `card` accepts any JSON up to 2,000 characters.
7. Add a test: finish a day in all 24 private studies, then check no private id or name appears in `pack(S)` or the card.

### Three leaks that exist today, before any RPG
1. **Feed history.** `S.fy` syncs. When For You shows a "what you're facing" card it stores `n:<id>`. I ran it: after one grief card, `pack()` output contained `"seen":{"n:grief":1}`. Picking topics at welcome also seeds weights such as `topic:Grief`. That contradicts "It isn't in your account". Fix: remove `n:` keys, `kind:need` and the seeded weights in `pack()`, and clean accounts that already hold them.
2. **Passage.** In a private study, "Read the whole chapter" opens the Bible reader, which sets `S.pos`. That goes to friends as "Read Psalm 34:18". Fix: don't record the position when arriving from a private study.
3. **Profile cards.** `update-1.sql` adds `profiles.card`. The rule on `profiles` lets any group member read the row, and does not check `share` or blocks. Someone who hides their reading, or has blocked a person, would still show them a character. Fix: a separate `cards` table with the same rule `activity` uses (together, shares, not blocked), and delete the card when sharing is off. I don't know whether `update-1.sql` has been run on the live database.

---

## 6. Grieving, ill or worn out
- Don't offer the game during welcome, right after "What are you facing?". Offer it on Home another day.
- Never say "we noticed you're struggling, so we've hidden the game". Just be quiet in those places.
- The off switch works as a pause. Everything is kept, no questions asked, and friends see nothing change except that the character isn't there.
- On return: no backlog of pop-ups. One line, one parcel if there is one.

---

## 7. Streaks and "addictive"
The draft says nothing is lost for missing days, but the app already has a days-in-a-row lamp that goes back to zero, and an evening reminder saying "Your streak is 12 days." The two will be read as one system.

- The game never reads the streak. It uses total days, which only go up.
- Judgement: on Home and in the reminder, prefer "3 days this week" or "41 days so far". At least let people hide the streak, and take it out of the reminder.
- **Daily limit of 80 points.** That is the day (30) plus a practice conversation, a sermon part and quizzes. Then: "That's everything for today." This is the difference between a good habit and a grind.
- No game notifications, ever. No limited-time items, login bonus, double points, countdown or "one more to go".
- **Chests:** every third finished day, no deadline. Offer three items and let the person pick one. The two left come back later. No spinning, shaking or near-miss animation. When everything is found, say so and stop.
- People can take a day off without the game noticing: "The Sabbath was made for man" (Mark 2:27).
- Research on rewards and motivation points the same way: prizes promised for something people already enjoy can weaken the enjoyment. So keep them small, late and a little surprising, and never the headline on Home.

**After a month, ask your friends:** Did you read more slowly or faster? Did you ever open it only for points? Did you feel behind anyone? If the second or third answer is yes, turn levels off for friends first.

---

## 8. Kids
- The app's "Under 18" answer stays on the phone, so the server can't protect a child differently. **Every default must be safe for a 13-year-old.**
- Groups by invite only, as now. No friend search, friends of friends, or public profile links. Suggest a first name or nickname.
- No purchases, ads, codes, or items for inviting people. Ever.
- One tap from the character page: "For parents": what it is, what friends can see, how to turn it off, how to delete it.
- The game works fully without an account.
- Accounts store an email and private messages. For under-13s that can bring legal duties (COPPA in the US, similar rules elsewhere). Simplest: ask that accounts be 13 and over, or made by a parent. Check this properly before giving it to a youth group. I'm not a lawyer.
- For a church group: a leader should not be able to see a young person's points or activity beyond what friends see.

---

## 9. Accessibility
- Follow both the phone's reduced-motion setting and the app's own motion switch: items simply appear. No flashing.
- Every earned thing has a place to read it again. Toasts vanish after 2.6 seconds.
- Describe the character in words: "Your character: blue cloak, bronze helmet, staff, with a donkey."
- Chests open with one ordinary button, by keyboard too. No holding, dragging or timing. Targets at least 44 pixels.
- Don't use colour alone to show locked, new or worn. Say it.
- Return focus to where the person was after a pop-up. At most one pop-up a visit.
- Follow the app's sound setting, and add a vibration switch (there isn't one today). Test at the largest text size.
- Look: soft, round and light, in the app's own colours. Gentle and playful, not casino gold.

---

## 10. Copy
1. **Intro:** "Want to make a character? You'll pick up clothes, tools and the odd donkey as you read. It's just for fun, and you can turn it off whenever you like."
   Two equal buttons: "Make a character" and "No thanks"
2. **What it means:** "This counts what you've done in the app. It doesn't measure your faith, and God doesn't love you more at level 20."
3. **Armour:** "You don't earn this armour. It's a gift, so here's all of it."
4. **Level up:** "Level 6. There's a new cloak in your bag."
5. **Chest:** "That's three more days. Pick something you like. The others will come round again."
6. **Treasure:** "You found something. Read the verse again before you go. It's the better half."
7. **Daily limit:** "That's everything for today. Keep reading if you'd like to, or go and enjoy your day."
8. **After a missed week:** "Good to see you. Everything's where you left it."
9. **Sharing:** "Friends will see your character, title and banner. They won't see your points, or what you've been reading for."
10. **Off switch:** "Turn the game off? Your Bible, notes and plans stay just as they are. We'll keep your character in case you want it back."

Line 9 is true only once section 5 is done. Friends in a group can still see the passage someone is on unless they hide their reading, so link that setting beside it.

---

## 11. Changes to the draft at a glance
| Draft | Change to |
|---|---|
| Devotional 30, plan day 20 | One award for the day, 30, however it was finished |
| Practice 20, sermon part 15 | Keep |
| Right quiz answer 10 | Any answer 5, three a day |
| Story 5 | One a day, or drop |
| Treasure 25 | Keepsake only, no points |
| No limit | 80 a day |
| Gleaner to Captain | A set to choose from |
| Armour by level | All six pieces on day one |
| Chest, new item every third day | Keep, and let them pick one of three |
| Attributes | Named by activity, private |
| Friends see character, level, items | Character and what it wears. Level by choice. Sharing starts off |
| A setting turns it all off | Keep. Also offer it as a real choice at the start |

## 12. Must-do, in order
1. One nameless `day` award. Sync numbers only. Test all 24 private studies.
2. Fix the three leaks that exist today.
3. All the armour on day one.
4. Nothing on Amen, and no game in private topics.
5. Cards respect hiding and blocks. Sharing off by default. No ranking.
6. Titles as a set. Attributes renamed and private. Items checked against section 2.
7. Daily limit, no streak link, no game notifications.
8. Equal yes or no at the start, with an off switch that keeps everything.
9. Under-13 decision and the parents' page before any youth group gets it.
10. Reduced motion, spoken descriptions, large text.

## 13. How this sits with design.md
I read the first version of `design.md` (rules, loop, levels, up to 2.4) after writing the above. We agree on most of it. Settle these:

| design.md | My view |
|---|---|
| Date keys such as `p:2026-12-22` instead of study names | **Good enough for the account.** It names no topic, and book and share-your-faith plans give the same key. Fine as long as friends never see points or dates. My single `day` award is stricter, not required |
| Helmet of salvation first, as a gift, with Ephesians 2:8 | **Lovely. Keep the scene, and give all six pieces in it.** "A full Armour of God every few months" still sells the other five |
| No daily cap, because repeating events stop at 70 a day | Fair for daily events. The one-off items can still be binged, so keep a gentle daily limit, or at least the closing line |
| The points bar fills on "That's today" | Move it to Home. That screen comes straight after confession |
| A silhouette waits on the same screen: "See who's waiting" | Fine as a one-time introduction if it is on Home. Give it an equal "No thanks", not only "Back to Home" |
| Quiz pays for the right answer only | Pay for any answer |
| Lamb companion | Call it a sheep, or let people choose a first animal |
| Title "Judge", and titles as a ladder | Drop Judge. Make titles a set |
| Wings like eagles (level 25) | Use an eagle companion. Wings on a person read as an angel |
| Key `k:0` for practice conversations | Mild hint ("Why is there cancer?"). Keep it on the phone or sync only a count |
| Treasures pay 25 | Keepsake only. If they pay, check the verses against section 2 |
| Opening several waiting chests one at a time | Fine, but offer "later", and no counter on Home |
