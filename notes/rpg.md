# RPG track: state and next steps
**Hidden from users for now.** `READY=false` in `app/hero/hero.js`. Opening the app once with `#character` turns it on for that phone as a preview (toy art, plain chest).

**Works and is tested:** XP, levels, titles, banners, bag, attributes, weekly missions, hidden treasures in 14 verses, four chests with visible odds (Traveller, Silver, Royal, Christmas), five tiers, no repeats, sync, friends' characters. Decided: missions earn chests, no currency, nothing costs money, nothing is ever lost, off switch in Settings.

**The owner's verdict on the art:** "I don't quite like the design of the avatar and the items on it, make it less cartoony. Maybe try different styles, like anime, more realistic and other styles, not so small and cartoony." Then: "The ideas for the items are good tho, but adapt them to the different new styles."

## On the `art` branch, folder `art/`
- `style/BRIEF.md`: the look test. Four styles were started and cut off early: `anime`, `painted` (rendered layers with Blender's Python module `bpy` from PyPI and a CC0 body), `ink`, `three` (real-time 3D from openly licensed models). Only scraps of code exist.
- `loot/<ancient|fantasy|feast|modern|nature>/`: about 200 item ideas with toy-style drawings. `pack.js` holds names, tiers, lines and verses; `ancient` and `feast` also have `items.json` with a written description of each piece.
- `chest/chest.js`: chest opening, 4 kinds x 5 tiers. The motion is excellent (light leaks in the tier's colour before the reveal; see `chest/strip.png`). It still has the toy look. It should become premium: aged wood, engraved silver, lacquer and gold. Same exports as `app/hero/chest.js`: `CSS`, `chest(kind,{w})`, `openChest(host,{kind,tier,art,name,line,calm,sound})`. Unreviewed.
- `avatar-toy.js`: the old character. Known flaws: `idle:false` strips only one-letter animation classes, and mirrored feet stay still.

## Next
1. Finish the four look tests and show the owner one picture that compares them. **Let the owner choose before drawing 200 items.**
2. Redraw the character, starter clothes, armour of God and top-tier fantasy pieces in that style, then the rest pack by pack.
3. Put in the restyled chest, set `READY=true`, list the packs in `packs.js` and in `sw.js`, extend `game.test.mjs` to pack items (verses exist, ids unique, tiers and slots valid).
4. Easter eggs still to wire: hold the Home lamp 1.2 s, a Christmas hat 24 Dec to 6 Jan, Easter lilies.
5. Limited Christmas items should be out well before 6 January.
6. Friends' characters need the owner to run `supabase/update-1.sql`.

Paid image tools: ask the owner first and give the cost.
