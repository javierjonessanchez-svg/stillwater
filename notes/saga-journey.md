# Saga: the Journey tab
Plan of 23 December 2026. **Words only. Nothing here is drawn, built or animated until the owner's PC with the graphics card is running.** Cozy's Journey tab is approved ("it looks nice") and stays as it is. General rules for both styles: `two-styles.md`. Tools and studio steps: `art/gpu/PLAN.md` on the `art` branch.

**Owner's words:** "For the more anime looking one I'd like the tree to be like Yggdrasil or similar, with detail, realistic feel and textures. But don't really build or animate anything for the other theme till we're locally running on the PC."

**In one line:** Cozy has a small tree you look after. Saga has a tree so big that you stand at its foot and look up.

## 1. The Great Tree
### Where it comes from
Yggdrasil is the world tree of Norse myth, with its own gods, a serpent at the root and runes. We take the **size and awe**, never the myth. The Bible has its own great trees, and ours is drawn from them:

| Passage | What we draw |
|---|---|
| Revelation 22:1-2 | a tree by the river of the water of life, its leaves for healing |
| Ezekiel 47:12 | leaves that don't wither, fed by water flowing from the sanctuary |
| Psalm 1:3, Jeremiah 17:8 | roots reaching into a stream |
| Matthew 13:31-32 | grown from the smallest seed, birds in its branches |
| Ezekiel 31:3-9 | the scale: cloud height, deep waters, animals in the shade |

- Name in the app: **the Great Tree**. Never "Yggdrasil", "world tree" or "Tree of Life" as if ours were the one in Revelation.
- **Not drawn:** runes, serpents, dragons, an eagle on top, other worlds hanging in the branches, a face in the bark, a figure in the light.
- Ezekiel 31 and Daniel 4 also have great trees that were cut down for pride. Use them for how big, never as praise for the reader.

### Five rounds
| Round | Idea | What was wrong | What we kept |
|---|---|---|---|
| 1 | Today's tree with sharper lines | still a diagram, no awe | the same 23 steps and places to tap |
| 2 | A tree you fly around in 3D | heavy on phones, slow to make, hard to tap | depth: near roots, far crown |
| 3 | A new painting for every step (23) | the tree would change shape each time | one tree that never changes shape |
| 4 | One painting with glowing dots on top | dots look stuck on, the thing the owner turned down in the water film | light has to come from inside the wood |
| 5 | **Chosen:** one tree painted twice, asleep and awake, and each branch wakes on its own | the two paintings must match exactly (section 6) | |

### What you see
Phone, upright, 393 wide. From the bottom up:
1. **Water.** Black, still, with the tree's light on it. A thin mist. It ends in one flat colour for the phone's edge.
2. **Roots.** As thick as houses, arching out of the water, wet at the waterline. In the middle a small warm hollow: **Faith**, the one light that is always on.
3. **You, very small.** A lone traveller on a root with their back to us, about 3% of the picture's height. This is what makes the tree huge. In the first version it is a cloaked figure and part of the painting, the same for everyone. Not your own character: drawn that small, they wouldn't look like you.
4. **Trunk.** Several trunks grown together and twisted upward, leaning a little so it isn't a pillar.
5. **Six great limbs,** each its own place (below).
6. **Crown.** Lost in cloud, with one opening of gold light: **Love**.

**Scale tricks, all needed:** the tiny figure, birds as specks, haze that grows with distance, moss that looks like forest, the crown running off the top.

### Texture (the "realistic feel")
| Part | Detail |
|---|---|
| Bark | deep plates and cracks, like old olive and cedar together. Sharp near the roots, softer higher up |
| Roots | polished where water touches, silt lines, small ferns |
| Moss | on the damp side only, thick at the forks |
| Leaves | clusters with a clear edge, single leaves only close to us |
| Light inside | in the cracks of the bark, like embers under ash. **Never neon lines on top** |
| Air | dust and mist in the light, stronger towards the crown |

**Realistic paint, anime light:** real materials, but simple clear shapes, one strong light and clean edges, as in the backgrounds of a big anime film. Not a photo. Not a flat cartoon.

**Colours:** charcoal and black, bronze bark, ember gold. No navy. Each limb adds its one colour only when it is awake.

### The six limbs
Each is a place, so you know it without its label. A sleeping limb is bare and grey, with its things still there and dark.

