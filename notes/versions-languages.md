# More Bible versions and languages
Asked for by the owner on 29 December 2026: NASB, NIV, NVI, LSB, NTV, and the app in other languages. The owner said yes to starting with Spanish. **Reina-Valera 1909 is built (shell-47), on the branch, not live. The owner dropped the modern Spanish versions the same day: Reina-Valera 1909 is the Spanish Bible.**
**1 January 2027: the owner asked for one more version and said yes to Versión Biblia Libre. Built with `tools/build_vbl.py`, all 31,102 verses, not live.**

## Versions we can add now, inside the app and offline
Listed as redistributable by eBible.org (translations.csv, 29 December 2026). Read each licence page before adding one.
| Language | Version | Terms |
|---|---|---|
| Spanish | Reina-Valera 1909 | public domain, old wording. **Built** |
| Spanish | Santa Biblia libre para el mundo; La Biblia en Español Sencillo 2026 | public domain, modern. Someone who knows Spanish and the Bible should judge the quality first |
| Spanish | Biblica Open Nueva Biblia Viva 2008; Versión Biblia Libre | copyright, open licence: check the terms |
| English | Majority Standard Bible, Geneva 1599, Darby, Webster | public domain |
| English | NET, Literal Standard Version, Free Bible Version | copyright: check the terms |
| French, Portuguese, Romanian | Segond 1910, Bíblia Portuguesa Mundial, Cornilescu 1924 | public domain |

### What the modern Spanish ones say about themselves (their about pages, 29 December 2026)
- **La Biblia en Español Sencillo 2026** (audiobiblia.org): public domain, Latin American Spanish (ustedes, el Señor), all 31,102 verses.
- **Santa Biblia libre para el mundo**: public domain, Spain's Spanish (vosotros, Yahvé). It calls itself a draft still being revised.
- **Versión Biblia Libre** (Jonathan Gallagher): copyright, Creative Commons Attribution Share-Alike 4.0. Free to use with credit.
- **Nueva Biblia Viva 2008** (Biblica): copyright, same kind of licence, a loose paraphrase, and the file has about 2,000 fewer verses, so it doesn't fit the app's numbering.

### Reina-Valera 1909 in the app
- Choosing it also changes the book names, psalm titles, the listening voice (needs a Spanish voice on the phone) and search (accents not needed, "Juan" and "John" both work).
- Still English: buttons, the verse of the day, meanings, commentary, studies.
- The source file numbers some chapters differently and left 19 verses empty. `tools/build_spanish.py` puts them right: every verse was compared with two other Spanish Bibles, and every word with the source.

## NASB, NIV, NVI, LSB, NTV: copyright, only with a licence
Never copy these into the repository. From search extracts, not the full terms:
- **API.Bible** has a free plan for non-commercial use: up to 3 licensed Bibles, 5,000 calls a month, a visible credit, saved text refreshed every 30 days. NIV and NASB are in its examples. NVI, LSB and NTV not confirmed.
- **YouVersion Platform** has a free developer service. Which versions, not confirmed.
- **Tyndale's NLT API** is said to include the NTV: 500 requests a day without a key, more with a free one.
- **LSB:** permission goes through LSBible.org. **NASB:** The Lockman Foundation.
- What it means here: text comes from their server, so no "Save everything for offline", a key that has to stay on a server (a Supabase function), and a limit shared by everyone. The feed asks for chapters often, so 5,000 calls could run out.
- The owner has to make the accounts and accept the terms.

## The app in other languages
Separate from the Bible text, and much bigger: buttons and pages (sentences are written straight into the code), then 416 daily verses with meanings, 29 studies, stories, quizzes, prayers, book names and verse numbering. Commentary, Tyndale's notes and teachers' excerpts are English; excerpts may not be changed.

## Order suggested
1. Spanish Bible text (Reina-Valera 1909), with Spanish book names. Built.
2. Buttons and pages in Spanish.
3. The verse of the day and its meaning, checked by a Spanish speaker. Sources: `notes/sources.md`.
4. Studies and For You.
5. Licensed versions, once the accounts exist.
