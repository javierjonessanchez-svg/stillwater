# Weapons

Drawn from scratch with `forge.py` (flat shapes, two tones, thin ink). No outside pictures.

- `python forge.py name outdir`: moonwater, refiner, storm, snow, star, lamp, sickle, cubit.
- Each weapon is three layers and a small file: `-back.png` (goes behind the hand and body), `-front.png`, `-glow.png` (light, added on top), `.json` (grip point, canvas size, one or two hands). All are drawn to one scale: the avatar is 2100 units tall, so any weapon fits any avatar of that height.
- To equip: put the grip point on the hand's point, turn, scale by avatar height / 2100. Order: back, body, front, fingers, glow. `tryon.py` does this on the chosen avatar, which shows the method works.
- The avatar needs: one point and angle for each hand in every pose, and the fingers as their own layer.
- Straight swords are always shown turned 20 degrees or more, so they never read as a cross.
- Sources for shapes: katana, tachi, nodachi and naginata proportions (Wikipedia, Japanese sword); bronze sickle sword about 26 in with the outer edge sharp (Biblical Archaeology Society library); Ehud's blade, double-edged, a cubit long (Judges 3:16).
