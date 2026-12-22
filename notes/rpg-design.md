# Stillwater RPG layer: design

Status: proposal, nothing in the project was changed. Checked against commit 2f5f3e7. Every verse below was read in `app/data/bible/bsb/*.json`.

## 0. The rules everything else follows

1. **Time opens chests. Learning gives XP.** Reading for your minutes finishes the day, and finished days open chests. XP only comes from things you did on purpose.
2. **Earned state is a set of facts, and everything else is worked out from it.** Level, attributes, owned items, tags and banners are functions of `S.got`, `S.done`, `S.read` and `S.ser`. Nothing is a running total, so two phones can never count twice.
3. **No odds, no timers, no shop, no losing anything, no leaderboard.** You always know what a chest costs (finished days) and it is always something new.
4. **Prayer is never paid.** Neither is sharing, inviting, messaging, liking or "I prayed". See Matthew 6:1.
5. **Levels are jobs, not holiness.** Nobody is "Level 12 righteous". They're a Scribe.
6. **Some things are never loot.** Not the crown of thorns, the burial cloths, Jesus' seamless tunic, the ark, the high priest's gold plate, the crown of life, or the white stone. The last two are promised by God to people; an app can't hand them out.
7. **What someone is facing never leaks through a reward.** See the key format in 2.3. This is a real bug waiting in the draft.

State to add:

```js
got:{},                         // earned events: {'d:2026-12-22':1,'q:PSA.23.1':1,'t:axe':1}
av:{at:0,made:false,o:0,        // o = chests opened. merge: newest `at` wins, but o = max(o)
    look:{skin,hair,hairColor,eyes,beard}, wear:{head,body,waist,cloak,hand,off,feet,companion},
    title:0,tag:'',banner:'mist'},
rpg:true                        // one switch in Settings: "Levels and treasures"
```

`S.look` already means the colour setting, so don't reuse that name.

## 1. The core loop and the first 10 minutes

**Every day (about 5 minutes)**
Open Home, see your character's face in the round button top right. Do the devotional or read. The "That's today" screen adds one line: your XP bar fills like water. If a chest is due, it's bobbing on your character's lake when you visit. Open it, put the thing on, done.

**Every week:** a new title or a new tool, about two chests, one riddle solved.
**Every few months:** a full Armour of God, the lion at your feet.

**The hook is curiosity, not loss:** what's in the next chest, and what does that riddle mean? Solving a riddle means opening the Bible and searching. That is the whole point of the game.

### First 10 minutes

| Time | What happens | RPG shown |
|---|---|---|
| 0:00 | The three welcome screens, unchanged | None. Don't mention it |
| 1:00 | Home. The round button shows their initial, as now | None |
| 1:15 | Today's devotional, 8 screens | None |
| 5:00 | Amen, then "That's today". Under the tick, a small figure waits at the water's edge in soft silhouette. Main button: **See who's waiting**. Second: Back to Home | First hint |
| 5:10 | "It's you." Three swatch rows: skin, hair, hair colour. A **More** chip opens eyes and beard. Main button: **That's me**. Colour fills the silhouette as they tap. Skippable with a friendly default | Character made |
| 5:40 | A helmet drifts down out of the light and settles on. "The helmet of salvation. You can't earn this one, so it comes first. It's a gift. Ephesians 2:8" | First item |
| 5:50 | Their page: the character by the lake, the bar fills 0 to 45, **Level 2**. The boy's five loaves land in the bag | Level 2 |
| 6:00 | A chest bobs on the water. Nothing says "tap me"; it just bobs. Tap: a lamb jumps out and stands beside them | First companion |
| 6:30 | They look around: bag, first three riddles | Loop starts |
| 7:00 | Back to Home, or a first plan day (+20), or For You, where the second card is a story or a quiz | |

The gift coming before any achievement is the most important beat in the design. Don't trade it for a tutorial.

If they never do a devotional, the same screen is offered the first time a day is finished any way (minutes or a study), on their next visit to Home, as one dismissible row in the place "Make it yours" uses. Ask once.

**People already using the app:** fill `got` once from `S.day` (d:), `S.ser` (m:), `S.prac` (k:) and `S.plan.done` dates (p:). Chests follow from `S.done`. They'll arrive to several chests waiting. Let them open them one at a time; never auto-open a queue.

## 2. XP and levels

### 2.1 What gives XP

| Event | Key in `S.got` | XP | Limit |
|---|---|---|---|
| Today's devotional | `d:YYYY-MM-DD` | 30 | 1 a day |
| A plan day: any study day, group plan day, or today's chapters in a reading plan | `p:YYYY-MM-DD` | 20 | 1 a day |
| Finished a Bible chapter (**new**) | `c:YYYY-MM-DD` | 20 | first one each day |
| Practice conversation finished | `k:0` to `k:5` | 20 | once each, 6 exist |
| Sermon part finished | `m:prodigal.2` | 15 | once each, 32 exist |
| Quiz answered right | `q:PSA.23.1` | 10 | once each, 40 exist |
| Story read to the end | `y:hagar` | 5 | once each, 18 exist |
| Treasure found | `t:axe` | 25 | once each, 14 exist |
| Easter egg | `e:raven` | 10 | once each |
| Made your character | `hello` | 15 | once |
| Share-your-faith plan day | `x:answer.3`, `x:share.0` | 0 | only counts toward Courage |
| Finished a whole study, finished a group plan | `a:study`, `a:group` | 0 | only unlocks items |

