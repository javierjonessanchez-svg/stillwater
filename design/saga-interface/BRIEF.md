# Saga's interface, from one mood
Stillwater is a free Bible app for the owner and friends, on phones. **Saga** is its anime, grown-up style. Five designers, five ideas, **one shared mood**.

## The owner's words (this decides)
- They sent `kit/light-layout.jpg` and liked it. Then: **"I don't want the tree to be the main thing. I mean from this idea and style, work around and think of UI for the Saga mode, even updating or improving the tree itself to match the style and vibe."** (spelling tidied)
- Earlier: not square, not bubbly. "Anime cool, Christ centered, quality and HD look."
- What failed in 5 earlier black-and-gold looks: "mostly the fonts and tones, some of the edges and overall weird and texty feel."

`kit/first-sketch.png` is my own quick test. **It got the brief wrong: it put the tree on every screen.** The tree belongs on the skill tree screen only.

## The mood, shared by all five
A vast, quiet, painted world in warm charcoal, mist and black water, just before dawn. One warm ember light, always from inside something or carried by someone, never a neon line. Huge scale, small human warmth. Awe and hope, **not horror**: no graveyard feeling. Blacks and stone tones are rich and warm, never flat grey, never blue or navy.

## Your sheet
One page, `<letter>/index.html`, holding 6 phones as `<div class="phone">`, each exactly 390x844, in a row that wraps:
1. **Home:** greeting (Good evening, Sam), today's verse Luke 2:7, start button, ways to For You, Bible, Sermons, Share your faith
2. **A verse** (For You): Psalm 95:1, with like, study, share, more
3. **Journey:** Sam, level 4, ways to Growth, Story, Items, Chests, Profile, and "Use your coin"
4. **The skill tree, improved:** the same tree, repainted or redrawn by you to fit your idea. 6 limbs (Wisdom, Knowledge, Courage, Perseverance, Self-control, Kindness), Love as the crown, 23 steps. Asleep, next and awake steps look clearly different. Wisdom has 2 awake
5. **An item page:** the reward "Shepherd's Staff", Epic, from Psalm 23:4. Shows how panels, rarity and gear look
6. **Home in light mode:** a real bright version, not a faded dark one

Bottom tabs on 1, 2, 3, 6: Home, For You, Journey, Bible, Friends. Leave the top 54 px free for the phone's clock.

Verses, use exactly: Luke 2:7 "And she gave birth to her firstborn, a Son. She wrapped Him in swaddling cloths and laid Him in a manger, because there was no room for them in the inn." · Psalm 95:1 "Come, let us sing for joy to the LORD; let us shout to the Rock of our salvation!" · Psalm 23:4, only "Your rod and Your staff, they comfort me."

## Rules
- **Little text:** one word and an icon per item. No grey explaining lines. Scripture is the only longer text, set in Alegreya (`kit/ale.woff2`).
- One clean modern sans for the rest, from `kit/`, or another OFL font from npm `@fontsource` (note the licence). No fantasy serif, no all-capitals labels.
- Shapes feel natural at once: not plain boxes, not round bubbles or pills, no gold outlines or hairline frames, no cut corners. Different jobs get different shapes.
- One lit thing per screen draws the eye: the next thing to do.
- Text contrast 4.5 to 1, nothing busy behind Scripture, taps 44 px or more, no overlaps or clipping.
- Never draw: God or Jesus, halos or closed glowing rings, wings, crosses, four-point stars that read as a cross, demons, skulls, runes, dragons, serpents, faces in the tree. Nothing copied from a game or studio.
- Material: `kit/` pictures (`kit/scenes/` holds the app's current toy-like scenes: crop, grade and darken them until no toy faces show, or leave them out), plus anything you draw with CSS, SVG, canvas or Python. No image or video generators, no paid tools. Real painting happens later on the owner's PC: your job is composition, shapes, light and feel. Make it look as finished as you can.
- Buildable on phones: nothing that needs heavy live filters while scrolling.

## Working
- Write only in your own folder. Don't touch the project in /home/user/stillwater, git, other folders or other people's processes. Delete nothing. Publish nothing, message no other session.
- Look: from the `mood` folder, `NODE_PATH=$(npm root -g) node shot.cjs <letter>` makes `<letter>/sheet.png` and `<letter>/shots/1..6.png`.
- **Be thrifty:** about 25 tool calls and 3 rounds of looking. Look at the sheet first, zoom into single phones only where needed. Save a complete rough version of all six early, then improve, in case you are cut off.
- Be harsh: would the owner say "whoa" in one second? Is it hopeful? Does it look like a designed game, not a dark web page?
- End with `<letter>/README.md`, under 250 words: the idea in one line · the shape of button, tabs, panel, progress · colours with hex · font and licence · how it moves (three moments at most) · what the painted art must add, as a list of pictures to make on the PC · what is weak.

Report in under 80 words. Claim only what you looked at.
