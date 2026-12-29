-- Reading plans friends can see. Paste all of this into the SQL Editor and run it once. Running it again does no harm. Run setup.sql (and update-1.sql) first.
-- A row exists only while its owner has chosen "Visible to friends". It never says which readings were missed.
begin;
create table if not exists public.plans(user_id uuid primary key references public.profiles on delete cascade,
  plan text not null check(plan ~ '^[a-z]{2,12}$'),done int not null check(done between 0 and 2000),total int not null check(total between 1 and 2000),day int check(day between 0 and 299));
alter table public.plans enable row level security;revoke all on public.plans from anon,authenticated,public;grant select,insert,update,delete on public.plans to authenticated;
drop policy if exists mine on public.plans;create policy mine on public.plans for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists friends on public.plans;create policy friends on public.plans for select to authenticated using(app.together(user_id) and app.shares(user_id) and not app.blocked(user_id));
notify pgrst,'reload schema';
commit;