Never: scrolling, minutes, liking, saving, sharing, inviting, messages, notes, praying.

A wrong quiz answer gives nothing and takes nothing. The card comes round again and can still be won.

**Why add chapters:** the draft paid for everything in this app except reading the Bible. A person who skips the devotional and reads John would have earned 0.

**Why no daily cap is needed:** the repeatable events are all capped by their date key at 70 XP a day. The rest is finite: 120 + 480 + 400 + 90 + 350 + 15 + eggs = about 1,500 XP, ever. A binge gets someone to about level 10 once.

### 2.2 Levels

`need(L) = 15*(L-1)*(L+1)` total XP. Level = the largest L that fits.

The draft curve gives nothing on day one (level 2 at 100 XP) and level 20 after 200 active days. This one lands level 2 in the first sitting (devotional 30 + character 15 = 45 exactly).

"Normal" is the brief's user: devotional, one plan day, some scrolling (one right quiz every second day until all 40 are won, one story every third day until all 18 are read). Treasures not counted. "Days" are active days. The next column is calendar days for someone reading 5 days a week, the app's default goal.

| Level | Total XP | Step | Normal: active days | Normal: calendar, 5 a week | Devotional only | Keen (+ chapter daily, treasure weekly) |
|---|---|---|---|---|---|---|
| 2 | 45 | 45 | 1 | 1 | 1 | 1 |
| 3 | 120 | 75 | 2 | 2 | 4 | 2 |
| 4 | 225 | 105 | 4 | 4 | 7 | 3 |
| 5 | 360 | 135 | 7 | 9 | 12 | 5 |
| 6 | 525 | 165 | 10 | 12 | 17 | 7 |
| 7 | 720 | 195 | 13 | 17 | 24 | 9 |
| 8 | 945 | 225 | 17 | 23 | 31 | 12 |
| 9 | 1,200 | 255 | 21 | 29 | 40 | 15 |
| 10 | 1,485 | 285 | 26 | 36 | 49 | 19 |
| 11 | 1,800 | 315 | 32 | 44 | 60 | 23 |
| 12 | 2,145 | 345 | 38 | 52 | 71 | 27 |
| 13 | 2,520 | 375 | 45 | 61 | 84 | 32 |
| 14 | 2,925 | 405 | 52 | 72 | 97 | 37 |
| 15 | 3,360 | 435 | 60 | 82 | 112 | 42 |
| 16 | 3,825 | 465 | 68 | 94 | 127 | 48 |
| 17 | 4,320 | 495 | 77 | 107 | 144 | 54 |
| 18 | 4,845 | 525 | 87 | 121 | 161 | 61 |
| 19 | 5,400 | 555 | 98 | 136 | 180 | 68 |
| 20 | 5,985 | 585 | 110 | 152 | 199 | 76 |
| 25 | 9,360 | | 178 | 248 | 312 | 122 |
| 30 | 13,485 | | 260 | 362 | 449 | 181 |

A year of showing up is level 30. There is no maximum level; after 30 only the number changes.

### 2.3 Two traps in the draft's `S.got`

- **Privacy.** `studies.js` calls `finishDay('study:worry.2')`. If that string becomes the earned key, `S.got` syncs to the account and tells it the person did "Five days after losing a husband or wife". The app promises in that very screen that this stays on the phone. Date keys (`p:2026-12-22`) carry no topic and give the once-a-day limit for free. Only `x-` studies may be named. Put this in a test: no key in `pack(S).got` may contain any id from `NEEDS`.
- **Lost devotionals.** `S.day` isn't in `pack()`. `d:` keys fix that, because `got` is packed. Add `got` and `av` to `pack`, `merge`, `clean` and `wipe`. Merge for `got` is `{...a.got,...b.got}`.

`clean` pattern for keys: `/^(hello|[dpc]:\d{4}-\d\d-\d\d|q:[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}|y:[a-z]{2,20}|m:[a-z]{3,20}\.\d|k:\d|t:[a-z]{2,12}|x:(answer|share)\.\d{1,2}|e:[a-z]{2,12}|a:(study|group))$/`. Three daily keys for a year is about 20 KB, well under the 2 MB row limit.

### 2.4 What each level gives

Odd levels give a **title and a banner**. The next even level gives **the tool of that job**. So you become a Shepherd, then you get the staff.

