# Stillwater

The Bible, one verse per screen, with classic commentary and Greek and Hebrew study. Free, no ads, no tracking, and no account needed. Works on iPhone, Android and computers.

## Run it on your PC

1. Install [Node.js](https://nodejs.org) (LTS) once.
2. Double-click `start-windows.bat`. On a Mac or Linux, run `node serve.mjs` and open http://localhost:4173.

## Put it on your phones

Phones need an `https://` address. Any free static host works. Publish the `app` folder:

- **Netlify Drop (quickest):** sign in, open https://app.netlify.com/drop and drag in the `app` folder.
- **GitHub Pages:** make the repository public, set Settings > Pages > Source to "GitHub Actions", and every push to `main` publishes by itself.

Then open the address on each phone:

- **iPhone:** Safari > Share > Add to Home Screen
- **Android:** Chrome > menu > Add to Home screen

In the app, More > Settings > "Save everything for offline" stores all of it on the phone.

Keep the same address when you update. Notes and progress belong to the address, so a new one starts empty (use Backup in Settings to move them, then “Restore a backup” on the first screen).

## Change things

| To change | Edit |
|---|---|
| Theme verse lists | `app/themes.js` |
| Studies and plans, day by day | `tools/studies.txt`, then run `tools/build_studies.py` |
| Arguments, both sides, practice conversations | `tools/answers.py`, then the same script |
| Teachers' excerpts and videos | `tools/teachers.json`, `tools/watch.txt`, then the same script |
| Links to modern teachers, free books | `app/links.js` |
| Colours, type | `app/app.css`, and `INK` in `app/app.js` |
| Behaviour | `app/app.js` |

Teachers' excerpts come with conditions: keep the app free and without ads, don't change the wording, keep the credit and link, and stay under 250 words from any Ligonier piece ([their policy](https://www.ligonier.org/copyright-policy)). Desiring God's ebooks allow free, unaltered sharing. Everyone else's work is linked, not copied.

There is no build step. **Raise the number in `shell-` in `app/sw.js` every time you change the app**, or phones keep the old version. After changing anything in `app/data`, raise the number in `data-3` in both `app/sw.js` and `app/app.js`.

Tests: `node --test test/sync.test.mjs`, and `node test/smoke.cjs` (needs Playwright). `test/features.cjs` and `test/regressions.cjs` need only Playwright. `test/groups.test.mjs`, `test/reminders.test.mjs` and `test/accounts.cjs` make throwaway accounts, so point them at a test Supabase project, never your real one. `tools/` holds the scripts that made `app/data` from the original sources; you don't need them to run the app.

**Christmas logo:** after 6 January, change `christmas` back to `icon` in the icon names in `app/index.html`, `app/manifest.webmanifest` and `app/sw.js`.

## Accounts and groups (optional)

Without this step the app works fully, and friends can still swap check-ins by message. To turn on accounts, sync, groups and messages with a free [Supabase](https://supabase.com) project:

1. **SQL Editor:** paste all of `supabase/setup.sql` and run it. Do this first. (Already running it from before? Paste `supabase/update-1.sql`, then `supabase/update-2.sql`, once each.)
2. **Authentication > Sign In / Providers > Email:** turn **Confirm email** off and set the minimum password length to 10. Supabase's free email service only delivers to your own team, so friends would never get a confirmation email.
3. Put the Project URL and the publishable (or anon) key in `app/config.js`, then publish. Both are meant to be public. Never put the secret or service_role key, or the database password, in this project.
4. Once your friends have joined, turn off **Allow new users to sign up** so strangers can't make accounts.

Good to know:

- People see only their own data and their groups' names, reading and messages. The rules are in the database, not just the app.
- Messages are not end-to-end encrypted. Whoever owns the Supabase project can read what's stored.
- There is no automatic password reset. The project owner can reset one from the Supabase dashboard.
- Free projects pause after a week without use. Resume them from the dashboard. Reading keeps working meanwhile.

### Evening reminders and nudges (optional, after accounts work)

1. In Supabase, open **Edge Functions**, make a new function named exactly `remind`, paste all of `supabase/functions/remind/index.ts`, and deploy it.
2. In that function's settings, turn **Verify JWT** off. The function checks its own secret, which only the database knows.
3. Check the three public values at the top of `supabase/reminders.sql` (change them for your own project), paste it into the **SQL Editor** and run it.
4. In the app, open Friends, then Evening reminder. On iPhone the app must be on the home screen first (iOS 16.4 or later).

Each person gets at most one reminder a day at the time they chose, in their own time zone. It says if they haven't finished and names friends in their groups who haven't. Anyone who hides their reading is never named. A nudge reaches a phone once a day per friend; otherwise it goes in the group's messages.

### Widgets

More, then Home screen widgets, copies a script for the free iPhone app Scriptable. A copied widget holds a key that can only read that person's streak and the names and daily check marks in their groups. The same screen turns every copied widget off.

### Check-ins without accounts

A check-in is a message with a link that holds the sender's name, minutes, weekly days, pact, passage and prayer request. Anyone with the link can read those. On iPhone, links open in Safari rather than the installed app, so paste the message into the app instead.

## Sources and licences

- **Bible:** Berean Standard Bible, public domain. King James Version, public domain (Crown rights in the UK).
- **Commentary:** Spurgeon, Henry, Calvin, Meyer, Wesley, and Jamieson, Fausset & Brown. Public domain. Digital editions: lyteword (CC0), The Pillar Commentary Data (MIT), CrossWire.
- **Study notes in plans and studies** (`app/data/studies/`): [Tyndale Open Study Notes](https://tyndaleopenresources.com) © 2023 Tyndale House Publishers, adapted as [Aquifer Open Study Notes](https://github.com/BibleAquifer/AquiferOpenStudyNotes) © 2026 Mission Mutual, CC BY-SA 4.0. Changed: a few notes chosen for each passage, shortened, cross-references removed. Those files are shared under the same licence. Older quotations are from the public domain commentaries above. Questions and practical steps were written for Stillwater with AI help.
- **Greek and Hebrew:** data created by [STEP Bible](https://www.STEPBible.org) based on work at Tyndale House Cambridge, CC BY 4.0, [source](https://STEPBible.github.io/STEPBible-Data). Changed: accents and separators removed, glosses joined, grammar codes put into plain English, verses renumbered to KJV. Definitions mostly from Strong's dictionaries (public domain).
- **Other versions:** World English Bible, American Standard Version (1901) and Young’s Literal Translation (1898), all public domain, built by `tools/build_versions.py`.
- **Spanish:** Reina-Valera 1909, public domain, from [eBible.org](https://ebible.org/Scriptures/details.php?id=spaRV1909), built by `tools/build_spanish.py`. The words are unchanged. Verse numbers follow the other versions, and the printer’s marks, psalm titles, Hebrew letter names in Psalm 119 and later notes under the letters are taken out of the verses.
- **Modern Spanish:** Versión Biblia Libre, copyright © 2025 Jonathan Gallagher, [freebibleversion.org](http://www.freebibleversion.org), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), from [eBible.org](https://ebible.org/find/show.php?id=spavbl), built by `tools/build_vbl.py`. Words unchanged; footnotes and headings left out. The files in `app/data/bible/vbl/` keep that licence.
- **Sermons:** C. H. Spurgeon, public domain, digital edition by lyteword (CC0), built by `tools/build_sermons.py`. Summaries and questions are original.
- **Music:** the piano hymns are public domain scores from the Open Hymnal Project, played with the Fluid (R3) soundfont (MIT licence) by `tools/build_hymns.py`. The other music, the stream, the rain and the white noise are original (`tools/build_music.py`, `tools/build_noise.py`).
- **Stories and quizzes in For You:** written for this app in `tools/stories.txt` and `tools/quiz.txt`, built by `tools/build_feed.py`, which checks every longer quotation against the Berean Standard Bible.
- **Verse of the day:** `tools/ordinary.txt`, `tools/meanings.txt` and `tools/special.txt` (holidays), built by `tools/build_daily.py`.
- **The Bible in a year:** Bible Reading Plan ©2005 The Navigators, all rights reserved, adapted from the Discipleship Journal Bible Reading Plan. They allow unlimited copies for non-commercial use. Keep the notice on the plan’s page.
- **Related verses:** [OpenBible.info](https://www.openbible.info/labs/cross-references/), CC BY 4.0, shortened to the top 12.
- **Typefaces:** Alegreya, Alegreya Sans, Noto Serif Hebrew, Mona Sans, SIL Open Font License (texts in `app/fonts`).

Modern teachers (Piper, MacArthur, Sproul, Keller and others) hold copyright in their work. The app links to their own sites and copies nothing. Please keep it that way.
