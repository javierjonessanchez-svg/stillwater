# App track: state and next steps
Live: For You, Bible, Home, sermons, music, studies, friends' groups and prayer, Share your faith, Christmas scenes, 24 moving places (`app/places.js`; about three cards in four), Christmas logo.

## Next
1. **Address.** The owner picked "besidesstillwater" (confirm the spelling: the psalm is "beside still waters") on Cloudflare Pages. It's free and hides the GitHub name: Workers & Pages, Pages, connect the repo, no build command, output folder `app`. Progress belongs to the address, so back up or sign in first, then re-add the icon.
2. **Supabase.** The owner still has to paste `supabase/update-1.sql` in the SQL Editor, for group plans, prayer requests and friends' characters. Account sign-up on the live app hasn't been confirmed.
3. Evening reminders once the address is settled: Edge Function `remind`, then `reminders.sql`.
4. Class names are shared with `app/hero/hero.css`, which loads everywhere: its `.find` and `.seg` once broke the passage picker. Check for clashes (`big chips link on org week` are used by both) before adding short names.
5. Test on real phones. Here a scene paints in 15 to 45 ms, and `live.js` lowers its sharpness by itself if a phone falls behind.
   How cards look: `lookOf` in `scene.js` picks colours unlike the last two cards and a place the last nine haven't shown. `.in:before` and `.cap:before` shade the art behind words, so scenes don't have to be darkened for them.
6. Ideas waiting: Android widgets, natural voices for sermons (Kokoro, Apache-2.0), whether under-13s should have accounts.
7. After 6 January: logo back to normal (see README), and a new season look.
8. Turn off sign-ups in Supabase once the friends have joined.
