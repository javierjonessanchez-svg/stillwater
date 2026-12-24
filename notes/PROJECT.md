# Working notes for whoever picks this up
A free Bible app for its owner and friends (iPhone and Android), installed from the browser. Plain HTML, CSS and JS, no build step. A push to `main` publishes by itself in under a minute.

## Two tracks, one repo
- **RPG** owns `app/hero/`, `test/hero.cjs`, `test/game.test.mjs`, `notes/rpg*`, and the `art` branch.
- **App** owns everything else.
- Need a change in the other's files? Keep it tiny and say so in the commit.
- Before every push: `git pull --rebase`, raise `shell-NN` in `app/sw.js` above whatever is there, run the checks. If the push is refused, pull again. Never force-push `main`.

## What the owner asks for
- Smooth, polished, attractive, grown-up. Not blocky, slow, "webpagey" or cartoony. Few buttons, simple screens, dark mode, big Christmas feel until 6 January.
- Raise quality as you go. The verse scroll is the heart of the app: rewards must never crowd out the reading.
- **Name God.** In our own questions, prayers and explanations say God, the Lord, Jesus or the Holy Spirit, not “him” or “someone”, and say plainly what the passage says He did, promises or commands. Capital He and Him for God, as in the BSB. Strong and clear, never harsh to people who are grieving, ill, abused or childless, and no promises the Bible doesn’t make. Every verse explanation names Him too. “Ten hard questions” stays plainer, because it’s for talking with people who don’t believe. `test/words.test.mjs` checks it. Never change a quotation.
- Studies and plans are never made up: only the Bible, published books, sermons and named teachers.
- Subagents are welcome: separate plan, build and review roles with different points of view.
- Answers start with the answer, short, no filler. Point out risks. Ask before large changes of direction. Written for someone on a phone, not a programmer.

## Two styles
Cozy (as it is) and Saga (grown-up anime), one switch in Settings. Read `notes/two-styles.md` before drawing anything or changing colours: it has the rules, scene list, order of work and open decisions. The toy items belong to Cozy.

## Changing how anything looks or moves
Read `notes/interface.md` first, on either track. It has the rules, the ready-made pieces and the checks.

## Lines not to cross
- Never ask for, store or commit the Supabase secret key or database password. Only the URL and the publishable key in `app/config.js`.
- Reuse terms: Ligonier up to 250 words, unaltered, credited. Desiring God free ebooks with "© Desiring God. Website: desiringGod.org". Grace to You, 2819 Church and Give Me An Answer: links and official videos only, and paraphrases are labelled as ours. The app stays free, without ads. No MacArthur or Piper on separation or abuse.
- Don't work around sites that block bots. Read downloaded code before using it.
- What For You learns never leaves the phone. Private studies never show to friends.
- No secrets, emails or personal details in this public repository.

## Checks
`export NODE_PATH=$(npm root -g)`; serve `app/` on 4511 (`cd app && python3 -m http.server 4511`).
- `node --test test/*.test.mjs`, `node test/smoke.cjs`, `node test/features.cjs`, `node test/hero.cjs`, `node test/ui.cjs`, `node test/rest.cjs`, `node test/sitting.cjs`
- `node test/regressions.cjs`: run it alone, it is timing-sensitive under load.
- `test/accounts.cjs` and the friends part of `hero.cjs` need a local Supabase-style stack on port 4400: Postgres 16, supabase/auth (Go build) and PostgREST behind one small gateway. `test/local-stack.sh` starts it once the two binaries are beside it.
- Look at real screenshots at phone size before publishing. Nothing here has been tried on a real iPhone or Android phone yet, so say so.

## Passing work to the PC
The owner works from the cloud until they can sit at their PC. **After every piece of work:** update `notes/for-the-pc.md`, run `python3 tools/handover.py <folder with private extras> <out.zip>`, and send the owner the zip. It fits over their `Stillwater-EVERYTHING` folder (made by the RPG chat) and only writes to `6-app-chat/` and `docs/app-main/`. The zip is private: never commit it.
