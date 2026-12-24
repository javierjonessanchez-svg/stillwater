# Story mode: The Road
Plan of 23 December 2026. **Words and grey sketches only. No art, animation or game code until the owner approves this and the PC with the graphics card runs.** Builds on the Journey tab (`road.js`), `two-styles.md` and `saga-journey.md`.

**Owner's words:** gear and "everything we're creating give stats", "story mode levels enemies and bosses", "the main story following the bible and the enemies have to do with them", "a small like world map kind of like Mario or dokkan battle", "super attacks that are great high quality animations, which can be based on the weapon, boss or character and stats".

**In one line:** you read a chapter, walk into that place on the map, and fight what stood against God's people there, with the Word as your strike and your gear in your hand.

**What changes from `two-styles.md` section 5:** that plan had Trials only, no enemies. The owner wants enemies and bosses. This plan keeps the best of Trials (knowing the verse makes the hit) and puts it in a real fight.

## 1. Limits that make it safe to love
1. **Reading opens it.** A level opens when its chapter has been read. No energy, timers or waiting.
2. **What the Bible says happened, happens.** You stand beside the hero. David's stone brings Goliath down, never your sword.
3. **God is never a character, a move or a power you own.** He gives the victory, and the last words of a boss level are always His Word, quoted exactly.
4. **Your own enemies are Shades:** Fear, Pride, Doubt, Despair, Greed, Lies. Ink and smoke in the shape of a beast. Not demons, no names from the occult, and labelled "ours, not from the Bible" the first time.
5. **People in the Bible aren't cannon fodder.** Armies are never something you cut down. Ephesians 6:12 is why.
6. **No fights** in the garden before the fall, at Sinai, at Jesus' birth, teaching, cross and resurrection, or in Revelation. Those levels are walked and read.
7. **Losing costs nothing,** and each new try is easier. Nothing is sold. Never better chest odds. Friends are never ranked.
8. **No blood.** Shades break into ink and light. Goliath falls behind dust.
9. **A fight is 1 to 2 minutes** and ends by itself. No "next battle" button starts anything on its own.

## 2. The loop
Read the chapter (4 min) → its place on the road lights → scene (20 s) → fight (90 s) → the verse, a keepsake, back to the road.
A new level needs a new chapter, so the fun always points back to the Bible.

## 3. The map
One tall painting, garden at the bottom, city of light at the top: the road that `saga-journey.md` section 4 already plans. 16 regions, the 16 stops in `STORY`. No second map.
- Your character stands on the newest open place. Tap a place and they walk there along the path (under 0.8 s, skippable).
- **Four kinds of place, different by shape:** small stone = scene, crossed path = fight, tent = rest and a gift, gate = boss.
- Fog over what hasn't been read. Fog says which chapter lifts it, in a few words.
- Finished places keep one lit thing: an altar on Moriah, a sling hung at Elah.
- Cozy: the same path as a picture-book trail, round stones.

## 4. A fight
Upright phone. Top half: enemy and your character in the scene. Bottom half: the word stones.
1. **The verse is broken into 4 to 6 stones,** shuffled. Tap them in order. No countdown.
2. In order without a slip: **a clean strike,** 1.5 times. With a slip: a normal strike. You always hit.
3. The enemy answers. You **stand**: pick the one of two lines that is really in the chapter. Right halves the blow. Wrong shows the true line.
4. Strikes fill the lamp. Full lamp: your **super**, by a big tap.
5. Three phases for a boss. Its taunt is a real line or a plain lie, and the answer is a verse.

Verses come from the level's own chapter, whole and in the BSB, never cut so the meaning changes. A verse used in a fight joins the review list, so the game teaches it by heart.

**Never as stones:** words of the crucifixion, laments, or a verse from someone's private topics.

## 5. Stats: one set of six
Today there are two sets: four on the Levels page (`stats()`), six hidden from the tree (`powers()`). In fights they add up into one, and the Levels page later shows the same six.

| Stat | Comes from | In a fight |
|---|---|---|
| Strength | devotionals, chapters, Courage and Perseverance limbs, weapons | harder strikes |
| Wisdom | quizzes, plans, sermons, Wisdom and Knowledge limbs | sometimes the first stone is already placed |
| Courage | practice talks, treasures, coming back, Courage limb | the lamp fills faster |
| Endurance | finished days, Perseverance limb, armour | blows hurt less |
| Focus | Knowledge and Self-control limbs, head pieces | a wrong line in "stand" fades more often |
| Heart | Kindness limb, companions | you get up once from near defeat |

**Gear.** Each piece lifts one stat: common 1, rare 2, epic 3, legendary 4, ultra 5. Weapon: Strength. Body: Endurance. Head: Focus. Cloak: Courage. Feet: Courage. Other hand: Wisdom. Belt: Endurance. Companion: Heart. An item may override this.
- The **Armour of God** is given to everyone on day one, so it is strong for everyone and never upgrades.
- Clothes you like but aren't strong: "wear the look, keep the stats" switch. Nobody should be ugly to win.
- The stats describe the character in the game, not the person. Say so once.

