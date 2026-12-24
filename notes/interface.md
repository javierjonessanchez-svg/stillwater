# Interface rules
Read this before adding or changing a button, page, panel or animation. The owner wants it smooth and polished, with few buttons, and nothing big or in the way. `test/ui-rules.test.mjs` and `test/ui.cjs` check what a script can.

## Before you build
1. **Use what's there.** Look in the table below first. A new button style needs a reason.
2. **Is the button needed?** One main button (`.btn.main`) per screen, about three choices in a menu. Put rare things behind "More" or in Settings.
3. **Ask the owner** before removing something, changing direction or adding a feature. Small polish is fine.

## Motion
- **Move only `transform` and `opacity`.** Never animate width, height, top, left, clip-path, blur or shadows: iPhones redraw those by hand each frame, and that is the stutter the owner noticed twice.
- **No drawing loops for decoration, and never a lowered frame rate.** Work the path out once and give it to `element.animate()`.
- **Do heavy work while nothing moves.** Paint first, animate, then build the page behind a still picture (`grow.js`).
- **The more often it's used, the less it moves.** Tabs and verse scrolling: no extra motion. A tap: under 0.25 s. Saving: under 0.5 s. Opening today's card: 0.46 s, once a day.
- **It comes from what you touched.** A page grows out of its card, a panel comes from the bottom, a ring from its button. Nothing pops in from nowhere.
- **Slow at both ends,** never one steady speed (use the curves already in `app.css`). A small overshoot is fine on small things, never on whole pages.
- **Don't trap people.** Motion must not block the next tap for long; aim to let it be turned around halfway.
- **Save the best for the end.** The one moment worth celebrating is finishing the day, not each tap.
- **One effect per tap.** Two at once look messy.
- **Small.** Ornaments 26px, the tab hat 18px. If in doubt, halve it.
- **`calm.matches` (reduced motion) means nothing moves,** and everything still works.
- **Always tidy up:** remove what you added, and cope with a double tap, going back halfway and a page that has already changed (`guard()`).

## How a press feels (one rule for every button)
- Down in 0.1 s, back with a small spring in 0.32 s, set once on `button` in `app.css` (`--ease`, `--back`). Don't write your own `:active` transform. To press less or more, set only `scale`: small 0.96, wide cards 0.98, tabs 0.9, joined rows just change colour.
- Use the `scale` property, never `transform:scale()`, or a button placed with a transform jumps away under the finger.
- The shape under the current tab (`.tpill`) slides, 0.26 s. The page itself still changes at once.
- Mouse users get a hover colour, never a hover movement.
- Checked against Emil Kowalski's public design guide (github.com/emilkowalski/skill): under 0.3 s, ease-out, nothing starts from scale 0, transitions rather than keyframes for anything that can be tapped twice.

## Buttons and pages
- At least 44px to tap. If it must look smaller, widen it with `:after{inset:-9px}` as on `#close`.
- Every icon button has an `aria-label`. On/off buttons use `aria-pressed`, and the look follows that attribute.
- Colours only from the variables at the top of `app.css`, so dark and light both work.
- **Light or dark is separate from the style** (owner, December 2026): Cozy and Saga each have both. The choice is `S.shade` (phone, light, dark). In styles use `html[data-shade=dark]`, in code `dark()`; never `prefers-color-scheme`. A new Saga or Cozy picture must work in both.
- Coral is for progress and play, not for buttons.
- Page content needs room for the floating tabs (`--tb`) and the clock (`--st`).
- Whatever the person did shows at once, before the server answers. If it fails, say so where it happened, keep their words and offer "Try again". Check it didn't arrive before sending again (`chat()` in `social.js`).

- **The strip behind the clock.** iPhones paint it in one plain colour taken from the page; pictures can't run behind it (Apple dropped that). `edge()` in `app.js` keeps it the colour of whatever is at the top of the screen, and `paintScene` ends full-screen pictures in that one colour. A new full-screen page must call `edge()` when it opens and closes. The bottom works the same way: `c.foot`, `--foot` and `#edgeb`. Don't bring back `black-translucent`.

