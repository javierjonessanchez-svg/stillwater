# Effects drawn by code: what we learn from Koinox (23 Dec 2026)
The owner asked to study github.com/koinoxlovesentropy and bring the good parts into our style. **Notes only. Nothing here is built, animated or approved.**

Studied from the source and the author's own preview pictures. **None of it has been run by us:** movement below is read from the code, not watched. ice-flower was read whole; the others in the parts named here.

| Piece | What it is | Worth to us |
|---|---|---|
| flame-lily | an inked bouquet woven by two sparks, then burned | **Most.** Flat drawn colour, made by code |
| ice-flower | a crystal hits a frozen lake, opens as a flower, wakes the lake | **Most.** Impact, opening, light spreading |
| koi-pond | rain, koi and lanterns, drawn with text characters | water rings and light on water |
| vagabond | a manga panel that burns into a page | the burning edge only |
| higanbana | a lily made of a million points | the springy opening |

All five are Python; three (flame-lily, ice-flower, koi-pond) draw on the graphics card with GLSL, no 3D engine. Those three need OpenGL 4.3 and are tested by the author only on Windows with an NVIDIA card.

## The big lesson
These look good because **one event causes the next**: hit, frost runs out, shards open, heartbeat, ring crosses the lake, each flower wakes when the ring arrives. Nothing just "plays". Our chests should work the same way: the impact is the cause of everything after it.

It also answers "image cutouts": in ice-flower the crystal and the flower are the same grains. Every grain has a place on both. So the chest does not vanish while an item fades in. **The chest becomes the item.**

## Ten techniques, and where to find them
| # | Technique | In their code | How it works |
|---|---|---|---|
| 1 | **Flat ink colour from a 3D shape** | flame-lily `MESH_FS`, "pixel paint" | light becomes one number, cut into 5 steps; each step is a hand-picked colour. Shadows change hue (purple, wine, red, orange), not just darker |
| 2 | **Unsteady hand** | same, `hand` and `streak` | fine noise along the veins pushes the shadow edge, so it follows the form like a brush |
| 3 | **Thin coloured outline** | flame-lily `PIXEL_FS`, `ln` | every part has a number; a line is drawn only where a nearer part meets a farther one. Dark plum, never pure black |
| 4 | **Held drawings, smooth camera** | flame-lily `POSE = 15` | the subject moves at 15 poses a second, the camera at 60. This is anime timing |
| 5 | **One thing turns into another** | ice-flower `make_grains`, `gather`, `GRAIN_VS` | grains travel round an axis, not in straight lines, and land part by part |
| 6 | **Impact with weight** | ice-flower `crystal`, `camera`, `frost` | falls faster and faster, sinks into the ground, camera shakes about a tenth of a second, cracks shoot out then slow |
| 7 | **Light that travels** | ice-flower `wave`, `ICE_FS` "sparks of light" | things wake when the ring reaches them; inside a petal the light runs along the veins |
| 8 | **Growing and burning edges** | ice-flower `left`; flame-lily `burnOf`; vagabond `Burn` | each point has a time it appears and a time it burns. The edge is ragged, bright and thin, with char just behind it |
| 9 | **Water surface** | koi-pond `surf` in `SCENE_FS` | slow waves, small rain rings and big event rings add up to one slope, which bends what is below and stretches lamp light on top |
| 10 | **Soft follow-through** | flame-lily `Sway`; higanbana `spring` | stems and petals are springs. They lag, go a little too far, settle |

Loops are seamless because each moving thing repeats a whole number of times per loop.

## In our style
| Theirs | Ours |
|---|---|
| big pixels, text characters | **leave out.** Take steps 1 to 4 at full sharpness |
| navy and teal night | charcoal, black, bronze, ember gold |
| four-point glint (`star`) and ring flash at the hit | **leave out:** star burst, and can read as a cross. Our ink impact frames go here instead |
| no impact frames | crystal-chest style: black and white, short, more than one moment, only the hits |
| Musashi panel | **leave out:** it is Takehiko Inoue's art. Only the burning edge idea is useful |

## Ideas for Stillwater, best first
1. **Great Tree, using a coin** (7, 8). The knot cracks, light runs down the grain to the trunk and out over the water as one ring. Leaves wake when the light reaches them. Our tree already has the grain direction and limb masks (`art/greattree/`: `wood.py`, `masks.py`), so it fits best.
2. **Chest becomes the item** (5, 6). Crystal: the shards that break are the plates of the armour. Volcanic: embers climb round an axis and land as the blade, tip last. Lake: the ring on the water draws the reflection, then the real chest follows it. Each keeps its own opening.
3. **Inked look over the Blender guide** (1, 2, 3, 4). Try on one weapon first. If it holds, equipment gets one look from every angle, which matters for wearing items.
4. **Volcanic chest burns open** (8): the lid burns away from the lock outward. The edge does the work, no explosion needed.
5. **Saga water under the tree** (9): lamp light stretched on black water, one ring per opened step.
6. **Royal chest** (7): total silence, then one heartbeat of light through the seams. The stillest opening.
7. **Verse of the day backgrounds** (9, 10): a slow loop with one small event. Quiet, so reading comes first.
8. **Limited items:** Christmas, frost branches that grow and heal (ice-flower `branch`, `frost`); Easter, blossom opening in a wave.

Not for this: faces, hands, avatars. Code is strong at light, water, grains and hard shapes, weak at people.

## Steps on the PC
Do these after the tools list is approved. **One still before any movement.**
1. Read the code of the piece before running it, then run it from its own folder: `pip install -r requirements.txt`, `python ice_flower.py`. Watch with the owner; ask which moments they like. `--snap 0.42,1.0` saves stills.
2. Still A: one approved weapon from `art/weapons/` with techniques 1 to 3. Five colours per material, chosen by hand. Line about 1 px at phone size.
3. Put it beside `art/style/gen/pair.jpg` and the crystal chest. Owner says yes or no.
4. Still B: the Great Tree, half awake, light running in the grain.
5. Only after a yes: 2 to 3 seconds of idea 1. Subject on 12 to 15 poses a second, camera smooth, then the flash check (`art/frames/play.py ... check`).
6. Decide film or live (below), then test on the owner's iPhone.

**Checks:** it reads as a drawing at phone size; no star, no thick black, no clay shading; one cause leads to the next; the hit is the chest or item; at most 3 flashes a second; a plain fade when reduced motion is on.

## Film or live in the app?
Their code cannot go into the app as it is: phone browsers have no OpenGL 4.3, and it draws about one to two million grains.
- **Default: render on the PC, ship a short film.** Same look on every phone. Size guide in `PLAN.md`.
- **Live only for small things:** light running through the tree masks, water rings, a few thousand grains. The tap-to-wake page in `art/greattree/page/` already does the first one. To be measured on the iPhone.

## How this fits the plan
A third way next to the image model and Blender, not a replacement:
image model = key drawings, people, painted places · **code = light, water, grains, crystal, burning edges, inked objects** · Blender = guide and camera.
**Risk:** our earlier code-only water and fish were turned down as clay and cutouts. What was missing is techniques 1 to 4. Prove them on one still before trusting this with a whole chest.

## Licence
Code is MIT, (c) 2026 koinoxlovesentropy: we may use and change it, also commercially, if the copyright and licence text stay with any copied part. Learning the method and writing our own needs no notice. Don't copy a whole scene: ours must be our own idea. If code is copied, add its licence in a file beside it. Music in the Instagram versions is not included.
