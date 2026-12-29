# The Navigators plan: the Bible in a year
Built 29 December 2026 (shell-46). The owner approved the design the same day. Their church is reading it, and 1 January is the suggested start.

- **Readings:** `app/data/navigators.json`, one line a day, 300 days, four readings `[book, chapter, verse, to chapter, to verse]`. Taken from the printed Spanish sheet and checked: every verse of the Bible once.
- **Rules:** `app/yearplan.js`. 25 days a month, the rest is free to catch up. Months run from the start date. Missed days wait, oldest first, no blame. Leaving out some of the four columns is allowed, as the sheet suggests.
- **Ticks:** the last verse of a reading ticks it, or press the circle. Mark 11:26 is missing in some versions, so 11:25 counts there.
- **Who can see it:** every reading plan asks. "Only me" is first. "Visible to friends" puts the plan's name, how far and the day in the `plans` table, and choosing "Only me" removes the row. Studies about what someone is facing are never shown. Hiding your reading or blocking someone hides this too. **Needs `supabase/update-2.sql` run once.** Until then it says so and stays private.
- **Licence:** ©2005 The Navigators. Unlimited copies for non-commercial use, and the copyright note has to stay on the plan's page.
- **Tests:** `node --test test/yearplan.test.mjs`, `node test/yearplan.cjs`. The database rules were tried in a plain Postgres, not on the real project.