| Level | Title | Banner scene | | Level | Item |
|---|---|---|---|---|---|
| 1 | Gleaner (Ruth 2:17) | mist | | 2 | The boy's lunch |
| 3 | Shepherd (Luke 2:8) | dawn | | 4 | Shepherd's staff |
| 5 | Fisherman (Matthew 4:18) | sea | | 6 | Net that held |
| 7 | Tentmaker (Acts 18:3) | desert | | 8 | Tentmaker's cloak |
| 9 | Builder (Nehemiah 4:18) | forest | | 10 | Wall-builder's trowel |
| 11 | Scribe (Ezra 7:6) | night | | 12 | Scribe's robe |
| 13 | Watchman (Isaiah 21:8) | storm | | 14 | Watchman's torch |
| 15 | Cupbearer (Nehemiah 1:11) | rose | | 16 | Cupbearer's cup |
| 17 | Musician (1 Samuel 16:18) | gold | | 18 | David's harp |
| 19 | Standard-bearer (Numbers 2:2) | today's scene, always changing | | 20 | Captain's great helm |
| 20 | Captain (1 Chronicles 12:14) | | | 25 | Wings like eagles, title Judge (Judges 4:4) |
| 30 | Steward (Luke 12:42) | your scene, moving (`live.js`) | | | |

Banner names are the scene keys already in `scene.js`. When the new non-hill places are added to the scenes, give each one to a chest-free milestone (30, 60, 90 finished days) rather than adding a new system.

## 3. Items: 60

Two art directions (`artA`, `artB` in the scratchpad) already draw 41 items. **All 41 are used here with artA's ids.** The 19 marked * need drawing, and most are variations: `mantle` and `troas` recolour the travel cloak, `belt`, `cord` and `orion` share one belt path, `snowboots` and `deerboots` restyle the boots, `lilies` restyles the laurel, `goliath` and `dagger` resize a sword, `torchjar` lights the jar, `almond` adds flowers to the staff. Really new shapes: axe, trowel, cup, wings, fox, veil, coins.

**Tier is about looks, never odds.** Everyday is plain. Storied has one moving detail. Wonder glows softly and shows in the water. Nobody is ever told an item is rare.

**One new slot, waist,** for belts, drawn over any body piece. Eight slots cost nothing because the player never sees the word "slot": tapping an item puts it on and swaps out whatever was there.

The same table as data, with every reference checked against the BSB files, is in `items.json` beside this file.

**Start and gift**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `tunic` | Linen tunic | body | Everyday | End +1 | You begin with it | Plain linen. Nobody despises a small beginning. (Zechariah 4:10) |
| `sandals` | Forty-year sandals | feet | Everyday | End +1 | You begin with it | They walked the wilderness for forty years and never wore out. (Deuteronomy 29:5) |
| `helmet` | Helmet of salvation | head | Wonder | Wis +3 | Given when you make your character | You can’t earn this one, so it comes first. (Ephesians 2:8) |

**Armour of God, one piece for one deed**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `belt` * | Belt of truth | waist | Storied | Wis +2 | 5 quizzes right | Buckle this first. Everything else hangs from it. (Ephesians 6:14) |
| `breastplate` | Breastplate of righteousness | body | Wonder | Str +3 | 7 finished days | Worn over the heart, because that’s where it’s needed. (Ephesians 6:14) |
| `boots` | Boots of readiness | feet | Storied | Cou +2 | 2 practice conversations | Laced up, by the door, ready to carry good news. (Ephesians 6:15) |
| `shield` | Shield of faith | off | Wonder | End +3 | Come back after missing a day (or 30 finished days) | For everyone who came back. (Ephesians 6:16) |
| `sword` | Sword of the Spirit | hand | Wonder | Str +3 | Finish a Bible book of 4 chapters or more | The only blade on this list you’ve been reading all along. (Ephesians 6:17) |

**Levels**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `basket` | The boy’s lunch | off | Everyday | Str +1 | Level 2 | Five barley loaves. Never underestimate lunch. (John 6:9) |
| `staff` | Shepherd’s staff | hand | Everyday | Cou +1 | Level 4 | It comforts sheep. It worries wolves. (Psalm 23:4) |
| `net` | Net that held | hand | Everyday | Str +1 | Level 6 | 153 large fish, and it didn’t tear. (John 21:11) |
| `travelcloak` | Tentmaker’s cloak | cloak | Everyday | End +1 | Level 8 | Good stitching. Paul’s trade was tents. (Acts 18:3) |
| `trowel` * | Wall-builder’s trowel | hand | Storied | Str +2 | Level 10 | One hand to build with. The other was busy. (Nehemiah 4:17) |
| `scribe` | Scribe’s robe | body | Storied | Wis +2 | Level 12 | Ink on the left sleeve. It never comes out. (Ezra 7:6) |
| `torch` | Watchman’s torch | hand | Storied | End +2 | Level 14 | “Watchman, what is left of the night?” A bit less now. (Isaiah 21:11) |
| `cup` * | Cupbearer’s cup | off | Storied | Cou +2 | Level 16 | Nehemiah carried the king’s wine. Then he asked to go and build a wall. (Nehemiah 1:11) |
| `harp` | David’s harp | hand | Storied | Wis +2 | Level 18 | It quieted a king when nothing else could. (1 Samuel 16:23) |
| `greathelm` | Captain’s great helm | head | Wonder | Cou +3 | Level 20 | Fantasy. Visibility: poor. Presence: enormous. |
| `wings` * | Wings like eagles | cloak | Wonder | Str +3 | Level 25 | For people who waited. (Isaiah 40:31) |

