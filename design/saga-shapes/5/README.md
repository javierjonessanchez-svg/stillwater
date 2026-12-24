# 5. Leaf and current
**Idea:** the verse is the vine, everything else is a leaf on it. A gold stem leaves the lower point of today's verse and runs down the page, thinning. Each card joins it at one point.
**Passages:** John 15:5, Revelation 22:1-2.

| Job | Shape |
|---|---|
| Verse card | biggest leaf, thickest vein, start of the stem |
| Row card | long leaf, picture runs up into its point behind an S-cut |
| Journey doors | mirrored pairs on one stem, faint leaf veins |
| Main button | a blade, bone (dark) or ink (light) |
| Lists | no box, tapering lines |
| Selected | a stroke of the vein |
| Sheet | a wave, crest on the right |
| Badges, tree knots | small leaves. Coins stay round |

**Build:** edit `saga.src.css`, run `node build.cjs`. Curves are CSS `shape()` (iPhone iOS 18.4 or later). Older phones get simple rounded corners and no veins.
**Type:** Federo (OFL, licence in `app/saga/`), titles only. Scripture stays Alegreya.

**Weak:** a whole page of one shape can get samey, and seen fast it can read as a flag. While opening, the verse card shows the app's own round corners (set in grow.js). The fallback is written but not seen.
**Needs painted art:** card pictures composed with the subject on the right, bark detail for the stem, the Great Tree's real knots.