| Limb | Colour | Bark and leaves | What lives on it | When awake |
|---|---|---|---|---|
| Wisdom | gold | smooth, old, olive leaves | small oil lamps hanging in the forks | lamps burn |
| Knowledge | blue | pale, peeling in sheets like scroll | niches with scrolls, a patch of open stars | scroll edges glow, stars show |
| Courage | red | scarred, healed over, oak-like | a worn shield grown into the wood, wind | red leaves, sparks lift off |
| Perseverance | green | wind-bent, roped with roots, cedar needles | an anchor caught in a fork, rain on one side | rain stops, needles shine |
| Self-control | violet | straight, clean, evenly spaced twigs | a small stone gate built around the limb | gate lamp is lit |
| Kindness | rose | low and wide, almond blossom | nests, a clay jar pouring water | blossom opens, birds come back |
| **Love** (crown) | white gold | all six kinds of leaf together | nothing: only light | the light reaches down the trunk to the water |

Colours are the ones each branch already has in `road.js`. Take the exact values from there.

### How a step looks
A step is a **knot in the wood**, not a badge on top of it.

| State | Look | Also shown by |
|---|---|---|
| Not yet | a closed knot, dark | nothing |
| Its turn | closed, a thin line of light in one crack | a thin ring around it |
| You have its coin | light breathing slowly behind the knot | the ring is thicker, and the main button says so |
| Open | open like a small lantern, lit from inside | the branch symbol inside, in black |

The difference must also show in shape, not only colour, for people who don't see colours well. The label and the 44-point tap area are normal app text and buttons over the painting, so they stay sharp and can be read aloud.

### Growing with you
The tree's shape never changes, so nothing looks lost. The light does:
| Steps open | The whole picture |
|---|---|
| 0 | night, only Faith's hollow and its reflection |
| 1 to 6 | first limbs wake, mist thins |
| 7 to 14 | light reaches the trunk, birds appear |
| 15 to 22 | dawn behind the crown |
| 23 | the crown opens. Full gold. The quietest picture, not the loudest |

## 2. Using a coin: the one big moment
About 2.4 seconds, a tap skips it. It plays once per step, so it can afford to be big.

| Time | What happens | Feel |
|---|---|---|
| 0.0 | the coin rises from the button, slowly turning | quiet, everything else dims |
| 0.5 | it touches the knot. **Nothing** for a beat | held breath |
| 0.7 | the knot cracks, one bright frame, a short buzz | impact |
| 0.8 | light runs down the limb to the trunk and into the water | speed |
| 1.4 | the limb wakes: leaves, lamps, birds | release |
| 2.0 | the clue's passage fades in over the dimmed tree | the point of it all |

- One flash only. With reduced motion on: a plain fade from asleep to awake.
- Closing a whole limb gets the same moment with the camera pulled back, not a longer film.
- **The verse is the reward.** The passage is the last thing on the screen, not the sparks.

## 3. Coins
Same coins, drawn as struck metal instead of toys.
- Old hammered bronze, uneven edge, one worn side. The branch symbol pressed in, its colour as enamel in the grooves.
- No emperor's head, no real currency, no Hebrew or Greek letters unless someone who reads them has checked it.
- Turning up: the page dims, the coin lands on dark stone with one spin and settles. Under 1.2 s. The words stay the same as Cozy's.

## 4. The rest of the tab
| Part | Cozy (now) | Saga |
|---|---|---|
| Top of the tab | toy character in its scene | full-height figure at the foot of the Great Tree, which shows how much of it is awake |
| Growth, Story, Items, Chests | round cards with small icons | near-square dark plates, each with a strip cut from its own painting: bark, road, forge light, chest lock |
| Story | dots on a path | **the road**: one tall painting, garden at the bottom to the city of light at the top. Finished stops are lit places, the next one has a camp fire, later ones are shapes in fog |
| Clues | a list with coins | the same list. Reading stays plain in both |
| Badges | soft round medals | struck seals: bronze, silver, gold, and dark red wax for events |
| Frames | coloured rings | carved rings: hammered bronze, silver rope, gold laurel, olive wood, holly in iron, dawn glass, flame |
| Banner | today's scenes | the Saga version of the same scene, so nobody loses a banner |
| Levels | list | the same list, with the title in the serif |

**The story road, 16 stops:** places and things only (a garden gate, a boat on a mountain, a tent under stars, a parted sea, an empty tomb with light). God and Jesus are never pictured. At the empty tomb: folded cloths and morning.

## 5. The hidden stats
They exist now and are on no screen, as asked. `powers(S)` in `road.js` adds them up from the open steps. Later steps give more (step 3 gives three times step 1).

| Limb | Gives |
|---|---|
| Wisdom | 3 wisdom, 1 courage |
| Knowledge | 2 wisdom, 2 focus |
| Courage | 3 courage, 1 strength |
| Perseverance | 3 endurance, 1 strength |
| Self-control | 3 focus, 1 endurance |
| Kindness | 3 heart, 1 courage |
| Love | 5 heart, 2 of everything else |

