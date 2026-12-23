# Chest openings drawn frame by frame

A guide clip gives poses and timing. Every frame is then drawn new at 1080 x 1908 as flat shapes from one pot of paints, with our own marks added.

1. `own.py align guide clip` follows the guide's camera
2. `own.py paints guide clip x "frames"` mixes the paints once per film
3. `own.py gem guide clip x` finds the lock's stone (volcanic only)
4. `own.py draw guide clip out "frames" [--mask]` draws at 2160 x 3816: flat colour shapes first, then thin dark and bright lines on their own layer
5. `ink.py` makes impact drawings from our own drawings: `shape`, `thin`, `heavy`, `rush`, `burst`, `night`
6. `play.py clip out sound film.mp4 [slow from to] [check]` plays them by the clip's `sheet.json`: order, holds, sound cuts and camera moves. Output 1080 x 1908. `check` is a quick small run that only counts flashes

Flashes: at most 3 a second. The "together test" (a quarter of the screen changing at once) is the guideline's own and must pass. The first number is stricter and also counts moving lines and flames.

`volcanic/`: stone and fire chest. Ours: the water drop in the lock, ripple rings on landing, painted sky and ground, impact drawings, camera.
`geode/`: crystal chest with a breastplate. Ours: the drop on the breastplate and lock, the starting picture, impact drawings, camera.
Numbers from 200 up are `ink.py` drawings.

Guides came from Kling AI. Its clips and the drawings traced from them stay out of this public repository. Its terms ask for a visible "Kling AI" credit and written permission for commercial use, so settle both before these go in the app.
`redraw.py` holds the pen and paint steps. `film.py` is the older version that kept the guide's background.
