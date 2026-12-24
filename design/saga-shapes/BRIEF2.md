# Brief, round two: a whole new look for "Saga"
Stillwater is a free Bible app for one owner and friends, on phones. Two styles over the same app: Cozy (round, bubbly) and **Saga** (anime, grown-up, story, levels, gear).

**The owner's words:** "I don't quite like the square shapes on the saga mode... but I also don't want the bubbly like boxes and interface... think what shape or feel it should have... try to replicate the anime cool Christ centered quality and HD look I can't quite put into words." After round one: **"More ideas, I don't quite like those. Look online and see and research. Swarm and deploy many agents to try."**

**What round one got wrong** (see `1/dark.png` to `5/dark.png`, do not resemble any of them): five shapes on the same skeleton. Same stacked layout, same charcoal with gold, same fantasy serif title, same thin gold lines. So: **change the layout, the colour world and the type, not just the edges.** Black with gold hairlines is now banned as the main idea.

You are ONE of eight designers with very different directions. Go all the way into yours.

## Found in research
- Shinkai's films: the colour and tone of the light is the subject, however detailed the frame. Palettes are planned per scene.
- Anime frames set bold, flat, simple things in front of rich detailed backdrops. In an interface: strong flat type and simple shapes over a deep picture.
- The Persona and Metaphor team designs every main menu as its own composition, one idea carried by the whole screen, then makes it usable. Some players found it overstimulating, and this is a Bible app: one bold idea per screen, then calm.
- Star Rail and Wuthering Waves are praised for clear hierarchy, little clutter, shallow menus, plain readable sans type.
- Bible apps drown in kitsch: papyrus, scrolls, blazing crosses. Avoid it.

## Where you work
Your folder is `five/<n>/`. `app/` in it is a full copy of the real app.
- Write only `app/saga.css` (loaded last) and `app/saga.js` (no libraries). In this round `saga.js` may rearrange things on Home, the verse screen and Journey (wrap, reorder, add decorative layers, watch `#body` with a MutationObserver), as long as every button still works and no text changes. New small files (SVG, font) go in `app/saga/`. Everything must be scoped to `html[data-style=saga]` so Cozy never changes. The page's security policy allows only its own files and inline styles; `data:` images are fine.
- Don't edit other files in `app/`. **`app/data` and `app/audio` are links to the real project: never write there.** Never touch /home/user/stillwater, git, other agents' folders, or processes you didn't start. Don't publish anything and don't message other sessions.
- Look, from `five/`: `NODE_PATH=$(npm root -g) node shoot.cjs <n> dark` (also `light`, `both`; add `2` for sharp). For this round use quick mode: `node shoot.cjs <n> dark 1 quick` (verse, Home, Home lower, Journey, Journey lower). The verse and scene change by chance each time. Look at single shots in `<n>/shots/` too, the sheet hides flaws. Eight of you share 4 cores: one run at a time, no loops.
- `0/dark.png` is today's Saga (rejected). Read `app/app.css` and `app/hero/hero.css` for the class names, and `/home/user/stillwater/notes/interface.md` (its line "Saga is square everywhere" is now overruled).

## What "anime, HD, Christ centered" means here
- **Anime HD** is crafted game-and-film quality: silhouette first, tapered shapes, thin lines that swell and fade, one strong light with fine edge light, depth, texture you notice second, generous space, big confident titles. Not neon sci-fi, not a gacha shop full of badges.
- **Christ centered** is felt in priorities, not stickers: the verse is the most beautiful thing on every screen, light comes from it, the interface bows to it. Meaning may come from Scripture (light, water, vine, lamp, bread, door, shepherd, cornerstone). Know which passage your shape comes from.
- **Never draw:** God or Jesus, halos, angel wings, crosses on gear or as decoration scattered about, demons, gore, dragons, runes, pseudo Hebrew or Greek, zodiac signs. Nothing borrowed from a real game or studio: no names, assets or copied frames.
- The toy character on Journey belongs to Cozy: you may hide it (keep the chest button reachable) and let the scene stand alone. You may crop, grade, tint, blur or mask the existing scenes (static CSS filters on one big picture are fine).
- No new paintings and no generated pictures. The scenes behind verses and in cards are today's placeholders, painted ones come later. Your material is shape, line, light, type, space and small texture (CSS gradients, masks, clip-path, border-image, SVG, SVG noise). No image or video generators, no paid tools.

## Rules
- Neither plain rectangles with sharp corners, nor round bubbly cards, nor pills. A single radius on everything is the thing being replaced. Different jobs get different shapes: hero card, list row, main button, chip, tab bar, picture, sheet.
- Colour is yours to choose, and must be a decision with a reason. The owner dislikes navy backgrounds. Avoid the generic purple gradient and neon on black. Design one shade first (the one your idea is born in), then make the other one real too.
- Text always wins: contrast 4.5 to 1 for reading text, nothing decorative behind Scripture, sizes as today or larger. No all-capitals labels. No single gold word in a title.
- Taps at least 44 px. No overlap, clipping or sideways scroll at 390 and 320 wide. `clip-path` cuts off outlines, shadows and focus rings, so solve those. Keep selected, pressed, locked and focus states clear.
- Motion only on press or arrival, only transform, opacity, scale or translate, under 300 ms, none with reduced motion. The one shared press effect on `button` stays.
- Phones must stay smooth: no `backdrop-filter` on many items, no big live SVG filters while scrolling (a small tiled texture is fine). saga.css under 25 KB, added files under 80 KB together.
- Typefaces: the app has Inter and Alegreya. You may add ONE display face with an open licence (OFL) from npm `@fontsource/...`, latin subset, woff2, with the licence noted. Look at it in the shots before trusting it. Scripture itself stays in Alegreya.
- Real words only. Don't change the app's text.

## How to work
This round is about finding a look, not finishing one. Three screens only: **a verse, Home, Journey.** Leave the rest as it falls.
1. One paragraph: the idea, the colour world, the layout idea for each of the three screens.
2. Build, look, be harsh. Would the owner say "whoa" in one second, on a phone? Would they take it for one of the five they turned down? Is the verse still the most beautiful thing? About four rounds of looking.
3. Finish with `both`, `1 quick`, then once at 320 wide (`node shoot.cjs <n> dark 1 quick 320`), and end with a fresh `node shoot.cjs <n> both 1 quick`.
4. `five/<n>/README.md`, under 150 words: idea, what's weak, what the painted art would add.

Report back in under 120 words. Don't claim anything you didn't look at.