- **The opening (`arrive.js`)** is drawn by `index.html` and `app.css` alone, so it shows before the code loads. In full once a day (about 2 s), about 1 s after that, never on a reload, and a tap ends it. Its green (#134C3B) is also the phone's launch picture (`icons/start/`) and the manifest's background: change all of them together. Tests skip it unless `STILLWATER_TEST.arrive` is set. Its classes start with `ar-`.

## The Journey tab
- The middle tab holds everything to do with levels: `app/hero/hub.js` draws it, `app/hero/road.js` holds the story, the growth tree and the events (rules only, tested in `test/road.test.mjs`).
- **One page, one main button, four doors.** The main button is always the next step (open a tree step, else the next chapter of the story). Something new goes inside a door or as a row under Events, not as another button.
- **Growth (owner's design, December 2026):** a hidden count, clues, and coins. Each verse on screen long enough to read counts once for every branch its themes belong to. When a branch has enough, a coin for it turns up one to three days later (the very first at once), on Home or Journey, never while reading. A coin opens a step. A step shows only its clue; never the verse, the count or the amount needed. The passage is told once the step is open. Reading the passage a clue points at counts five times.
- **Private:** the list of verses counted stays on the phone (`stillwater-counted`). The account gets six totals (`S.vir`), coins (`got['n:..']`) and coins on their way (`S.due`, this phone only). Nothing counts while a private need is open. No phone notifications about coins.
- **Stats:** `powers(S)` in `road.js` adds up what the steps give (strength, wisdom, courage, endurance, focus, heart; later steps give more). Not on any screen yet, on the owner's request. Trials can use it. Never better chest odds.
- **Badges and profile (`badges.js`):** 22 badges worked out from what was done, so nothing to claim. Badges bring banners and frames; events (Christmas, Easter week, Pentecost) give a badge, a banner and a frame that stay. Up to three badges on the card. Friends see it only if "Show my profile to my groups" is on. A new event: add it to `events()`, a badge, a scene and a frame.
- **Story:** a stop lights when its chapters are read in the Bible (`S.read`). Nothing to claim.
- **Character, items and chests** show once someone has made a character. Until the new art is in (`READY` in `hero.js`), people choose "Try it" for the early version.
- A dot on the tab means a chest, a new level or a step to open. Nothing else may use it.
- Settings can hide the tab (`S.rpg==='off'`).

## Unslop check (owner's find, December 2026)
From github.com/heydamir/unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. Read and used as a check list, adapted to this app. Polish only: the look is approved.
- **One colour leads.** Progress is `--accent`, solid. No teal or mint bars, no gradient from one hue to another on buttons, bars or cards. Metal on badges, frames and painted scenes are the exception: that is where colour belongs.
- **Numbers are text colour.** No different colour for each one.
- **Text sizes:** .8125, .875, .9375, 1, 1.0625, 1.125, 1.1875 (Scripture and h3) rem, then titles. Don't add one in between. Weights 400, 500, 600, and 700 for titles.
- **Saga's shapes are open.** The owner doesn't want the square look, and doesn't want Cozy's round boxes there either (24 December 2026). Don't add to Saga's shapes until one is picked. Then one list in `app.css` holds it for every card and picture.
- **Words:** say it once. No exclamation marks, no hype, no emoji, no capitals for labels.
- **Where we differ on purpose:** round shapes and a small spring on small things in Cozy, the greeting on Home, Christmas lights. The owner chose these.
- **Test:** swap the name for another app's. If the screen still fits, it needs something only Stillwater has.

## Names
All styles load on every page, so names collide across files.
- Search before using a short class or id: `grep -n "\.name\|#name" app/app.css app/hero/hero.css`. Clashes so far: `.cap` pushed captions off the screen, `#gs` shrank the Sermons card, `.gk` changed a typeface, `.find` and `.seg` broke the passage picker.
- Style by class. Use an id only for finding one thing in code.
- New files go in `FILES` in `sw.js`, or the app breaks offline.

## Ready-made pieces
| For | Use |
|---|---|
| A big card on Home | `pane()`, picture from `thumb()` |
| A list row, a menu | `.row.ico`, `menu()` |
| Main and second button | `.btn.main`, `.btn`; add `.wide` for full width |
| Small choices | `.chips` with `aria-pressed` |
| A new page or panel | `open(title, render, push)`, then `put()` and `bind()` |
| Something opening into its page | `grow.expand()` and `grow.hold()` |
| "That worked" on an icon | `pulse(button)` |
| Taking something off a list | `fold(element)` from `motion.js`, then change the data; offer Undo with `toast()` if it's theirs |
| Something was wrong | `shake(element)` from `motion.js`, with the reason in words next to it |
| A number that grew | `roll(element, from, to)`, once per real gain |
| Two icons that swap | `<i class="swap">` with both icons inside; the second shows while pressed |
| A short notice | `toast()`; not over something the person is using |

## Before you publish
1. `node --test test/ui-rules.test.mjs` and `node test/ui.cjs`, then the rest in PROJECT.md.
2. Look at real screenshots: dark and light, 390 and 320 wide, and frames from the middle of an animation, not only the end.
3. Compare speed with the live version, with the processor slowed four times. No slower is the bar.
4. New screen? Add it to the list in `test/ui.cjs`. New kind of mistake? Add a check, then a line here.
5. Say plainly what wasn't tried on a real phone.

## Ideas from the owner's three videos
- **In the app:** a pulse on save and like, today's card growing into its page, icons that swap softly, a stretch on panels, messages that show at once, a check that draws itself after Amen, a dimmed page behind panels, a streak that rolls up, deleted messages and saved verses folding away.
- **Also in:** today's card turns around if you go back or tap while it opens; a soft glow after the last Amen; a small shake on a wrong password.
- **Left out, with reasons:** a splashy dark mode wipe (the change is instant, that's enough), scrambled text (hard to read, wrong for Scripture), picture reveals (in the way of the scroll), stacked notices (there's only ever one), dragging to reorder (nothing to reorder), tilted carousel (the feed is the heart), swipe to delete (hidden, and clashes with going back), faces that fan out and covers that tilt (made for a mouse), squashy tabs and lists that arrive one by one (used too often, they'd slow you down).
