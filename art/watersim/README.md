# Next method: water the way studios do it (started 23 Dec 2026)
1. **Guide:** real water simulated in Blender (`bake.py`: a stone box of water struck from below, on a lake). Used for shape and timing only.
2. **Key drawings** over the guide: one silhouette for the whole splash, coloured lines (never thick black), 2-3 flat tones, white only on edges and thin sheets.
3. **In-betweens:** fast up, slow at the top, break into drops, fall, jet up the middle after the hole refills.
4. **Compositing last:** glow, soft light, colour, slight blur. Never drawn into the picture.

Mistakes the owner circled, not to repeat: one drop shape copied, thick black outlines, foam as a row of stickers, straight cut edges, separate parts stacked.

`bake.py` does not run in the pip version of Blender (its fluid part fails: 'LevelsetGrid' has no attribute 'setConst'). NOT tested in desktop Blender. Run there: `blender -b -P bake.py -- ...` needs its argument line changed first (it reads sys.argv[1:4]: resolution, frames, cache folder).

Sources: ufotable builds waves in 3D, then draws 2D keys on top (thepopverse.com interview); Ozawa Kazunori, *Animation no Effect Sakuga Technique* (Genkosha 2019), water chapter and his water column article (genkosha.pictures); Joseph Gilland, *Elemental Magic* 1 and 2 (vary shapes, avoid symmetry, second jet up the middle). Read as search excerpts, not in full.
Character idea kept: Jonah's great fish.
