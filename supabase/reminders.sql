-- Evening reminders and nudges. Run after setup.sql, and after adding the "remind" Edge Function.
-- The three values below are filled in for this app. All three are public. Safe to run again.
create extension if not exists pg_cron;
create extension if not exists pg_net;
update app.config set
  url='https://cunupibfuanmjbiwrcao.supabase.co',
  apikey='sb_publishable_v069IjWxsJXRwUr88eS1uA_oUylkUX_',
  home='https://besidestillwaters.pages.dev/';
select cron.schedule('stillwater-reminders','*/15 * * * *','select app.kick()');
select app.kick();   -- first call makes the notification keys
