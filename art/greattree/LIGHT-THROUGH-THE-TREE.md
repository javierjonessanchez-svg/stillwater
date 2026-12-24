# Light through the tree: the first still
**The owner picked this on 24 Dec** as the first picture to make on the PC. The pick is the idea "light through the tree". The details below are Claude's proposal, not approved.
`light-layout.jpg` is a rough layout mixed from the two draft pictures. It shows **where** the light is, not how it should look.

## The idea in one line
You give the tree a coin. The light goes **down** to the water first, the water answers, and then the tree drinks the light back **up** and wakes.

**Why down first:** a tree "planted by water" lives from its roots (Psalm 1:3, Jeremiah 17:8). What you learned sinks in, then it grows. It also makes one thing cause the next, which is what the owner liked in the Koinox and diamondart pieces.

## The whole moment, for later (about 2.8 seconds, a tap skips it)
| Time | What happens | Feel |
|---|---|---|
| 0.0 | the picture dims, the coin rises and touches the knot | quiet |
| 0.4 | nothing | held breath |
| 0.6 | the knot cracks. One or two short black and white impact frames, with the knot as the hero | the hit |
| 0.7 | light drops down inside the cracks, faster and faster, through Faith's hollow to the root | falling |
| 1.1 | it touches the water. A wide, low ripple runs out. The traveller's reflection breaks | the answer |
| 1.3 | light climbs back up the grain, wider and slower, with a bright thin edge in front | drinking |
| 1.9 | it passes the open knots and reaches the new one, which opens like a lantern. Leaves unfold behind the edge, not all at once | waking |
| 2.3 | everything settles, the verse fades in | the point of it all |

Each coin wakes the limb **as far as its own step**, with a small cluster of leaves. The limb's last step opens the full crown of leaves and its lamps. So every coin shows, and the third is the big one.
This differs a little from `notes/saga-journey.md` on `main` (there: light runs down, then the limb wakes; 2.4 seconds; one bright frame). Tell the owner before changing that plan.

## The still to make: 1.8 seconds in
- **Wisdom's limb** (second from the left). It is the gold one, so the open question "mostly gold or six colours" doesn't block this picture.
- Second of its three steps. Below the edge: awake. Above it: grey and bare. Both states and the cause in one picture.
- **From the top:** crown in cloud and asleep · the bright edge just above the second knot, 5 to 9 new leaves opening behind it · embers in the cracks down to Faith's hollow · light on one root · a broken ripple running off both sides · the traveller, tiny, looking up.
- Upright phone, 1179 x 2556. Outline of the tree exactly as in `awake.jpg` and `asleep.jpg`.

## How it must look
- **Drawn anime background, not a photo or 3D:** clear flat shapes, about five tones per material, painted bark texture inside them, thin coloured edges.
- **Light is inside the wood.** Only cracks and gaps glow, like embers under ash. The bark plates stay dark and catch a little warm light on their edges.
- **Starting colours:** black `#121212`, charcoal `#232122`, deep brown `#3a2418`, bronze `#8a5a2c`, ember `#e07b2a`, gold `#e9b04c`, near-white only at the front edge `#ffe9b8`. Shadows go to deep brown, never blue.
- **Leaves:** clusters with a clear drawn edge, hinged at the stem, each open a different amount.
- **Water:** the ripple is broken light on black water. Never a closed glowing ring: that looks like a halo.

## What is wrong in the layout, so don't copy it
The glowing line round the limb. The knots are flat discs, not carved lanterns. Cracks look like noise instead of bark. No new leaves. Hard band at the horizon and flat paper mountains. Sky a bit blue: make it warm charcoal.

## Steps on the PC
1. After the tools list is approved: load `asleep.jpg` as the base, `light-layout.jpg` for the light, and the depth and limb masks in `page/` to hold the outline.
2. Redraw it in the anime image model at **low to medium strength**. Try 4, keep the best. The outline must not move.
3. Repaint four parts bigger, then put them back: the front edge with its leaves, the knots, Faith's hollow with the root, the water with the traveller.
4. Put the light on as its **own layer**, following the grain. `go.sh` makes the wood again: `wood.py` saves the grain direction (`g`) and the cracks (`k`). Keep the base without light as well: the moving version needs both.
5. Check it at 393 px wide, then on a dark page (`#121212`) and a light one (`#ececec`).
6. Show the owner **one** picture next to the draft. No movement before a yes.

**Starting words for the model:** *anime film background painting, colossal ancient tree rising from black still water, twisted bronze and charcoal bark, one great limb waking with ember light glowing inside the cracks of the bark, bare grey branches above, a few small golden olive leaves opening, tiny cloaked traveller with a lantern on a root, warm charcoal clouds, clean shapes, painted texture, quiet awe*
**Leave out:** *photo, 3d render, clay, plastic, neon lines, lens flare, star sparkle, halo, glowing ring, runes, face, dragon, snake, blue night, text, thick outlines*

## It passes only if
- a stranger can say "light is climbing up the tree" without help
- it looks drawn, also when zoomed in
- the light comes from inside the wood
- nothing looks cut out and pasted on
- no star, halo, cross shape or neon
- it is clearly the same tree as the draft
- it works on both page colours

## Later, only after a yes
Best route to test: a small live effect in the app, not a film. Two pictures (asleep, awake), one map that says **when** the light reaches each point, and a small shader. That gives all 23 steps from one set of files instead of 23 films. The tappable page in `page/` already works in this simple way. With reduced motion on: a plain fade.
