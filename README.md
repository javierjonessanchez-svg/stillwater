# Stillwater

The Bible, one verse per screen, with classic commentary and Greek and Hebrew study. Free, no accounts, no ads, no tracking. Works on iPhone, Android and computers.

## Run it on your PC

1. Install [Node.js](https://nodejs.org) (LTS) once.
2. Double-click `start-windows.bat`. On a Mac or Linux, run `node serve.mjs` and open http://localhost:4173.

## Put it on your phones

Phones need an `https://` address. Any free static host works. Publish the `app` folder:

- **Netlify Drop (quickest):** sign in, open https://app.netlify.com/drop and drag in the `app` folder.
- **GitHub Pages:** make the repository public, set Settings > Pages > Source to "GitHub Actions", then run the "Publish" action.

Then open the address on each phone:

- **iPhone:** Safari > Share > Add to Home Screen
- **Android:** Chrome > menu > Add to Home screen

In the app, More > Settings > "Save everything for offline" stores all of it on the phone.

Keep the same address when you update. Notes and progress belong to the address, so a new one starts empty (use Backup in Settings to move them).

## Change things

| To change | Edit |
|---|---|
| Theme verse lists | `app/themes.js` |
| Links to modern teachers, free books | `app/links.js` |
| Colours, type | `app/app.css`, and `INK` in `app/app.js` |
| Behaviour | `app/app.js` |

There is no build step. After changing anything in `app/data`, raise `data-1` to `data-2` in both `app/sw.js` and `app/app.js`.

`node test/smoke.cjs` runs the browser test (needs Playwright). `tools/` holds the scripts that made `app/data` from the original sources; you don't need them to run the app.

## How friends work

No server. A check-in is a message with a link that holds the sender's name, minutes, weekly days, pact, passage and prayer request. Anyone with the link can read those, so treat it like any message. On iPhone, links open in Safari rather than the installed app, so paste the message into Friends instead.

## Sources and licences

- **Bible:** Berean Standard Bible, public domain. King James Version, public domain (Crown rights in the UK).
- **Commentary:** Spurgeon, Henry, Calvin, Meyer, Wesley, and Jamieson, Fausset & Brown. Public domain. Digital editions: lyteword (CC0), The Pillar Commentary Data (MIT), CrossWire.
- **Greek and Hebrew:** data created by [STEP Bible](https://www.STEPBible.org) based on work at Tyndale House Cambridge, CC BY 4.0, [source](https://STEPBible.github.io/STEPBible-Data). Changed: accents and separators removed, glosses joined, grammar codes put into plain English, verses renumbered to KJV. Definitions mostly from Strong's dictionaries (public domain).
- **Related verses:** [OpenBible.info](https://www.openbible.info/labs/cross-references/), CC BY 4.0, shortened to the top 12.
- **Typefaces:** Alegreya, Alegreya Sans, Noto Serif Hebrew, SIL Open Font License (texts in `app/fonts`).

Modern teachers (Piper, MacArthur, Sproul, Keller and others) hold copyright in their work. The app links to their own sites and copies nothing. Please keep it that way.
