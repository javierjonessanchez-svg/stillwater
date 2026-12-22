# App track: state and next steps
Live: For You, Bible, Home, sermons, music, studies, friends' groups and prayer, Share your faith, Christmas scenes, 24 moving places (`app/places.js`; about two cards in three), Christmas logo.

## Next
1. **Address.** The owner picked "besidesstillwater" (confirm the spelling: the psalm is "beside still waters") on Cloudflare Pages. It's free and hides the GitHub name: Workers & Pages, Pages, connect the repo, no build command, output folder `app`. Progress belongs to the address, so back up or sign in first, then re-add the icon.
2. **Supabase.** The owner still has to paste `supabase/update-1.sql` in the SQL Editor, for group plans, prayer requests and friends' characters. Account sign-up on the live app hasn't been confirmed.
3. Evening reminders once the address is settled: Edge Function `remind`, then `reminders.sql`.
4. Reviewer leftovers: the Pascal quote in `tools/answers.py` (line 13) can feel unfair to honest doubters: use another real one from Gutenberg 18269; places have a little text contrast to improve (lanterns and birds behind words, walkers over long references in the Red Sea scene).
5. Test speed on real phones: some places take 15 to 48 ms to paint here.
6. Ideas waiting: Android widgets, natural voices for sermons (Kokoro, Apache-2.0), whether under-13s should have accounts.
7. After 6 January: logo back to normal (see README), and a new season look.
8. Turn off sign-ups in Supabase once the friends have joined.
