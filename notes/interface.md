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

## Buttons and pages
- At least 44px to tap. If it must look smaller, widen it with `:after{inset:-9px}` as on `#close`.
- Every icon button has an `aria-label`. On/off buttons use `aria-pressed`, and the look follows that attribute.
- Colours only from the variables at the top of `app.css`, so dark and light both work. Coral is for progress and play, not for buttons.
- Page content needs room for the floating tabs (`--tb`) and the clock (`--st`).
- Whatever the person did shows at once, before the server answers. If it fails, say so where it happened, keep their words and offer "Try again". Check it didn't arrive before sending again (`chat()` in `social.js`).

- **The strip behind the clock.** iPhones paint it in one plain colour taken from the page; pictures can't run behind it (Apple dropped that). `edge()` in `app.js` keeps it the colour of whatever is at the top of the screen, and `paintScene` ends full-screen pictures in that one colour. A new full-screen page must call `edge()` when it opens and closes. The bottom works the same way: `c.foot`, `--foot` and `#edgeb`. Don't bring back `black-translucent`.

- **The opening (`arrive.js`)** is drawn by `index.html` and `app.css` alone, so it shows before the code loads. In full once a day (about 2 s), about 1 s after that, never on a reload, and a tap ends it. Its green (#134C3B) is also the phone's launch picture (`icons/start/`) and the manifest's background: change all of them together. Tests skip it unless `STILLWATER_TEST.arrive` is set. Its classes start with `ar-`.

## The Journey tab
- The middle tab holds everything to do with levels: `app/hero/hub.js` draws it, `app/hero/road.js` holds the story, the growth tree and the events (rules only, tested in `test/road.test.mjs`).
- **One page, one main button, four doors.** The main button is always the next step (open a tree step, else the next chapter of the story). Something new goes inside a door or as a row under Events, not as another button.
- **Growth:** one point for each level, and reading the passage, opens a step. Never better odds, never shown to friends, Faith has no score, prayer never gives points.
- **Story:** a stop lights when its chapters are read in the Bible (`S.read`). Nothing to claim.
- **Character, items and chests** show once someone has made a character. Until the new art is in (`READY` in `hero.js`), people choose "Try it" for the early version.
- A dot on the tab means a chest, a new level or a step to open. Nothing else may use it.
- Settings can hide the tab (`S.rpg==='off'`).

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
- **Left out, with reasons:** a splashy dark mode wipe (the app follows the phone, there's no switch), scrambled text (hard to read, wrong for Scripture), picture reveals (in the way of the scroll), stacked notices (there's only ever one), dragging to reorder (nothing to reorder), tilted carousel (the feed is the heart), swipe to delete (hidden, and clashes with going back), faces that fan out and covers that tilt (made for a mouse), squashy tabs and lists that arrive one by one (used too often, they'd slow you down).
