Shared posed people (CC0 MakeHuman data) in base/: man.glb, woman.glb (textured) and .obj (same meshes, metres, Y up, facing +Z towards the viewer, feet at y=0, origin between hips).
Separate meshes: skin_visible (head, hands, feet only), undersuit, tunic, eyes, eyebrows, eyelashes, hair. Both are always dressed (project rule): body faces under the clothes do not exist, so never remove undersuit/tunic without putting other opaque clothes on.
Same contrapposto pose for both: body turned 24 deg to the viewer's left, weight on the viewer's-right leg, right hand (viewer's left) curled round a near-vertical grip, left hand relaxed.
*-joints.json holds every posed bone head/tail in the same space (e.g. "wrist.R____head", "finger3-1.R____head", "head____tail") for anchoring items; grip axis runs finger5-1.R -> finger2-1.R.
Meshes are quads without subdivision: use 1-2 subdivision levels. Skin UVs are standard MakeHuman; textures (WebP) in base/tex/.