**Chests, in this fixed order**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `lamb` | The hundredth lamb | companion | Everyday | End +1 | Chest 1 (finished day 1) | It wandered off. Someone came looking. (Luke 15:4) |
| `sling` | Shepherd’s sling | hand | Everyday | Cou +1 | Chest 2 (finished day 3) | Five stones packed. One needed. (1 Samuel 17:40) |
| `coat` | Coat of many colours | body | Wonder | Wis +3 | Chest 3 (finished day 6) | A present from Dad. Don’t wear it around your brothers. (Genesis 37:3) |
| `crystalsword` | Moonwater sword | hand | Wonder | Cou +3 | Chest 4 (finished day 9) | Fantasy. Drawn out of still water on a clear night. |
| `strawhat` | Brickmaker’s straw hat | head | Everyday | End +1 | Chest 5 (finished day 12) | Pharaoh stopped handing out straw. Somebody found some. (Exodus 5:7) |
| `donkey` | Balaam’s donkey | companion | Storied | Wis +2 | Chest 6 (finished day 15) | Says little. Says it well. (Numbers 22:28) |
| `trumpet` | Jericho horn | hand | Storied | Cou +2 | Chest 7 (finished day 18) | Best played on the seventh day, very loudly. (Joshua 6:4) |
| `royalcloak` | Lydia’s purple | cloak | Storied | Wis +2 | Chest 8 (finished day 21) | From her own shop. She dealt in purple cloth. (Acts 16:14) |
| `scalemail` | Leviathan-scale mail | body | Wonder | Str +3 | Chest 9 (finished day 24) | Rows of scales, tightly sealed. Nobody asks how you got it. (Job 41:15) |
| `headscarf` | Desert headscarf | head | Everyday | End +1 | Chest 10 (finished day 27) | Shade you can fold up and put in a pocket. |
| `fox` * | Vineyard fox | companion | Storied | Wis +2 | Chest 11 (finished day 30) | A little fox. Keep it away from the grapes. (Song of Solomon 2:15) |
| `scroll` | The second scroll | off | Storied | Wis +2 | Chest 12 (finished day 33) | The king burned the first one. Jeremiah wrote it again, with more in it. (Jeremiah 36:32) |
| `starcloak` | Cloak of counted stars | cloak | Wonder | Wis +3 | Chest 13 (finished day 36) | Abraham was asked to count them. This has about forty. (Genesis 15:5) |
| `hood` | Night-watch hood | head | Storied | End +2 | Chest 14 (finished day 39) | For shepherds in fields at night. Look up now and then. (Luke 2:8) |
| `deerboots` * | Deer-foot boots | feet | Wonder | Str +3 | Chest 15 (finished day 42) | Good on cliffs. Quiet on stairs. (Habakkuk 3:19) |
| `slippers` | Palace slippers | feet | Storied | Cou +2 | Chest 16 (finished day 45) | Esther walked in without being called. (Esther 5:2) |
| `book` | One more book | off | Everyday | Wis +1 | Chest 17 (finished day 48) | There is no end to the making of them. (Ecclesiastes 12:12) |
| `crown` | Mordecai’s gold crown | head | Wonder | Cou +3 | Chest 18 (finished day 51) | Sackcloth in chapter 4. Gold by chapter 8. (Esther 8:15) |
| `lion` | Daniel’s lion | companion | Wonder | Cou +3 | Chest 19 (finished day 54) | Had every chance. Didn’t. (Daniel 6:22) |

**Treasures (riddles in section 4)**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `dove` | Noah’s dove | companion | Storied | End +2 | Riddle | Back by evening, with something green. (Genesis 8:11) |
| `fish` | The fish that paid the tax | companion | Storied | Wis +2 | Riddle | Contains one four-drachma coin. Exact change. (Matthew 17:27) |
| `axe` * | Floating axe | hand | Storied | Str +2 | Riddle | It was borrowed. Iron doesn’t usually float. (2 Kings 6:6) |
| `goliath` * | Goliath’s sword | hand | Wonder | Str +3 | Riddle | David said there was none like it. He’d know. (1 Samuel 21:9) |
| `dagger` * | Ehud’s hidden blade | hand | Storied | Cou +2 | Riddle | Strapped to his right thigh, under the cloak. He was left-handed. (Judges 3:16) |
| `mantle` * | Elijah’s cloak | cloak | Wonder | Cou +3 | Riddle | Picked up off the ground by someone who’d just lost his teacher. (2 Kings 2:13) |
| `troas` * | The cloak Paul left behind | cloak | Everyday | End +1 | Riddle | Left at Carpus’s house. He asks for his scrolls too. (2 Timothy 4:13) |
| `almond` * | Aaron’s flowering staff | hand | Wonder | Wis +3 | Riddle | Cut wood. It flowered overnight, and there were almonds. (Numbers 17:8) |
| `torchjar` * | Gideon’s jar | off | Storied | Cou +2 | Riddle | There’s a light inside. You have to break it. (Judges 7:16) |
| `orion` * | Orion’s belt | waist | Wonder | Str +3 | Riddle | Three stars. Please don’t loosen it. (Job 38:31) |
| `cord` * | Rahab’s scarlet cord | waist | Storied | Cou +2 | Riddle | Tied in a window, and a whole family was safe. (Joshua 2:18) |
| `veil` * | Moses’ veil | head | Storied | Wis +2 | Riddle | His face was shining, and he was the last to know. (Exodus 34:33) |
| `mites` * | Two small coins | off | Everyday | End +1 | Riddle | She gave more than everyone else. Jesus did the sums. (Mark 12:42) |
| `snowboots` * | Benaiah’s snow boots | feet | Storied | Cou +2 | Riddle | Snowy day. Pit. Lion. He went in anyway. (2 Samuel 23:20) |

