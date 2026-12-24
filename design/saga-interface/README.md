# Saga's interface: five ideas from one mood
24 December 2026. Made in the cloud by five agents, looked at in full by the main chat. **The owner has not chosen yet. Show them the pictures first.**

**Owner's words:** "i dont want the tree to be the main thing, i mean from this idea and style have 5 agents work around and think of ui for the saga mode, even updating or improving the tree in itself to match the style and vibe."

The tree belongs on the skill tree screen only. What all of Saga shares is the mood: a huge, quiet, painted world before dawn, and one warm light.

Each `pictures/<letter>.jpg` shows Home, a verse, Journey / the skill tree, an item, Home in light mode. The pages behind them are in `A` to `E`: open `index.html`.

| | Idea | Best | Weakest |
|---|---|---|---|
| **A Lantern** | you carry a light; things are what it falls on | Home with stepping stones, the lit stair on Journey, buds that become almond blossom | stone buttons look like bread, everything is one brown |
| **B Ember in the grain** | buttons of real wood, stone and bronze that glow inside | the burning wood button, Sam's level as rings in a trunk slice | heaviest and most "fantasy game menu"; too many materials at once; tree is eerie |
| **C Still water** | picture and word above a waterline, everything you touch lies on the water | the most complete and calm; the button is made of the scene's own light; lantern tab with its reflection; it *is* the app's name | nearly one colour; tree is still dark |
| **D Silhouette** | giant black shapes, menus along their edges | boldest and most like an anime poster; the Rock behind Psalm 95; the walker at the gate | ship menu tilts up to about 20 degrees; torn-paper button; tree too even |
| **E Before the dawn** | the sky brightens as you finish your day | most colour, most hopeful, **the best tree** (golden leaves, blossom), Journey as a valley you walk | Home's four small pictures are messy; button looks like a guitar pick |

## Our pick (a proposal)
**C as the base, with E's dawn and E's tree.** One system, not a patchwork:
- **Rule for every screen (C):** a waterline. Above it: picture and word. Below: what you can touch.
- **Buttons, tabs, options, rarity:** C's light on water. No second kind of button.
- **Colour (E):** the sky and its reflection go from night to ember, rose and morning as the day's reading is finished. This also fixes C's one-colour problem.
- **Skill tree (E):** golden leaves on awake limbs, buds on the rest, standing at C's water.
- **Verse pictures (D):** its composition idea, one enormous simple shape that comes from the verse itself.
- Not taken: B's materials, A's stones, D's ship and torn button.

Don't build the mix straight away. **Make one still of Home in it and ask.** An earlier mix was turned down.

## Risks to watch
1. **The hooded walker can be mistaken for Jesus,** above all alone in a boat on the water, or with a staff beside a verse. We never picture Him. Make the traveller clearly an ordinary person: a backpack, a short modern-ish cloak, young, seen from behind (D's walker has a pack already). Test: ask someone who doesn't know the app who it is.
2. **Brown.** The owner turned down five earlier looks mostly for "the fonts and tones". A, B and C are close to one brown. The painted art needs real colour: rose and amber in the light, deep green or wine in the shadows. No navy.
3. **"Good evening" in light mode** is only a leftover of the test text.
4. **One picture per screen costs megabytes.** Aim for 200 KB or less each, water drawn once and reused.
5. **Long verses.** Only one long and one short verse were tried. C's waterline must move down for long ones.
6. The app has 24 verse scenes and a scroll. A waterline in every single one would get dull: keep it for the app's own pages, and let the verses roam.

## What was checked and what wasn't
All 30 screens were looked at. The agents sampled text contrast (4.6 to 1 or better where measured) but not every label. Not checked: 320-wide phones, a real phone, movement (none is built), all the other pages (Bible reader, study, settings, friends).

## The steps on the tree
Wisdom, Knowledge, Courage, Perseverance: 4 each. Self-control, Kindness: 3 each. Love: 1. Together 23. The app's own points for them are in `app/hero/road.js` and `hub.js`. The designers' placing of names differs, the app's is right.

## Pictures to paint on the PC, in order
1. Light through the tree (`../7-look-and-tree/tree/LIGHT-THROUGH-THE-TREE.md`), now with E's hope in it: buds, first light behind the crown
2. **Home:** Bethlehem's hills over still water, one lit window. Night first, then dawn and morning of the same place
3. **Journey:** the valley or the shore, the traveller small
4. The Rock for Psalm 95
5. One item on its own: the staff
6. The water: one quiet surface that every page can share

## Fonts
Mona Sans (open licence, OFL) for the app, Alegreya for Scripture. Four of the five designers chose it, and it holds up at every size.
