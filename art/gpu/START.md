# Start here: Stillwater RPG art, now on the owner's own PC
You are carrying on from a cloud chat. The owner has a private package beside the repository folder: open `1-start/READ-ME-FIRST.md` in it first (their clips, all they have said, the films so far). Never commit anything from it. Then read this, then `PLAN.md` and `WATER.md` beside it.

**Newest (23 Dec, late):** if the private package has `5-latest/OPEN-THIS-FIRST.md`, read that before `1-start`. Draft 1 of the Great Tree is in `art/greattree/`, waiting for the owner's view on colours and mood. It takes the place of the lake chest as the first still, unless they say otherwise.

**Also new:** the owner sent github.com/koinoxlovesentropy and wants its kind of effects in our style. They then sent a second one, diamondart.dev. Read `CODE-EFFECTS.md` after `PLAN.md`; it covers both. Its first test is a still, after the tools list and before any film.

## Two styles (owner's decision, 23 Dec)
The whole app comes in **Cozy** (simple, bubbly, for kids and whoever wants it) and **Saga** (detailed, grown-up, story, gear, anime), verse backgrounds included. Everything in this folder is **Saga**. The toy items belong to Cozy. Read `notes/two-styles.md` on `main`: its drawing style, Trials and the road map are proposals, not approved.
**Light and dark are separate from the style** (on `main` since shell 42): Saga has a light version too. Colours follow `html[data-shade=dark|light]`, never `prefers-color-scheme`. Every Saga picture must sit well on both `#121212` and `#ececec`. The Great Tree draft was only made for dark: check its edges on light, or give it a frame.
No backgrounds or new animations until the tools run on the owner's PC.
**Saga's colours: charcoal and black with bronze and ember gold.** The owner turned down navy for the app's look. The crystal and lake films have navy skies: ask before keeping that in new art.
On `main` there is now a Journey tab (`app/hero/hub.js`, `road.js`) that holds character, items, chests, story and growth tree. Read "The Journey tab" in `notes/interface.md`, and pull before touching `app/hero/`. `READY` is still false, but "Try it" there shows the early character and a plain placeholder chest (`app/hero/chest.js`) to anyone who taps it.
Also new there: 22 badges, banners and frames and a profile card (`app/hero/badges.js`). Start from that list for any anime banners or badges. Buttons share one press effect through the CSS `scale` property: no `:active` transforms.
To settle with the owner, where that plan and this one differ:
- **First still:** the Great Tree (`notes/saga-journey.md` on `main`: the owner wants a gigantic, realistic-feeling tree like Yggdrasil, without the myth), the Red Sea scene, or the lake chest. Ask which; suggestion: the tree. It replaces step 4 below if chosen.
- **Sliding layers:** scenes made of 3 sliding layers can bring back "image cutouts put together". Test one early.
- **Chests:** the app has four (Traveller, Silver, Royal, Christmas). Lake, volcanic, crystal and the rest have no place in it yet.
- **Film size:** that plan allows 1.5 MB. See the test in `PLAN.md`.

## First, in this order
1. Look only: run `check.ps1` (graphics card, its memory, PC memory, free disk, what is installed). Tell the owner in plain words what the PC can do.
2. Propose the installs in ONE list: what each is for, size, licence read on its own page, free or not. Wait for a yes. Likely: Blender, ComfyUI, one anime image model, Wan 2.2. Official downloads only. Pick sizes by the real card memory.
3. Style guide before any drawing (`PLAN.md`): read the free sources in full and measure the clips the owner likes. The cloud could only read excerpts.
4. **One** still: the lake chest with its water splash. Show it. No film until they say yes to the still.

## What the owner wants
- Anime: flat 2D, drawn frame by frame, smooth, sharp edges, grown-up proportions, tough weight and impact. Not CGI, clay or realistic-AI looking. No thick cartoon lines.
- Never "image cutouts put together". The last water was turned down for this: one drop copied, thick black lines, foam like stickers.
- Impact frames: clean black and white, only for the hits, short, more than one moment. The model is the crystal chest's (`art/frames/`, `ink.py`): white speed lines on black, thin outline, solid black shape blown in two on white. Everything else in colour.
- Every chest opens its own way with its own impact frames. The chest or item is the hero. Moving camera.
- No goofy star burst or shine. No white slash.
- Items must later fit in an avatar's hand or on its body. Chosen avatar style: `art/style/gen/pair.jpg`.
- Personal marks: water-drop emblem, ripple rings.
- Free tools only. Any paid job (Kling, vidIQ, Higgsfield, Canva): ask first and give the cost.
- Take time, check and recheck, be a tough critic before showing anything.

## How to talk to them
Answer first, short, plain words: not a programmer. Flag risks, challenge weak ideas. Ask before a big change of direction.

## Never draw
Anything sexy; halos, angel wings, crosses (nor an upright sword or four-point star that reads as one), demons, skulls, gore; God or Jesus; menorah, ark, crown of thorns, tongues of fire, a dove as a pet; a dragon. No copied characters or logos.

## Rules
- Work on the `art` branch, only in `art/`. `main` publishes the live app: read `notes/PROJECT.md` on `main` before touching it. No pull request unless asked.
- This repository is public: no secrets, no personal details, no Kling clips or drawings traced from them, no pirated books, no model files. Keep models and caches outside the repository.
- Learn and measure other studios' work; never trace it or train on it.
- Flashing: at most 3 a second (`play.py ... check`).
- One chat at a time pushes to `art`: `git pull --rebase` first.

## State
- Liked: crystal chest impact frames, avatar pair, the volcanic direction. Both of those chest films lean on Kling clips, whose terms limit commercial use: redo them our own way later.
- Turned down: the water in `art/trials/`. The lake chest film was never shown: it is built the same way.
- Not started: storm, desert, royal chests (ideas in `PLAN.md`, not yet approved), armour, banners, avatars.
- The character stays hidden in the app (READY=false) until its new art is in.