**Formula** (`g(s) = s / (s + 40)`, so more always helps and nothing explodes)
strike = 10 × 1.5 if clean × (1 + g(Strength)). Super = 3.5 × a strike. Lamp = 34 clean or 20, × (1 + g(Courage) / 2), of 100. Blow taken × (1 − g(Endurance) / 2). Enemy = 62 + 4 × region, boss × 1.7. Each lost try takes 15% off the enemy.

**Tried in a simulation, 6,000 fights each:**
| Player | Region 1 | Region 8 | Region 8 boss | Region 16 strength boss |
|---|---|---|---|---|
| First week, half the verses clean | 100%, 4 turns | 100%, 5 turns | 15%, third try 68% | 0% |
| Two months, half clean | 100% | 100%, 4 turns | 95%, 7 turns | 9%, third try 50% |
| Two months, most clean | 100% | 100%, 3 turns | 100%, 6 turns | 37%, third try 86% |
| A year | 100% | 100% | 100%, 6 turns | 100%, 6 to 7 turns |

So gear and growth matter, and knowing the verse matters about as much. Change after this: ordinary fights end after about one super, which is right. The early boss wall for a new player is too hard, so a fourth try brings the region's hero in to finish beside you.

## 6. The sixteen regions
Every event keeps its reference. "Shade" is ours.

| # | Region | Levels | What you face | Ends with |
|---|---|---|---|---|
| 1 | In the beginning | the garden (walk), the question, the way out | Shade of **Lies**, built from Genesis 3:4 "You will not surely die" | the promise in Genesis 3:15 |
| 2 | The flood | building, the animals, rain, the dove | **the Storm**, held off while the ark is sealed | Genesis 8:1 "But God remembered Noah" |
| 3 | Abraham | leaving, the stars, Moriah (walk) | Shade of **Doubt**, one star out at a time | Genesis 22:14 |
| 4 | Joseph | the pit, the prison, the brothers | Shade of **Bitterness**. It shrinks when you forgive, not when you hit | Genesis 50:20 |
| 5 | Out of Egypt | the bush (walk), the plagues (read), the sea | **no fight at the sea.** The lamp is full and the button says "Be still" | Exodus 14:14 |
| 6 | The mountain | walked, not fought. The golden calf is a choice, not a boss | none | Exodus 34:6 |
| 7 | Into the land | the river, the walk round, the shout | **the Wall** of Jericho: six quiet turns, then one shout | Joshua 6:20 |
| 8 | A shepherd becomes king | section 7 | lion, bear, **Goliath** | 1 Samuel 17:47 |
| 9 | Elijah | the brook, Carmel, the broom tree, the whisper | Shade of **Despair**. Food and sleep heal, as in 1 Kings 19:5. On Carmel you carry water; God sends the fire | 1 Kings 19:12 |
| 10 | Far from home | the king's table, the furnace, the lions | **the Den**: stand still all night. No strike button | Daniel 6:22 |
| 11 | Home again | the first stones, the mockers, the finished wall | **Mockery**: build with one hand, guard with the other | Nehemiah 4:14 |
| 12 | Jesus is born | the road, the field, the stable (walk) | none | Luke 2:11 |
| 13 | Jesus teaches and heals | the hill, the storm, the lost son | none. In the storm you can only wake Him, and He speaks | Mark 4:39 |
| 14 | The cross and the empty tomb | walked in silence, no music, no points | none | John 20 |
| 15 | Good news for everyone | the upper room, Damascus road, the prison | Shade of **Fear**, broken by singing at midnight | Acts 16:25 |
| 16 | All things new | the last walk, everyone you met on the road | none | Revelation 21:4 |

About 55 levels. Eight regions have a fight that matters. **Later extras:** Gideon's jars, Ruth's field, Jonah, Esther, Paul's shipwreck.

## 7. Region 8 in full: the one to build first
Opens with 1 Samuel 16 and 17. Backgrounds: fold, wheat, valley of Elah. Guide: David, about your age, funny, unafraid.

| Level | What happens | You learn |
|---|---|---|
| 1. The youngest (scene) | Seven brothers pass. The eighth is out with the sheep | 16:7 |
| 2. Night watch (fight) | Shade of Fear circles the fold | stones and strikes |
| 3. The lion (fight) | It takes a lamb. You block its way; David gets the lamb back (17:34-35) | stand |
| 4. The bear (fight) | Heavier, slower, hits hard | the super |
| 5. Forty days (scene) | You hear Goliath morning and evening (17:16). Men twice your size step back | |
| 6. Borrowed armour (rest) | Saul's armour is heavy: try it, every stat drops, take it off (17:38-39). **Gift: the Shepherd's sling** | gear has to be yours |
| 7. Goliath (boss) | below | |

