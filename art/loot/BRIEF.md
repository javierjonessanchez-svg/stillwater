# Loot pack brief (shared by five designers)
The owner's words: "types of loot, clothes, wearables, armor and anything we could equip and interchange. With different aspects, focus and themes and type of design and animation. Give it no limits. But have some biblical elements and stuff." Earlier: "keep the bubbly nice and smooth aesthetic, not blocky chunky and slow looking. To look fun and attractive."

You draw for an existing character system. READ `../avatar.js` (loot/avatar.js) closely: drawing kit, HEADS, BODIES, CLOAKS, FEET, HANDS, OFFS, PETS, VIEW, `add(pack)`, `TOOLS`. Look at `../../artA/sheet.png` for the style you must match exactly: rounded vinyl toys, soft gradients, rim light, no outlines. Don't edit avatar.js, artA or /home/user/stillwater. Work only in your own folder.

## Deliver `pack.js`
`export default function(t){return{items:[...],head:{},body:{},cloak:{},feet:{},hand:{},off:{},companion:{},waist:{},back:{},aura:{},view:{},css:''}}`
- items: `{id,name,slot,line,ref,dyes?,set?}`. `id` lowercase, prefixed with your pack letter and `_` (see your task). `line`: one warm or funny sentence. `ref`: like `1SA.17.40` when the item is truly from the Bible, else ''. Check each ref by reading /home/user/stillwater/app/data/bible/bsb/<BOOK>.json (array of chapters, each an array of verses) and don't claim anything the text doesn't say.
- Each registry holds `id: K => ...` in exactly the shape the existing entries use. waist returns {art}. back returns {behind,front} (backpacks, quivers, instruments on the back). aura returns {behind,front}: light, weather or small things moving round the whole character (200x260 space, feet at y 244).
- Items must work with every body, hair and other pack: don't assume what else is worn.
- `view[id]=[x,y,size]` frames the icon.
- `css`: your own animations. Class names start with your pack letter + `-` and are always written under `.av`. Transform and opacity only, 0.6 to 6 s, eased, gentle; no filters, no blur, no flashing. Reduced motion is already handled by `.av *`.
- No scripts, external assets, fonts, `<text>`, or copied/trademarked designs. Ids for gradients only through K, so two characters on a page never clash.
- Size: under 4 KB of SVG an item (auras under 5 KB), whole pack.js under 60 KB.

## Taste
No limits on imagination, but not these: the ark, tablets of the law, priest's breastpiece, communion cup, cross, crown of thorns, nails, Jesus' clothes, halo, angel wings, tongues of fire, tefillin, menorah, prayer shawl, crusader crosses, skulls, gore, demons, guns, anything sexy, national flags. Never call an item by a rarity ("common", "legendary"), and never use "holy", "blessed", "anointed", "righteous". Everything fits every body, boy or girl.

## How to work
At least 22 items across at least 7 slots, including at least one full matching set of 4 or more pieces, 2 companions, 2 auras and 2 back items. Render with Playwright (NODE_PATH=$(npm root -g), chromium preinstalled) and look at 3x: each item worn, the icon grid, and three full outfits on dark, light and a sunset gradient. Redo what looks stiff, flat, generic or badly attached (hands must hold things, hats must sit on heads and hair). At least three rounds. Check: no undefined/NaN in the SVG, and unique ids with 8 characters on one page. Save pack.js as you go. Final sheet: sheet.png (max 2000 px wide).
Final reply: under 120 words: item count, best three, honest weak spots.

## Added by the owner: tiers
Every item also gets `tier`: 'common' | 'rare' | 'epic' | 'legendary' | 'ultra'. (This replaces "never call an item by a rarity": the tier is data, but don't put the word in names or lines.) For each 22 items aim for about 8 common, 6 rare, 4 epic, 3 legendary, 1 ultra. Higher tiers earn richer design and more animation: common is still and simple, rare has a detail that moves, epic glows or has two moving parts, legendary has its own light and particles, ultra is a showpiece nobody forgets. Tier says how spectacular it looks, not how important the Bible story behind it is, so don't make a real person's story "common" as an insult: give plain everyday objects that tier.
