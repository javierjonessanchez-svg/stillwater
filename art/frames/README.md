# Chest openings drawn frame by frame

A guide clip gives poses and timing. Every frame is then drawn new at 1080 x 1908 as flat shapes from one pot of paints, with our own marks added.

1. `own.py align guide clip` follows the guide's camera
2. `own.py paints guide clip x "frames"` mixes the paints once per film
3. `own.py gem guide clip x` finds the lock's stone (volcanic only)
4. `own.py draw guide clip out "frames" [--mask]` draws
5. `ink.py` makes extra impact drawings from our own drawings: `shape`, `thin`, `heavy`, `rush`
6. `play.py clip out sound film.mp4 [slow from to]` plays them by the clip's `sheet.json` and counts flashes (limit 3 a second)

`volcanic/`: stone and fire chest. Ours: the water drop in the lock, ripple rings on landing, painted sky and ground, four impact drawings.
`geode/`: crystal chest with a breastplate. Ours: the drop on the breastplate and lock, the starting picture, the flat blue and burst drawings.
Numbers from 200 up are `ink.py` drawings.

Guides came from Kling AI. Its clips and the drawings traced from them stay out of this public repository. Its terms ask for a visible "Kling AI" credit and written permission for commercial use, so settle both before these go in the app.
`redraw.py` holds the pen and paint steps. `film.py` is the older version that kept the guide's background.
