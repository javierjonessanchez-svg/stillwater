# App track: state and next steps
Live: For You, Bible, Home, sermons, music, studies, friends' groups and prayer, Share your faith, Christmas scenes, 24 moving places (`app/places.js`; about three cards in four), Christmas logo.

## Next
1. **Address.** The owner picked "besidesstillwater" (confirm the spelling: the psalm is "beside still waters") on Cloudflare Pages. It's free and hides the GitHub name: Workers & Pages, Pages, connect the repo, no build command, output folder `app`. Progress belongs to the address, so back up or sign in first, then re-add the icon.
2. **Supabase.** The owner still has to paste `supabase/update-1.sql` in the SQL Editor, for group plans, prayer requests, friends' characters, daily check-in lines and invite previews. Account sign-up on the live app hasn't been confirmed.
3. Evening reminders once the address is settled: Edge Function `remind`, then `reminders.sql`.
4. Class names are shared with `app/hero/hero.css`, which loads everywhere: its `.find` and `.seg` once broke the passage picker. Check for clashes (`big chips link on org week` are used by both) before adding short names.
5. Test on real phones. Here a scene paints in 15 to 45 ms, and `live.js` lowers its sharpness by itself if a phone falls behind.
   How cards look: `lookOf` in `scene.js` picks colours unlike the last two cards and a place the last nine haven't shown. `.in:before` and `.cap:before` shade the art behind words, so scenes don't have to be darkened for them.
6. Ideas waiting: Android widgets, natural voices for sermons (Kokoro, Apache-2.0), whether under-13s should have accounts.
7. After 6 January: logo back to normal (see README), and a new season look.
8. Turn off sign-ups in Supabase once the friends have joined.

## The look (December 2026)
The owner likes YouVersion's dark home screen, so pages follow it: neutral charcoal, warm grey cards, one coral accent, white (or black) main buttons, round controls.
- Colours are the variables at the top of `app/app.css`: `--paper --card --fill --text --mute --line`, `--accent` (coral, for progress and the play button only) and `--btn`/`--on` (main buttons). `--accent` no longer follows the book's colour.
- The rest is in the section "the look" at the end of `app.css`. `.pane` (Home), `.srm` (Sermons) share one card: small label, bold title, picture at the side painted by `thumb()`.
- The tabs float. `--gap` is the space under them and `--tb` the room to leave for them. Pages scroll underneath, so page content needs bottom space of `--tb`, and there is no blur over the moving feed on purpose (slow).
- In dark mode the Bible pages are charcoal with a hint of the book's colour (`tone` in `app.js`). Light mode keeps the full colour.

## Christmas decorations (22 December 2026)
The owner wants them soft and polished, not photo-real, and mostly on the lights and buttons. The painted scenes were left alone.
- `tools/xmas/render.py` makes the lights, star, bauble, bell, cane, hat, holly and snow in Blender (`pip install bpy`); `finish.py` packs them into `app/img/` (about 65 KB in all).
- The first version was too big and ran at 20 to 30 frames a second. Now `app/season.js` has no drawing loops: lights are drawn once and fade with CSS, and swings, falling snow, the hat and loose flakes are browser animations of transform and opacity only. Keep it that way, and keep pieces small (ornaments 26px, hat 18px). Settled snow is on today's card only.
- The painted scene pauses while Home scrolls. All of it is still with reduced motion on.
- The settled snow is class `rime`. Don't call it `cap`: that is the caption in For You.

The app's address is https://besidestillwaters.pages.dev (Cloudflare Pages, publishes on every push to `main`). The GitHub Pages address still works until everyone has moved. There, `app/moved.js` shows how to carry things over, shared links point to the new address, and anyone new is sent straight on. Keep the old one publishing until friends have moved: turning it off loses the notes of anyone without a backup or an account.
