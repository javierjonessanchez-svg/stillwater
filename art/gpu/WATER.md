# Next method: water the way studios do it (started 23 Dec 2026)
1. **Guide:** real water simulated in Blender (`water.py`: a stone box of water struck from below, on a lake). Used for shape and timing only.
2. **Key drawings** over the guide: one silhouette for the whole splash, coloured lines (never thick black), 2-3 flat tones, white only on edges and thin sheets.
3. **In-betweens:** fast up, slow at the top, break into drops, fall, jet up the middle after the hole refills.
4. **Compositing last:** glow, soft light, colour, slight blur. Never drawn into the picture.

**Surface water (ripples, reflections) is a separate job from splashes.** For it, see technique 9 in `CODE-EFFECTS.md`: slow waves, small rings and event rings added into one slope that bends what is below. Finish with flat colour steps, not soft shading, or it looks like clay again. It does not solve the splash: that still needs the steps above.

Mistakes the owner circled, not to repeat: one drop shape copied, thick black outlines, foam as a row of stickers, straight cut edges, separate parts stacked.

`water.py` fails in the pip version of Blender (its fluid part is broken there) and is NOT yet tested in desktop Blender. Run: `blender -b -P water.py -- 96 48 cachefolder` (detail, frames, folder). Start at 64 to check it.

Sources: ufotable builds waves in 3D, then draws 2D keys on top (thepopverse.com interview); Ozawa Kazunori, *Animation no Effect Sakuga Technique* (Genkosha 2019), water chapter and his water column article (genkosha.pictures); Joseph Gilland, *Elemental Magic* 1 and 2 (vary shapes, avoid symmetry, second jet up the middle). Read as search excerpts, not in full.
Character idea kept: Jonah's great fish.
