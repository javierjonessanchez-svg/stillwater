# Brief: the shape and feel of "Saga"
Stillwater is a free Bible app for one owner and friends, on phones. Two styles over the same app: Cozy (round, bubbly) and **Saga** (anime, grown-up, story, levels, gear).

**The owner's words, today:** "I don't quite like the square shapes on the saga mode... but I also don't want the bubbly like boxes and interface for this... so let's think what shape or feel it should have and have 5 agents work on each a different way and try to replicate the anime cool Christ centered quality and HD look I can't quite put into words."
Earlier: "high-end app feel, few buttons, simple, smooth", "anime like", "detail, realistic feel and textures", dark grey or black rather than navy, "nice and smooth, not blocky chunky".

You are ONE of five designers. Each has a different direction, given in your task. Go all the way into yours. Don't hedge towards a safe middle, the owner compares all five.

## Where you work
Your folder is `five/<n>/`. `app/` in it is a full copy of the real app.
- Write only `app/saga.css` (loaded last) and, if CSS can't do it, `app/saga.js` (small, no libraries). New small files (SVG, font) go in `app/saga/`. Everything must be scoped to `html[data-style=saga]` so Cozy never changes. The page's security policy allows only its own files and inline styles; `data:` images are fine.
- Don't edit other files in `app/`. **`app/data` and `app/audio` are links to the real project: never write there.** Never touch /home/user/stillwater, git, other agents' folders, or processes you didn't start. Don't publish anything and don't message other sessions.
- Look, from `five/`: `NODE_PATH=$(npm root -g) node shoot.cjs <n> dark` (also `light`, `both`; add `2` for sharp). It makes ten real screens and one sheet, `<n>/dark.png`. Look at single shots in `<n>/shots/` too, the sheet hides flaws. About 13 seconds. Five of you share 4 cores: run one at a time, no loops.
- `0/dark.png` and `0/light.png` are today's Saga. Read `app/app.css` and `app/hero/hero.css` for the class names, and `/home/user/stillwater/notes/interface.md` (its line "Saga is square everywhere" is now overruled).

## What "anime, HD, Christ centered" means here
- **Anime HD** is crafted game-and-film quality: silhouette first, tapered shapes, thin lines that swell and fade, one strong light with fine edge light, depth, texture you notice second, generous space, big confident titles. Not neon sci-fi, not a gacha shop full of badges.
- **Christ centered** is felt in priorities, not stickers: the verse is the most beautiful thing on every screen, light comes from it, the interface bows to it. Meaning may come from Scripture (light, water, vine, lamp, bread, door, shepherd, cornerstone). Know which passage your shape comes from.
- **Never draw:** God or Jesus, halos, angel wings, crosses on gear or as decoration scattered about, demons, gore, dragons, runes, pseudo Hebrew or Greek, zodiac signs. Nothing borrowed from a real game or studio: no names, assets or copied frames.
- No new paintings and no generated pictures. The scenes behind verses and in cards are today's placeholders, painted ones come later. Your material is shape, line, light, type, space and small texture (CSS gradients, masks, clip-path, border-image, SVG, SVG noise). No image or video generators, no paid tools.

## Rules
- Neither plain rectangles with sharp corners, nor round bubbly cards, nor pills. A single radius on everything is the thing being replaced. Different jobs get different shapes: hero card, list row, main button, chip, tab bar, picture, sheet.
- Colours: charcoal and black, bronze, ember gold in the dark; pale stone, black and bronze in the light. No navy, no purple gradients. Must work in both dark and light.
- Text always wins: contrast 4.5 to 1 for reading text, nothing decorative behind Scripture, sizes as today or larger. No all-capitals labels. No single gold word in a title.
- Taps at least 44 px. No overlap, clipping or sideways scroll at 390 and 320 wide. `clip-path` cuts off outlines, shadows and focus rings, so solve those. Keep selected, pressed, locked and focus states clear.
- Motion only on press or arrival, only transform, opacity, scale or translate, under 300 ms, none with reduced motion. The one shared press effect on `button` stays.
- Phones must stay smooth: no `backdrop-filter` on many items, no big live SVG filters while scrolling (a small tiled texture is fine). saga.css under 25 KB, added files under 80 KB together.
- Typefaces: the app has Inter and Alegreya. You may add ONE display face with an open licence (OFL) from npm `@fontsource/...`, latin subset, woff2, with the licence noted. Look at it in the shots before trusting it. Scripture itself stays in Alegreya.
- Real words only. Don't change the app's text.

## How to work
1. Write your idea in a few lines: the one shape, where it comes from, its rule for each job.
2. Build it on Home, the verse screen, and Journey first. Look. Be harsh: would someone screenshot this to show a friend? Does it look like a website? Like a template? What is the ONE memorable thing, and what should go?
3. Carry it to all ten screens. At least four rounds of looking and fixing. Finish with `both`, then check 320 wide yourself on Home, Journey, Settings.
4. Leave `five/<n>/README.md`, under 250 words: the idea, the passage, the rule per shape, what's weak, what would need the painted art.

Report back in under 200 words: what it is, what you're proud of, what's honestly weak, what you checked and what you didn't. Don't claim anything you didn't look at.