**Deeds**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `laurel` | Wreath that wilts | head | Storied | End +2 | Finish any study | Athletes trained for one like it. Paul had his eye on one that lasts. (1 Corinthians 9:25) |
| `smock` | Simon’s fishing smock | body | Everyday | Wis +1 | Finish a whole sermon | Jesus once taught a crowd from this man’s boat. (Luke 5:3) |
| `jar` | The jar left at the well | off | Storied | Cou +2 | Finish all 6 practice conversations | She was in such a hurry to tell people that she forgot it. (John 4:28) |
| `wedding` | Robe for a feast | body | Wonder | End +3 | Finish a group plan | Best worn with friends. (Luke 15:22) |

**Easter eggs and seasons**

| id | Name | Slot | Tier | Lifts | Earned by | Line shown with it |
|---|---|---|---|---|---|---|
| `raven` | Elijah’s raven | companion | Wonder | End +3 | Tap your character 7 times | Delivers bread and meat, morning and evening. No tip needed. (1 Kings 17:6) |
| `lamp` | Lamp on its stand | hand | Storied | Wis +2 | Hold the lamp on Home while it’s lit | Nobody lights one to hide it under a jar. (Luke 8:16) |
| `beanie` | Christmas beanie | head | Everyday | End +1 | Open the app 24 December to 6 January | Knitted. Not strictly biblical, but there was a winter then too. |
| `lilies` * | Crown of field lilies | head | Storied | Wis +2 | Easter Sunday and the 49 days after it | Solomon in all his glory never had one of these. (Matthew 6:29) |

**Notes for the code**

- Owned items are worked out, not stored: `owned = start + gift(if av.made) + levels(level) + CHESTS.slice(0,av.o) + treasures(got) + deeds(got,read,ser,done)`.
- Chests due: `n = done ? Math.min(19, 1+Math.floor(done/3)) : 0`, where `done = Object.keys(S.done).length`. Waiting = `n - av.o`. The first chest comes on the first finished day, then one every third day. The 19th is at 54 finished days.
- The draft promised "always a new item" forever. That needs endless art. Say it plainly when it ends: "The storehouse is empty for now. New things get added." Later, a chest every seventh finished day can give a cloth colour for things already owned (12 colours, 84 more days, no new art).
- Shield of faith: true if two finished days have a gap of at least one day between them, or there are 30 finished days. **It turns the worst moment in any habit app, the broken streak, into the best piece of armour.** Its hint in the bag reads "For the day you come back."
- Wearing all six armour pieces: the banner light turns gold and the tag "the Armour-bearer" unlocks (1 Samuel 14:7).
- `src` meanings: a whole sermon = every part of one sermon in `S.ser`; a Bible book = every chapter in `S.read[b]`, books with 4 or more chapters.
- Christmas and Easter gifts come back every year. Anyone who misses the window simply gets it next year, and the bag says so. Work Easter out with the rule already in `day.js`.
- Holding the lamp needs `touch-action:manipulation`, a 1.2 second hold and a cancelled `contextmenu`, or iPhone shows its own menu.

## 4. The 14 treasures

None of these verses appears in For You's pool, the topics, the daily verses, or what someone is facing, so nobody gets one by accident while scrolling. They have to go looking in the Bible. (Mark 12 sits in one study's passage, but treasures only show in the reader, never inside a study.)

**How finding works.** In the Bible reader, stay on the verse for 1.2 seconds. A pearl of light surfaces beside the reference, about the size of a fingertip. Tap it. If you swipe on, it waits there for next time. It's a real button labelled "Something is hidden here". It works even for someone who hasn't seen the riddle yet.

**How riddles show.** Three at a time in the bag, in this order, so it's never a wall of text. Solve one and the next appears. A riddle that has been up for 7 days gets a **Hint** link that names the book. Most give way to one or two obvious words in the app's own Search (dove leaf, scarlet window, Orion); the others need a guess at the person.

