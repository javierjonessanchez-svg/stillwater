# Sharing a verse: a real picture card
Plan only, 29 December 2026. **Nothing here is built. It waits until the art and style are settled, and then for the owner's yes.**

## 1. What the owner asked for
A shared verse, above all the verse of the day, should not be "just a link with a phrase". It should look more like the YouVersion card: a big picture with the words on it, then the reference, the verse and the link. Verses and passages both.

## 2. Why it looks plain today
- Links look like `/#LUK.2.20`. The part after `#` is never sent to a website, so WhatsApp can't know the verse.
- `app/index.html` has no preview tags (`og:title`, `og:image`), so WhatsApp uses the app icon and the general description.
- `shareText` sends text and link only. `shareImage` sends a picture and no link. "Share the verse" after the devotional is text only.
- One verse at a time. There is no way to share a passage.

## 3. What it should look like
```
+----------------------------+
|     (Stillwater scene)     |
|  The shepherds returned,   |
|  glorifying and praising   |
|  God for all they had      |
|  heard and seen...         |
|     LUKE 2:20   Stillwater |
+----------------------------+
| Luke 2:20 (BSB)            |
| The shepherds returned...  |
| besidestillwaters.pages.dev|
+----------------------------+
The shepherds returned... Luke 2:20 (BSB)
https://besidestillwaters.pages.dev/LUK.2.20
```
| Shared | Picture | Label |
|---|---|---|
| Verse of the day | its own, words on it | "Verse of the day" |
| A verse from For You or the topics | its own, words on it | reference |
| Any other verse | a scene that fits, no words; the verse is in bold below | reference |
| A passage | a scene with no words; the opening lines are below | "Luke 2:8-14" |

The daily list has 416 verses, and with the For You pool that makes 2,039 different ones. Those get words on the picture. All 31,000 would be too many files (Cloudflare Pages' free plan allows 20,000).

## 4. Three ways to do it
| Way | Good | Bad |
|---|---|---|
| **A. Real address for each verse, pictures made ahead (recommended)** | the whole card can be tapped, works in most chat apps, free | small piece of code on Cloudflare; pictures must be remade when the art changes |
| B. The phone sends its own picture with the link as caption | every verse gets words, no server code | the picture isn't a link; some apps drop the caption |
| C. Cloudflare draws each picture when asked | every verse gets words, nothing stored | probably too heavy for the free plan; a second copy of the drawing code |

B is close to today's "As a picture", which stays for Stories and Status.

## 5. How A works
1. **Address.** `/LUK.2.20`, and `/LUK.2.8-14` for a passage. One level deep, so the app's relative file paths still work. Old `#` links keep working for good.
2. **Preview.** A Cloudflare Pages Function (`functions/` beside `app/`, not inside it) checks the reference, fills in the title, words and picture address, and returns the normal app page. Escape everything it writes. A bad reference or any error returns the plain app, never an error page. `_routes.json` keeps it off all other files.
3. **Opening.** `hash()` in `app.js` also reads the reference from the path. The service worker already answers page visits from its saved copy, so check that installed phones open the right verse.
4. **Pictures.** A tool opens the app's own `paintScene` in Chromium and saves JPEGs. Start at 1200x1200, under 300 KB, and test the shape on a real phone. No second drawing code, so new art only means running it again.
5. **Storage.** 2,039 pictures at 100 to 150 KB is roughly 200 to 300 MB. Don't put that in git: every art change would add it again. Decide between Cloudflare R2 and Supabase storage, after checking their current free limits. The 416 daily ones (about 50 MB) come first.
6. **Other versions.** The picture is always BSB and says so. The text below follows the reader's version. Only public domain versions are in the app, so there is no licence problem.
7. **In the app.** Share goes on the first screen of the devotional as well as after Amen. The share sheet gets "Add more verses" to choose where a passage ends.

## 6. Order of work
1. **Wait:** art and style settled (`two-styles.md` 11).
2. One still of the card in the chosen style. The owner says yes or no.
3. Addresses and previews, with five hand-made pictures. **Test on a real phone in WhatsApp before making the rest.**
4. The 416 daily pictures, and Share on the devotional's first screen.
5. The other 1,623 pictures.
6. Passages.

## 7. Questions for the owner, when the art is ready
1. Cozy or Saga on the card, or whichever style the sender uses? One look for everyone is suggested: two styles means twice the pictures.
2. Does "passage" mean several verses together? This plan assumes yes.
3. Christmas and other seasons: their own pictures, or the same all year? Suggested: only the holiday verses.

## 8. What could go wrong
- WhatsApp decides how big the card is, and keeps an old preview for a while. New pictures need a new address (`?v=2`).
- The GitHub Pages copy can't run the function. Links already point to the Cloudflare address, so that must stay the one people share.
- Words over a busy scene are hard to read at chat size. Keep long verses to scenes with a calm middle.
- Which verse a link names is visible to Cloudflare, unlike today. Never put a name, a note or anything private in the address, and keep no log of our own.