**The boss.** You don't trade blows with Goliath. You break the dread around him, so David can run.
- **Phase 1, the voice.** Taunt: 17:10. The Shade behind him is taller than he is. Your verse: 17:37.
- **Phase 2, the bronze.** Helmet, mail, spear and shield bearer (17:5-7). Clean strikes knock the light off the bronze piece by piece.
- **Phase 3, the run.** 17:45. The last stones spell "for the battle is the LORD's". The button is David's, not yours.
- **David's super,** then dust, silence, and 17:47 on a plain page. No cheering over the body.
- Keepsake: one smooth stone with your name and the date.

**Lines (ours, labelled):** Night watch, David: "They always come from the dark side. Count the sheep. Then count them again." Armour, you: "It's the king's own." David: "It's the king's own size." Before the boss, David: "God took care of the lion. He took care of the bear. You're holding my bag."

## 8. Super attacks
**What makes Dokkan's feel big,** as a shape we can learn from without copying: still, then a promise, then speed, then one hit held too long, then quiet. Camera and light do most of it; the drawings are few.

**Every super, 4 to 6 seconds:** 0.0 world dims, name of the move · 0.6 the pose, close on hands or eyes · 1.4 gathering, everything pulled inward · 2.4 release, camera outruns the strike · 3.0 **the hit**: 2 or 3 ink frames, one frame of nothing · 3.3 the world answers: water, dust, light · 4.5 the verse line, small. The first time plays in full. After that 1.5 seconds, hold for all of it. Always skippable.

| Super | From | Idea |
|---|---|---|
| **Smooth Stone** (David) | region 8 | sling turns, the sound drops to one note, the stone passes the camera, ripples run through the ground like still water |
| **Living Word** (Sword of the Spirit) | Ephesians 6:17 | the blade draws no light of its own: the words you just laid rise off the stones and run down the steel |
| **Be Still** (any, high Heart) | Exodus 14:14 | the reverse: no strike. The storm of ink stops in the air and falls as rain |
| Watchman's Torch | torch | darkness is cut open like cloth |
| Jericho Horn | horn | one breath, a ring crosses the ground, the wall answers late |
| Floating Axe | axe | thrown under water, comes up through the enemy |
| Goliath's Shadow (boss) | 17:4-7 | the sun goes behind him; the frame can't hold him |
| Den of Night (boss) | Daniel 6 | only eyes, coming closer, then lying down |

**Weapon chooses the super. Highest stat changes the finish:** Strength cracks the ground, Wisdom draws the strike in ink lines, Courage adds a second beat, Endurance is slow and heavy, Focus is one thin perfect line, Heart leaves light behind. Tier changes the light. So 8 supers feel like 48 without 48 films.
Names never use God's name as a spell. Never drawn: halos, wings, crosses of light, God's hand.

## 9. Sound
One low drum, wind, wood, strings. The hit is mostly silence. Off with the app's sound. Two short buzzes at most in a super.

## 10. What can be done where
| Cloud, now (after a yes) | PC with the graphics card |
|---|---|
| All rules, stats, balance and tests | Anime character in stance, attack, hurt, victory |
| Levels as data, dialogue, verse checks | Shades, lion, bear, Goliath |
| The road working, with today's scenes | The painted road and Elah |
| Fight screen in grey, playable, hidden behind the preview switch | Supers: key drawings, in-betweens, ink frames, sound |
| Super **timing** with plain shapes and code light | Final supers as short films |
| Checks on small and slow phones | Upscaling, colour, one-look training |

**Why supers wait:** anime people drawn here by code look cut out and stuck on, which the owner has turned down before. The pay-per-use video tools could do it from here but cost credits and can't keep one character the same across eight films without a style trained on our own drawings.

## 11. Order
| Step | What | Where | Who decides |
|---|---|---|---|
| 1 | This plan | | owner |
| 2 | Night watch playable in grey: is it fun with no art? | cloud | owner, on their phone |
| 3 | All of region 8 in grey, balance, words read by a mature Christian | cloud | owner + reader |
| 4 | One still: David and your character facing Goliath | PC | owner |
| 5 | Smooth Stone, 5 seconds | PC | owner |
| 6 | Region 8 finished, shown to one friend | both | owner |
| 7 | Regions one at a time, in Bible order | both | |

**If step 2 isn't fun, stop and change the fight, not the art.**

## 12. Size and speed
A super at most 3 MB, a region's pictures 1.5 MB, loaded when the region opens, never in the first download. No more than 3 flashes a second. Reduced motion: still pictures and the verse.

## 13. Tests that matter
- Every quote equals the BSB, and every level's chapter is in `STORY`.
- Stones rebuild the exact verse, including punctuation.
- No level can be opened without its chapter, and none can be lost after.
- Stats never go down after a merge of two phones.
- Nothing from a private topic can become a stone or a review card.
- The fourth try can always be won.

## 14. For the owner
| Question | Suggestion |
|---|---|
| Do Shades as our own enemies feel right? | yes, ask a pastor too |
| May David, not you, bring Goliath down? | yes: otherwise we change the Bible |
| Goliath first? | yes |
| Do the four numbers on the Levels page become these six? | when fights arrive |