| # | id | Verse | What it says (BSB, shortened) | Riddle | Hint | Item |
|---|---|---|---|---|---|---|
| 1 | `dove` | `GEN.8.11` | "the dove returned to him in the evening with a freshly plucked olive leaf" | Sent out three times. The second time, she came home with something green. | Genesis | Noah's dove |
| 2 | `mites` | `MRK.12.42` | "one poor widow came and put in two small copper coins" | The biggest gift in the temple that day was also the smallest. | Mark | Two small coins |
| 3 | `goliath` | `1SA.21.9` | "The sword of Goliath the Philistine ... is here; it is wrapped in a cloth behind the ephod" | A priest kept a giant's sword wrapped in a cloth. "There is none like it," said the one who took it. | 1 Samuel | Goliath's sword |
| 4 | `fish` | `MAT.17.27` | "When you open its mouth, you will find a four-drachma coin" | Peter owed tax. The money was swimming. | Matthew | The fish that paid the tax |
| 5 | `cord` | `JOS.2.18` | "you have tied this scarlet cord in the window" | The wall fell. One window had something scarlet tied in it. | Joshua | Rahab's scarlet cord |
| 6 | `axe` | `2KI.6.6` | "the man of God cut a stick, threw it there, and made the iron float" | It was borrowed, it was iron, and it was at the bottom of the river. Then it wasn't. | 2 Kings | Floating axe |
| 7 | `mantle` | `2KI.2.13` | "Elisha also picked up the cloak that had fallen from Elijah" | A whirlwind took the teacher. This was left on the ground for the student. | 2 Kings | Elijah's cloak |
| 8 | `torchjar` | `JDG.7.16` | "a ram's horn in one hand and a large jar in the other, containing a torch" | Three hundred men hid their light inside the crockery. | Judges | Gideon's jar |
| 9 | `veil` | `EXO.34.29` | "he was unaware that his face had become radiant" | He came down the mountain shining, and nobody had told him. | Exodus | Moses' veil |
| 10 | `dagger` | `JDG.3.16` | "a double-edged sword a cubit long. He strapped it to his right thigh under his cloak" | A left-handed man went to pay the king. He had something under his cloak. | Judges | Ehud's hidden blade |
| 11 | `troas` | `2TI.4.13` | "bring the cloak that I left with Carpus at Troas, and my scrolls" | Winter was coming, he was in prison, and his cloak was at Carpus's house. | 2 Timothy | The cloak Paul left behind |
| 12 | `almond` | `NUM.17.8` | "Aaron's staff ... had sprouted, put forth buds, blossomed, and produced almonds" | Twelve sticks were left in a tent overnight. By morning one of them had almonds on it. | Numbers | Aaron's flowering staff |
| 13 | `snowboots` | `2SA.23.20` | "on a snowy day he went down into a pit and killed a lion" | Snow, a pit, and a lion at the bottom. Most people would go home. | 2 Samuel | Benaiah's snow boots |
| 14 | `orion` | `JOB.38.31` | "Can you bind the chains of the Pleiades or loosen the belt of Orion?" | God asked Job whether he could undo it. Look up on a winter night: it's still fastened. | Job | Orion's belt |

`1CH.11.22` tells the Benaiah story in the same words, so let it count for `snowboots` too. Finding all 14 gives the tag "the Seeker" (Matthew 13:44).

Give each find its reason to stay: after the item lands, the second line is a quiet link, **Read the story**, which goes to the start of that chapter. The reward for the treasure is the chapter.

### Easter eggs

| Egg | How | What happens |
|---|---|---|
| Elijah's raven | Tap your character 7 times (like Naaman in the Jordan, 2 Kings 5:10) | Every tap makes a small hop and a ripple. On the 7th a raven swoops in, drops a loaf, and stays. After that, 7 taps makes it bring bread again |
| The lamp | Hold the lamp at the top of Home for 1.2 seconds once today is done | The flame grows, lights the whole greeting, and leaves you a lamp |
| Christmas | Open the app 24 December to 6 January | A wrapped parcel floats on your lake. A bobble hat. It launches this week if this ships in time |
| Easter | Open the app from Easter Sunday through the 49 days after | Lilies have grown by your character's feet. Tap one |

No clue is given for the raven or the lamp. After one friend in a group finds one, others will see it on their card and ask. That's how secrets should travel.

## 5. Attributes

Four numbers from 1 to 20 that describe **what you actually did**, plus a small bonus from what you're wearing. They never go down, and they do nothing to the app. Shown as `6 +3`: yours first, gear second, so it's always clear which part is you.

`stat(p,k) = Math.min(20, 1 + Math.floor(Math.sqrt(p/k)))`

