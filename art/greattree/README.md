# The Great Tree, draft 1
A 3D-built guide with a painted filter, not final art. Nothing here is approved yet.

- `awake.jpg`, `asleep.jpg`: the same tree in both states, so they line up exactly.
- `page/`: the page shown to the owner. `awake/asleep.webp` plus masks: m1 = wisdom, knowledge, courage; m2 = perseverance, self-control, kindness; m3 = love, depth.
- `go.sh python workdir scale samples voxel`: grow, fuse, render, finish (quick test: 1.5 16 .15; final used 2.6, 36 awake / 30 asleep, voxel .115). Then `paint.py ... id` and `masks.py`.
- Steps sit on the app's own button positions (`app/hero/road.js`).

Still weak: leaves are dabs and hide a few steps (knowledge, self-control, perseverance, wisdom); step lights are plain discs, not carved lanterns; a hard band shows at the horizon; limbs lack their own objects; not hand-drawn anime yet.
**First still on the PC, picked by the owner:** `LIGHT-THROUGH-THE-TREE.md`, layout in `light-layout.jpg` (made by `layout.py`).
Idea for using a coin (`art/gpu/CODE-EFFECTS.md`): light runs along the wood grain, leaves wake when it reaches them, one ring crosses the water. `wood.py` already stores the grain, `masks.py` the limbs.
Next, on the PC: repaint over this with the drawing model, keeping the outline. One still approved before anything moves.
