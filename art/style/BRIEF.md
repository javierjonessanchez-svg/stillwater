# Look test for the character (shared by four artists)
The owner saw the first character (`../artA/sheet2.png`, big-headed glossy toy) and said: "I don't quite like the design of the avatar and the items on it, make it less cartoony. Maybe try different styles, like anime, more realistic and other styles, not so small and cartoony." The app itself should still feel smooth, polished and attractive, for ages 13 to 60, not childish.

Each artist makes the SAME picture in a different style so the owner can choose. This is a look test: spend everything on quality, not on the number of items.

## Draw
Two adults/older teens, proper proportions (about 7 to 7.5 heads tall, natural hands, no giant heads or giant eyes), relaxed heroic three-quarter or front stance, each in these four outfits:
1. **Everyday, Bible times**: linen tunic, woven belt, travel cloak, sandals, shepherd's staff.
2. **Armour of God** (Ephesians 6): helmet, breastplate, belt, boots, round or tall shield, sword. Believable first-century metal and leather, no cross, no crusader look.
3. **Top-tier fantasy**: volcanic armour with light burning in its cracks, a sword of living fire, embers around the body. Jaw-dropping, like a hero in a big-budget game.
4. **Christmas, limited**: long winter coat with fur trim, scarf, gloves, glowing lantern, falling snow. Elegant, not a Santa costume.
Person A: man in his twenties, brown skin, short curly dark hair, short beard. Person B: woman in her twenties, light olive skin, long dark hair (loose or braided). Modest clothes.

## How it has to work
It's a dressing game: head, body, waist, cloak, back, hand, off-hand, feet, companion and aura must be separate layers that can be swapped freely, on any skin and hair. So build with a fixed pose and shared anchor points, never one flat picture. Skin tone, hair and eyes are settings. Vanilla JS/SVG/canvas only unless your task says otherwise; no scripts from other sites; no copied characters or trademarks. It must look good about 330 px tall on a phone, in front of the app's painted lakes (/home/user/stillwater/app/scene.js), and as a 44 px face. Gentle idle life: breathing, cloth and hair moving, flames, blinking.

Not allowed: anything sexy, halo, angel wings, crosses, demons, skulls, gore, Jesus or God pictured.

## Work and deliver (only in your own folder; read others' folders, never edit)
- `avatar.js`: `draw(look,{w})` like ../artA/avatar.js if your medium allows, with those four outfits as mixable parts.
- `sheet.png`, at most 2000 px wide: both people in all four outfits, full body, on a dark app-like background; one large close-up of a face; one mixed outfit proving the parts swap; and 8 item icons.
- `phone.png`: 393x852 at 2x, one character standing in front of one of the app's painted scenes.
Render with Playwright (NODE_PATH=$(npm root -g), chromium preinstalled) and look at your own work at full size at least four times. Judge it against real published games in your style, and be hard on: faces (the hardest part, and what people notice first), hands, anatomy, flatness, stiff symmetry, generic look. If something looks amateur, simplify it until it looks deliberate.
Final reply under 120 words: what works, what doesn't, how long about 150 more items would take in this style, and whether you honestly recommend it.