| Attribute | Points `p` | `k` | After 30 active days, normal user | The line under it | Tag at 10 |
|---|---|---|---|---|---|
| **Strength** (the Word in you) | devotionals + chapters finished | 1.5 | 5 | "30 devotionals, 0 chapters" | the Mighty |
| **Wisdom** (what you've understood) | quizzes right + plan days + 2 x sermon parts | 1.5 | 6 | "15 questions right, 30 plan days" | the Berean (Acts 17:11) |
| **Courage** (stepping out) | 3 x practice conversations + share-plan days + treasures + 2 x times you came back after missing a day (count 10 at most) | 0.25 | 8 with 2 conversations, 2 returns and 4 treasures | "2 conversations, came back twice" | the Bold (Proverbs 28:1) |
| **Endurance** (still here) | finished days | 1 | 6 | "30 days finished, all time" | the Steadfast |

Why it feels meaningful:

- **The line is the point.** Tap an attribute and it reads your own story back to you. The number is only a label for it.
- **Endurance counts all your days, not your streak.** Someone who reads twice a week for two years beats someone who managed 40 in a row and quit.
- **Courage pays for coming back.** Proverbs 24:16: the righteous fall seven times and get up.
- They make outfits a choice. Boots of readiness or deer-foot boots? Courage or Strength?
- Your highest attribute tints your reflection in the lake: gold for Strength, blue for Wisdom, coral for Courage, green for Endurance. The character looks the same; the water knows.

**Tags** (wear one, shown after the title, like "Scribe, the Berean"): the Mighty, the Berean, the Bold, the Steadfast, the Armour-bearer (all six pieces), the Seeker (14 treasures), the Raven-fed (the raven), the Returned (shield of faith), the Loyal (a group plan finished). Nine is enough.

## 6. Reward moments

**The rule: nothing appears over a verse unless the reader's own finger caused it, and nothing ever has to be closed.**

| Moment | Where | What you see | How long |
|---|---|---|---|
| Small XP (quiz, story, chapter) | On the thing you tapped, or at the bottom edge for a chapter | A pearl with "+10" rises 40px from the answer and melts. No panel, no sound | 0.9 s |
| Devotional | The "That's today" screen | One line under the tick: a small water bar filling, "+30" | 0.8 s fill, stays with the screen |
| Plan day | The existing toast | The same toast with a pearl | As now |
| Treasure | On the verse, after you tap the pearl | The verse dims to 60%. The item floats up from the water with a soft ring of light, its name and one line under it, then sinks towards the bottom bar | 2.6 s, or a swipe or tap ends it at once |
| Level up | **Never on the spot.** Waits for the next visit to Home or your page | Home: a gold ring runs once round your face button. Your page: the bar brims over, a ripple crosses the lake, the new title fades in | 0.6 s ring, 1.8 s on the page |
| Chest | Only on your page, only when you tap it | Bob, squash, lid springs open, warm light, the item arcs out with a little overshoot and lands. Then it is worn if that spot is empty | 2.2 s, tap to skip |
| New item waiting | Your face button | One small gold dot. No number | Until you look |
| Easter egg | Where you found it | The egg's own little scene | up to 3 s |

**Never interrupting reading, in code terms**

- One queue, `cheer(kind,data)`. It may play only the row that belongs to the current place. Everything else waits for Home or your page. Ten waiting events become one line: "While you read: level 6, one chest."
- The treasure layer is `pointer-events:none`, takes no focus, and is announced through the existing `#toast` status region.
- Nothing plays in the devotional before "That's today", while something is being read aloud, or during a sermon.
- **Quiet studies.** Finishing a day of any study about what someone is facing (any id in `NEEDS`) earns its XP in silence. No pearl, no sparkle. Nobody should see "+20" after a day about losing their husband.
- The devotional's XP belongs to the devotional. Show it on the screen after Amen, never on the Amen button.

**The feel** (the owner's "bubbly, smooth, not chunky")

- Everything arrives like something surfacing in water: rise, slight overshoot, settle. `cubic-bezier(.2,1.3,.4,1)`, 260 to 420 ms. Leaving is quicker: 180 ms.
- Animate only `transform` and `opacity`. One animated layer at a time on a phone.
- Rounded shapes, 20 to 26px corners like the cards on Home, no hard outlines, no pixel frames, no wood or parchment panels, no shouting capitals.
- Soft glows from gradients. At most 9 particles, reusing `.fleck`.
- One 12 ms vibration for a treasure or chest. No sound of its own; if music is on, let it carry on.
- Reduced motion: everything becomes a 150 ms fade.

## 7. Screens: two of your own, one of a friend's

No new tab and no new button on Home. The round button with your initial becomes your character's face, with the goal ring still round it, and opens the page it already opens ("You").

### Screen 1: You (replaces the green streak panel at the top of the existing page)

```
+----------------------------------+
|  [painted scene = your banner]   |   about 46% of the height
|                                  |
|            (character)     (chest, only if one is due)
|   ~~~~~~~~~ still water ~~~~~~~~ |
|            (reflection)          |
|  Maya                            |
|  Scribe, the Berean              |
|  Level 11  [====water====    ]   |   "240 to level 12"
+----------------------------------+
   S M T W T F S      6 days in a row
   Str 5+3  Wis 6+2  Cou 8+1  End 6+1
   [        Open your bag        ]
   About you / Saved / Plans / ... (as now)
```

- The character stands at the water's edge with a real mirrored reflection. It's the app's name as a picture, and nobody else has it. A flipped copy of the SVG at 25% opacity with a soft wave is enough.
- Tap the character: it hops and a ripple spreads. Tap an attribute: its line appears underneath.
- One main button. That's all.

### Screen 2: Your bag

- At the top, a small live character (about 150px) that stays in view while you scroll, so putting something on shows at once.
- **Things**: a grid, 4 across, of round soft bubbles, newest first. Tap to put on, tap again to take off. The name, its one line and its verse appear under the character. The verse is a link to the passage.
- **Not found yet**: only the next 3 armour pieces and the next level's tool, as pale shapes with their hint ("For the day you come back"). Not 40 grey boxes; a wall of locks feels like a shop.
- **Riddles**: three cards.
- **Your look**: chips for title, tag and banner, then **Change how you look**, which opens the swatches in the same place.
- A quiet last line: "27 of 60 found".

### Screen 3: A friend

Opened by tapping their name or face in a group. Details in section 8.

The chest and the character maker are moments on Screen 1, not screens.

**Settings** gets one switch: "Levels and treasures". Off means the round button shows the initial again, the page shows the streak panel, and nothing glints or floats. Earned things are kept. Some people will want their Bible without a lion in it, and they're not wrong.

## 8. What friends see

**In the group list:** the friend's face in a small round frame, where the daily tick ring already is, so the list becomes people rather than rows. Name, then title in grey.

**On their card:** their banner with the character and its reflection, name, title and tag, level, the four attributes, up to 6 favourite or newest items as bubbles, and "Found 27 of 60, 4 of 14 treasures". Tapping an item you don't have shows its name and line but **not how to find it**. For a treasure it says "Hidden somewhere in the Bible." Ask them.

Two buttons, both existing actions: **Encourage** and **Read (their passage)**.

**Never shown:** XP totals, XP this week, who is ahead, which study or plan, quiz mistakes, what they're facing, missed days. No ranking of any kind. No trading and no gifts in the first version.

**What is stored.** `profiles.card` already exists (2,000 bytes at most). Write it when it changes, from `activity()`:

```js
{v:1,l:11,t:11,g:'berean',b:'night',k:{skin:'amber',hair:'curly',hairColor:'black',eyes:'brown',beard:'none'},
 w:{head:'headscarf',body:'scribe',hand:'staff',companion:'lamb'},s:[5,6,8,6],n:27,f:4,i:['axe','fox','coat','sling','veil','lamb']}
```

**Three things to get right**

1. **Hidden must mean hidden.** The `see` policy on `profiles` lets anyone in the same group read the whole row, card included, even if that person turned sharing off or blocked them. Level and items give away how much someone reads. So: store `null` when sharing is off, and in the next SQL update take `card` out of the general select and return it from a function that checks `app.visible()`, like `group_status` does.
2. **Treat a friend's card as untrusted.** Look up every id in our own tables, clamp every number, drop anything unknown. Never put a card value into HTML or a class name directly.
3. **It can be faked** by someone technical, and that's fine. Nothing depends on it. Don't build defences.

## 9. What I'd change or cut from the draft

| Draft | Decision | Why |
|---|---|---|
| Armour of God unlocked by level | **Changed to deeds, and the helmet is a free first gift** | Paul says take up and put on, not grind. Belt of truth from getting true things right, shoes from practising good news, the sword that is the Word of God from finishing a book. And salvation can't be the prize for 1,000 XP |
| Study names as earned keys | **Cut** | They'd put someone's grief or divorce in the online account. Date keys do the same job |
| Level curve 25(L-1)(L+2) | **Changed to 15(L-1)(L+1)** | Level 2 in the first sitting, level 20 in five months rather than nine |
| Nothing for reading a chapter | **Added, 20, once a day** | It's a Bible app |
| Plan day 20, unlimited | **Once a day** | Studies hold over 250 days. Nobody should race through "Five days of grief" for points |
| Chest every third day, for ever | **First day, then every third, ends at 19** | The first one should come in the first sitting, and endless new items can't be kept |
| Level rewards are titles only | **Title, then the tool of that job** | Every level gives something you can see |
| 9 titles | **13**, one for each odd level to 19, then 20, 25 and 30 | Room for a year |
| Inventory with visible slots | **Cut the slot screen** | Tap to wear. Saves a screen and a dozen buttons |
| Rarity words | **Cut** | Tiers only decide how much a thing glows |
| Christmas Day only | **24 December to 6 January** | A one-day window punishes people for having Christmas |
| Streak panel | **Merged** into the character page | One picture of you, not two |
| Leaderboards, trading, currency, energy, quests list, daily login bonus, double XP, push notices about chests | **Never** | Each one makes people open the app for the app |

**The one worry worth keeping in mind:** rewards can crowd out the reason someone started. The signs would be devotionals finished in under a minute, or chapters finished by jumping to the last verse. If that happens in your group, lower the XP and keep the chests. Don't add checks.

## 10. Build order

1. **Rules with no pictures:** `app/game.js` as pure functions (`xp`, `level`, `stats`, `owned`, `chestsDue`, `titles`, `card`), plus `got` and `av` in clean, pack, merge and wipe, plus the one-time fill for people already using the app.
2. **You page and bag** with the 41 items already drawn, the character maker, chests, helmet gift, the beanie. This is a complete, fun release, and it could be out for Christmas. Swap undrawn items out of the level list for now rather than showing gaps.
3. **Treasures and riddles**, the 12 new drawings they need, the raven and the lamp.
4. **Friends' cards**, with the SQL update.
5. Wings, the last level tools, Easter, cloth colours.

**Tests that matter**

- Merging two phones that both did today's devotional gives 30 XP, not 60.
- No key in `pack(S).got` contains any id from `NEEDS`, after finishing a day of every study.
- `level(xp)` never goes down after any merge.
- Chests waiting is never negative and never more than 19.
- Every item reference and every treasure verse passes the app's `valid()`.
- A card with junk in every field renders a plain default character.
- With reduced motion on, no animation runs longer than 150 ms.
- With the switch off, no RPG element is in the page.

