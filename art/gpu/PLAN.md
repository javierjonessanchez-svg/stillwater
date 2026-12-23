# Plan for the PC with a graphics card (23 Dec 2026)
Figures and licences come from search summaries. **Open each model's own licence page before downloading it.** Ask the owner before installing anything.

## The line: same order as an anime studio
| Step | Studio | Us |
|---|---|---|
| 1 Storyboard | director | one line per beat, below |
| 2 Guide | 3D layout | Blender: chest, camera, real water (`water.py`). Grey, never shown |
| 3 Key drawings | genga | 4-6 stills per chest from an anime image model, over the guide. **Owner picks here, before any video** |
| 4 In-betweens | douga | Wan 2.2 between two approved keys, short pieces of 1-2 s |
| 5 Clean-up | shiage | hold drawings on twos, fix flicker, one palette per chest |
| 6 Impact frames | genga | ours: `art/frames/ink.py`, made from the clip's own frames |
| 7 Compositing | satsuei | glow, light, camera shake, sound; `play.py` with the flash check (3 a second at most) |

**Third way, added 23 Dec (owner's find): effects drawn by code.** Light, water rings, grains, crystal, burning edges and inked objects can be written as shaders, free and fully ours. Method, ideas and first tests: `CODE-EFFECTS.md`. It feeds steps 2, 6 and 7. People and painted places stay with the image model.

## Tools
| Job | First choice | Licence | Card memory |
|---|---|---|---|
| Key drawings | Animagine XL 4.0 | OpenRAIL++-M, commercial allowed | about 8 GB |
| Changing a drawing, same chest from new angles | FLUX.2 klein **4B** (not 9B: non-commercial) | Apache 2.0 | about 9-13 GB |
| In-betweens | Wan 2.2 5B, or 14B compressed | Apache 2.0 | 8 GB / 12-16 GB |
| Following the Blender guide | Wan 2.2 Fun Control (outline, depth) | CHECK | as Wan |
| Upscaling | to choose and test | CHECK | - |

**Not used:** Anima and NoobAI (reported non-commercial). MiniMax H3 at home: its licence is reported to exclude the US, UK, EU and South Korea. Free web tools with non-commercial output: look, don't trace.

## Speed without losing quality
1. Drafts small and fast (Lightning add-on, 4 steps, about 480p). Finals full steps (20) without it: the fast add-on costs some quality.
2. Fix the still first. A bad key drawing never becomes a good clip.
3. Change one setting at a time, keep the seed, note it next to the clip.
4. Same picture size for both key drawings, or the change of size causes errors.
5. One short clip approved before a batch. Batches overnight.

## One look
When about 20-40 drawings are approved, train a small style add-on on them (12 GB+ for pictures). **Never train on Kling clips or the volcanic and crystal drawings made from them:** Kling's terms bar derivatives. Our weapons and approved new keys are safe; check vidIQ's terms before using the avatar pictures.

## Every chest opens its own way
| Chest | It opens by | Impact frames | What comes out |
|---|---|---|---|
| Lake | the reflection opens first | page split at the waterline; ink rings | great fish (Jonah), then the katana |
| Volcanic | pressure: glows, bulges, bursts | black page, one white crack | fire greatsword |
| Crystal | grows shut, then shatters | shards in white on black | crystal armour |
| Storm | lightning finds the lock | whole page negative, one bolt | bow or spear |
| Desert | sand buries it, wind uncovers it open | grain, half-erased lines | sickle sword |
| Royal | seals break one by one, in silence | one very still frame, no speed lines | rarest item |

**Rule for all of them (from `CODE-EFFECTS.md`):** the impact causes everything after it, and the chest turns into the item instead of one fading out and the other fading in.
| Chest | Idea to test |
|---|---|
| Lake | a ring crosses the water and the reflection wakes where it passes |
| Volcanic | the lid burns away from the lock outward; embers land as the blade |
| Crystal | the broken shards are the plates of the armour. Keep its impact frames |
| Storm | the bolt leaves branching light in the metal, which then opens along it |
| Desert | grains of sand settle into the sickle sword |
| Royal | one heartbeat of light through the seams, nothing else |

These are ideas, not approved. The last three in the first table are proposals: the owner has not chosen them.

## A clip passes only if
- the splash is one silhouette, not parts; no two drops alike; lines thin and coloured, no thick black
- no goofy star burst; impact frames short, more than one moment
- the chest keeps its shape from first to last frame
- it reads at phone size, and holds up frame by frame
- none of the banned images (crosses, wings, halos, demons and the rest in the notes)

## Before the first drawing: our style guide (owner asked for this)
Learn how it is done from real sources, write it as rules, then draw our own.
1. **Sources:** Ozawa, *Animation no Effect Sakuga Technique* (e-book, paid: owner decides); Gilland, *Elemental Magic* 1 and 2 (paid or library); the authors' and studios' own articles and interviews; public domain Hokusai prints; clips the owner sends. No pirated scans.
2. **Study:** step through clips frame by frame. Measure: how long each drawing is held, number of tones, line colour and thickness, share of white, how the shape grows and breaks, camera moves, length of each impact.
3. **Write:** one page of rules per element (water, fire, crystal, lightning, sand), each with a number to check against.
4. **Test:** draw one still per element by the rules. Owner compares it with the reference side by side.

Line we keep: rules and measurements, yes. Tracing frames, or training a model on another studio's frames, no. Only our own approved drawings train the style add-on.

## Film size on phones (measured 23 Dec on the crystal film, about 5 s, with sound)
1080 wide, h264 crf 28: 2.8 MB. 720 wide, crf 24: 2.5 MB. The ink frame looked clean in both. The limit of 1.5 MB in `notes/two-styles.md` looks too tight for this style; 3 MB is realistic. Not tried: newer formats (HEVC, AV1), which may be smaller but need checking on iPhone.
