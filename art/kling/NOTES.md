# What the owner's fight clip does (30 fps, studied frame by frame)
- Impact ink frames keep the **same composition as the colour shot**. The picture turns to ink; the camera does not jump.
- Main hits (frames 122-125, 351-353, 989-991, 1306-1309): 2-4 frames in all, each drawing held 1-2, polarity swapping once or twice.
- Before: 1-3 frames of flat glow coming in. After: colour returns on the same pose, which is held 8-12 frames, then a wide shot or a smear.
- Strokes come from one off-centre point, dragged mostly to one side, with large empty areas.
- Softest hit (582): thin lines only, one frame. Strength is graded, so not every hit gets the full treatment.

# What the first Kling 4.5 draft taught us (24 fps, 5 s, 20 credits, prompt in volcanic-prompt.txt)
Timing to copy in our own version (frame numbers at 24 fps):
- 0-46 knocks: the whole box leaves the ground and lands tilted; a hot seam opens under the lid each time. Each pose is held 2-3 frames.
- 48-68 hush: 20 frames dead still. Cracks go out, only the gem glows, ground light goes out too, sky darkens.
- 69-71 trigger: gem swells (1), eight-point flat yellow star (1), solid flat yellow screen (1).
- 72-73 black on white, lid lifted a hand's width, chest solid black, edges torn to the right.
- 74-76 white on black: burst out of the seam (2), then one much bigger drawing (1).
- 77-78 black on white: broad brush slabs leaning up and right, chest half dissolved.
- 79-80 thin open line drawing, nearly empty. The weakest drawing comes last, so colour returns with full force.
- 81-86 colour back on the same pose, flat orange sky, black ink flecks flying; box still in the air, hard shadow below it.
- 87-93 box lands, ring of flat dust; sky fades back to dusk by 97.
- Flame: narrow tall spire first, then wide. New shape every 2-3 frames. Tips curl over like hooks, pinch off and drift up as separate pieces.
- Flames have tight necks and hooks. Ours was a smooth cone. That is the main thing to fix.

## Second reference clip (1:56, 24 fps, sent by the owner 23 Dec)
Technique only. Its people are not used: our art rules rule out picturing Jesus and copying characters.
Read frame by frame; numbers are its frames.

| What it does | Frames | What we take |
|---|---|---|
| The hit lands in **full colour first** (104-108), then 6 pen drawings, one frame each: thin, thin, heavy, thin, torn black, pale (109-114), then the same colour pose again | 104-116 | The object never changes pose during the ink. The line weight changes, not the picture |
| Everything goes black shape on **one flat colour** for the wind-up | 576-633 | Flat colour and black shape as the breath before the ink |
| Big hit: contact is held 4 frames, then thin / heavy / thin / heavy on twos, then heavy held 6 | 638-654 | The paper stays white throughout, so it has force without flashing |
| Cut straight from the hit to something small and silent | 655 | Quiet right after the loudest drawing |
| Cut in half, then **held still 24 frames**, then cracks, then four drawings torn outward from the middle | 703-742 | The torn-outward drawing (`rush` in `frames/ink.py`) |
| Rocks fly past the camera, big ones dark and near | 743-775 | Later: shards past the camera after a break |
| One white cone from a tiny source, colours flipped for a single frame | 2199-2212 | Later: a beam opening for the Lock chest |
| Background smeared to straight stripes, object sharp | 1654-1662 | Later: a fast rise |

Left out: black/white swapped on every frame (1401-1406). It flashes faster than the 3-a-second safety limit.

## Third reference clip (0:43, 30 fps, sent by the owner 23 Dec): camera, attacks, sharpness
Technique only; its characters are not used.

| What it does | Frames | What we did with it |
|---|---|---|
| Low, tilted camera with a curved lens on almost every wide shot | 208-380, 658-726 | `low-angle`, `roll`, `lens curve` in `frames/play.py` |
| Crash zoom from far overhead to the face in 2 seconds, then an extreme close-up held still | 568-657 | Creep into the lock's drop before the big hit |
| Impacts are 2 frames, back to colour for 8, then 6 more | 710-711, 720-725 | Hits of 2, 2 and 5 frames instead of one long one |
| After the release, a held drawing with a tight shake that repeats every 5 frames | 777-866 | The same 5-step shake, fading out |
| Cuts from the blast to something tiny and calm | 728 | Later |
| Camera circles the figure while power builds | 388-470 | Needs a guide clip with that move; a flat drawing cannot turn |
| Orange edge light round the figure against blue | 598-726 | Later: edge light on items |

## Fourth reference clip (elements and textures)

38.5 s. We take the way things are drawn, never the characters or creatures.

| What it does | What we take |
|---|---|
| Gold blade: flat gold, thin dark veins, red-orange glow near the grip | Heat colour runs from the grip outward; veins, not shading |
| Ice: big flat facets, white rim lines, dark thin cracks, cold mist | Facets in 4 to 5 blues, one white edge, chips floating |
| Fire like liquid gold: long ribbons with dark orange outlines, holes in it | Fire and water as ribbons with inner streaks, never fuzzy |
| Lightning: one thick trunk, thin branches, seen again in the water | Reflections double the power of any effect |
| Cold teal night against small warm lanterns, out of focus | One warm light in every cold scene, and the reverse |
| One drop falls, rings spread over black water (frames 955 to 982) | Our opening beat: quiet first, then power |
| Impact group, frames 740 to 746: white with a small figure, dark red, white with torn bands, yellow and black | Each picture in the group is a different idea and lasts 1 to 2 frames |
| Vertical light cut that splits the ice in two | A clean straight cut of light opens a chest |

## Free anime generators, checked 23 Dec 2026 (search summaries, not the companies' own terms pages)
| Tool | Free plan | Free output in the app? |
|---|---|---|
| OiiOii | small check-in credits; sources disagree on whether free users get video at all | rights tied to paid plans |
| PixVerse, Vidu, Hailuo, Kling | small credits, watermark | no, non-commercial |
| Pika | no free credits | no |
| Wan 2.2 (open model, Apache 2.0) | free, needs a strong graphics card | yes |
| Canva, engine H3 Max, style "anime" | uses the monthly AI allowance; 5-15 s, 9:16, 768p, sound | summaries say you own the output; keep the AI marking; sources conflict on free plans, read the terms before shipping |

Free non-commercial clips are for looking at and learning from. Tracing one is still a copy of it.
Water research: woodblock (Hokusai) water, 3D waves first and then hand-drawn key frames, line thickness tuned by trial; big moves are creatures and giant waves.