**What they could do in Trials,** always help and never a wall:
| Stat | Idea |
|---|---|
| Strength | the strike breaks bigger things |
| Wisdom | one wrong answer is taken away |
| Courage | you may try a harder question for a better strike |
| Endurance | one more try before the verse is shown |
| Focus | the verse stays on screen a little longer |
| Heart | you can pass a hint to a friend in your group |

- They describe **the character in the game, not the person.** No screen may say "your kindness is 12".
- Never compared between friends, never better chest odds, never needed in order to read anything.
- Show them first in Saga, on the character page, when Trials exist. A number that does nothing is noise.

## 6. How it gets made on the PC
**The main risk:** the asleep and awake paintings have to match to the pixel, and the knots have to sit exactly under the buttons.

1. **Layout first.** Export today's tap points and branch curves from `hub.js` as a plain black and white guide. The painting follows the guide, not the other way round. Then no code moves.
2. **One grey sketch** of the whole tree over that guide, chosen from about 12. *Owner picks.*
3. **The awake painting,** the richest one, at twice phone size: trunk first, then limb by limb, so each gets real detail.
4. **The asleep painting is made from the awake one** (light taken away, leaves removed inside each limb's mask). Making them separately would never match.
5. **Seven masks,** one per limb and one for the crown, with soft edges inside the bark.
6. **Join test:** switch each limb on alone. No seams, no double edges, on an iPhone and one Android.
7. Only then movement: mist, light breathing, a few leaves. Three moving things at most.

**First words to try, to be adjusted once we see results**
> colossal ancient tree rising from still black water, several trunks twisted together, roots like bridges, tiny lone traveller on a root seen from behind, deep cracked bark with ember light inside the cracks, crown lost in cloud with one opening of gold light, charcoal and bronze, single strong light from above, heavy mist, painted anime film background, realistic bark and moss texture, crisp shapes, low viewpoint

> leave out: runes, symbols, text, serpent, dragon, eagle, faces in the bark, halo, wings, cross, neon lines, blue night, photo, 3D render, flat cartoon, castle, floating islands

No living artist's or studio's name in the words, and no picture of someone else's tree as the starting image.

**Size on phones**
| File | At most |
|---|---|
| Asleep painting | 260 KB |
| Awake painting | 320 KB |
| Seven masks | 60 KB |
| Coin moment | light and dust in code, no film |
| **All together** | **about 650 KB,** loaded only when someone in Saga opens the tree |

If a phone has no connection and hasn't loaded it yet, it shows today's drawn tree with the diamond steps. That one keeps working for good.

## 7. It passes only if
- [ ] From two metres away you see "a gigantic tree", not "a menu".
- [ ] You can see which steps are open in two seconds, also in grey.
- [ ] Every label reads easily, also on a 320-wide phone.
- [ ] Bark close up looks like bark, with no smeared or repeated patches.
- [ ] The tree at 0 steps is beautiful too. New people see that one first, and it must not look like a punishment.
- [ ] Next to the character it looks like the same film.
- [ ] Nothing in it would make a pastor or a parent ask "what is that symbol?"
- [ ] Opening the page stays smooth on the owner's iPhone.

## 8. Order, once the PC is running
| Step | What | Who decides |
|---|---|---|
| 1 | The shared Saga style sheet and first still (`two-styles.md`, section 8) | owner |
| 2 | 12 grey tree sketches, choose one | owner |
| 3 | Awake painting, first as a wallpaper on the owner's phone | owner |
| 4 | Asleep painting, masks, join test | us |
| 5 | In the app behind the preview switch | owner |
| 6 | The coin moment | owner |
| 7 | Struck coins and seals, then frames | owner |
| 8 | The story road | owner |

The tree can be the first still instead of the sea or the lake chest: it uses every hard thing at once (scale, texture, light), so if it works, the style works. It is also the hardest one to start with.

## 9. For the owner to decide
| Question | Suggestion |
|---|---|
| Is "the Great Tree" the right name? | yes |
| First still: tree, sea or lake chest? | the tree |
| The small traveller: the same cloaked figure for everyone? | yes at first |
| Stats shown when Trials arrive, or always hidden? | with Trials, Saga only |

## 10. How it plugs into the code (for later)
- `treeArt(S, sharp)` in `hub.js` stays the one door. Saga with the pictures loaded returns the painting, anything else today's drawing.
- Files: `app/saga/tree/asleep.webp`, `awake.webp`, `mask-<branch>.webp`, and `tree.json` with edge colours. Not in `FILES` in `sw.js`: kept once seen.
- Awake painting on top of the asleep one, once per limb, each cut by its mask. Waking a limb is an opacity change, which phones do smoothly. **Seven full-size masked layers may be too much for older phones:** measure it, and if so draw the current state once into a single canvas and only animate the limb that is waking.
- Rules, clues, coins and progress don't change at all. Saga is only another drawing of the same facts.
