-- Evening reminders and nudges. Run after setup.sql, and after adding the "remind" Edge Function.
-- Fill in the three values. All three are public. Safe to run again.
create extension if not exists pg_cron;
create extension if not exists pg_net;
update app.config set
  url='https://YOUR-PROJECT.supabase.co',
  apikey='YOUR-PUBLISHABLE-KEY',
  home='https://YOUR-NAME.github.io/stillwater/';
select cron.schedule('stillwater-reminders','*/15 * * * *','select app.kick()');
select app.kick();   -- first call makes the notification keys
