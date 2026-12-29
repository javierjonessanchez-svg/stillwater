-- Stillwater accounts and groups. Paste all of this into Supabase > SQL Editor > Run. Safe to run again.
-- Every table has row level security: people see their own data and that of groups they belong to, nothing else.
begin;
create schema if not exists app;               -- helpers live here; the web API cannot reach this schema

create table if not exists public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null check(char_length(btrim(name)) between 1 and 30),
  share boolean not null default true,         -- let groups see my daily minutes and passage
  created_at timestamptz not null default now());
create table if not exists public.user_state(  -- private: notes, saved verses, progress
  user_id uuid primary key references public.profiles on delete cascade,
  data jsonb not null check(octet_length(data::text)<=2000000),
  updated_at timestamptz not null default now());
create table if not exists public.activity(
  user_id uuid not null references public.profiles on delete cascade, day date not null,
  minutes int not null check(minutes between 0 and 1440), goal int not null check(goal between 1 and 1440),
  ref text not null check(ref ~ '^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$'),
  primary key(user_id,day));
create table if not exists public.groups(
  id uuid primary key default gen_random_uuid(), name text not null check(char_length(btrim(name)) between 1 and 40),
  owner uuid not null references public.profiles, week int not null default 5 check(week between 1 and 7),
  pact text not null default '' check(char_length(pact)<=120), created_at timestamptz not null default now());
create table if not exists public.invites(
  group_id uuid primary key references public.groups on delete cascade,
  code text not null unique, expires_at timestamptz not null);
create table if not exists public.members(
  group_id uuid not null references public.groups on delete cascade, user_id uuid not null references public.profiles on delete cascade,
  joined_at timestamptz not null default now(), primary key(group_id,user_id));
create index if not exists members_user on public.members(user_id);
create table if not exists public.messages(
  id bigint generated always as identity primary key, group_id uuid not null, user_id uuid not null default auth.uid(),
  kind text not null default 'chat' check(kind in('chat','prayer')), body text not null check(char_length(btrim(body)) between 1 and 1000),
  ref text check(ref ~ '^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$'), created_at timestamptz not null default now(),
  foreign key(group_id) references public.groups on delete cascade, foreign key(user_id) references public.profiles on delete cascade);
create index if not exists messages_group on public.messages(group_id,id desc);
create index if not exists messages_user on public.messages(user_id,created_at);
create table if not exists public.prayed(
  message_id bigint not null references public.messages on delete cascade, user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  primary key(message_id,user_id));
create table if not exists public.blocks(
  user_id uuid not null default auth.uid() references public.profiles on delete cascade, blocked uuid not null references public.profiles on delete cascade,
  primary key(user_id,blocked), check(user_id<>blocked));

-- helpers (run as the database owner so the rules below can look up membership)
create or replace function app.member(g uuid) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.members where group_id=g and user_id=auth.uid())$$;
create or replace function app.together(u uuid) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.members a join public.members b using(group_id) where a.user_id=auth.uid() and b.user_id=u)$$;
create or replace function app.blocked(u uuid) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.blocks where (user_id=auth.uid() and blocked=u) or (user_id=u and blocked=auth.uid()))$$;
create or replace function app.shares(u uuid) returns boolean language sql stable security definer set search_path='' as
$$select coalesce((select share from public.profiles where id=u),false)$$;
create or replace function app.owns(g uuid) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.groups where id=g and owner=auth.uid())$$;
create or replace function app.sees_message(m bigint) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.messages x where x.id=m and app.member(x.group_id) and not app.blocked(x.user_id))$$;
create or replace function app.code() returns text language sql volatile set search_path='' as
$$select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+(get_byte(b,i)%31),1),'') from (select decode(replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'hex') b) r, unnest(array[0,1,2,3,4,5,9,10,11,12,13,14]) i$$;

-- no flooding: at most 20 messages a minute each
create or replace function app.slow() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text,1));
  if (select count(*) from public.messages where user_id=new.user_id and created_at>now()-interval '1 minute')>=20 then
    raise exception 'Too many messages. Wait a minute.' using errcode='P0001'; end if;
  new.created_at:=now(); return new; end$$;
drop trigger if exists slow on public.messages;
create trigger slow before insert on public.messages for each row execute function app.slow();

-- rules
do $$declare t text;p record;begin
  foreach t in array array['profiles','user_state','activity','groups','invites','members','messages','prayed','blocks'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon,authenticated,public',t);
    for p in select policyname from pg_policies where schemaname='public' and tablename=t loop execute format('drop policy %I on public.%I',p.policyname,t);end loop;
  end loop;end$$;
create policy see on public.profiles for select to authenticated using(id=(select auth.uid()) or app.together(id));
create policy add on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy edit on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy mine on public.user_state for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy mine on public.activity for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy friends on public.activity for select to authenticated using(app.together(user_id) and app.shares(user_id) and not app.blocked(user_id));
create policy see on public.groups for select to authenticated using(app.member(id));
create policy edit on public.groups for update to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy see on public.invites for select to authenticated using(app.member(group_id));
create policy see on public.members for select to authenticated using(app.member(group_id));
create policy see on public.messages for select to authenticated using(app.member(group_id) and not app.blocked(user_id));
create policy send on public.messages for insert to authenticated with check(user_id=(select auth.uid()) and app.member(group_id));
create policy remove on public.messages for delete to authenticated using(app.member(group_id) and (user_id=(select auth.uid()) or app.owns(group_id)));
create policy see on public.prayed for select to authenticated using(app.sees_message(message_id));
create policy add on public.prayed for insert to authenticated with check(user_id=(select auth.uid()) and app.sees_message(message_id));
create policy undo on public.prayed for delete to authenticated using(user_id=(select auth.uid()));
create policy mine on public.blocks for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

grant usage on schema public,app to authenticated;
grant select,insert on public.profiles to authenticated; grant update(name,share) on public.profiles to authenticated;
grant select,insert,update,delete on public.user_state,public.activity to authenticated;
grant select on public.groups,public.invites,public.members to authenticated; grant update(name,week,pact) on public.groups to authenticated;
grant select,delete on public.messages to authenticated; grant insert(group_id,kind,body,ref) on public.messages to authenticated;
grant select,delete on public.prayed,public.blocks to authenticated;
grant insert(message_id) on public.prayed to authenticated; grant insert(blocked) on public.blocks to authenticated;

-- actions
create or replace function public.create_group(name text,week int default 5,pact text default '') returns uuid language plpgsql security definer set search_path='' as $$
declare g uuid;u uuid:=auth.uid();begin
  if u is null then raise exception 'Sign in first.';end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,2));
  if (select count(*) from public.members where user_id=u)>=10 then raise exception 'You can be in up to 10 groups.';end if;
  insert into public.groups(name,owner,week,pact) values(btrim(create_group.name),u,create_group.week,create_group.pact) returning id into g;
  insert into public.members(group_id,user_id) values(g,u);
  insert into public.invites values(g,app.code(),now()+interval '7 days');return g;end$$;
create or replace function public.join_group(code text) returns uuid language plpgsql security definer set search_path='' as $$
declare g uuid;u uuid:=auth.uid();begin
  if u is null then raise exception 'Sign in first.';end if;
  select group_id into g from public.invites i where i.code=upper(btrim(join_group.code)) and i.expires_at>now();
  if g is null then raise exception 'That invite has expired or isn’t right. Ask for a new one.';end if;
  if exists(select 1 from public.members where group_id=g and user_id=u) then return g;end if;
  perform 1 from public.groups where id=g for update;
  perform pg_advisory_xact_lock(hashtextextended(u::text,2));
  if (select count(*) from public.members where group_id=g)>=20 then raise exception 'That group is full (20 people).';end if;
  if (select count(*) from public.members where user_id=u)>=10 then raise exception 'You can be in up to 10 groups.';end if;
  insert into public.members(group_id,user_id) values(g,u);return g;end$$;
create or replace function public.new_invite(g uuid) returns text language plpgsql security definer set search_path='' as $$
declare c text:=app.code();begin
  if not app.owns(g) then raise exception 'Only the person who runs the group can do that.';end if;
  insert into public.invites values(g,c,now()+interval '7 days') on conflict(group_id) do update set code=excluded.code,expires_at=excluded.expires_at;return c;end$$;
create or replace function app.depart(g uuid,u uuid) returns void language plpgsql security definer set search_path='' as $$
declare heir uuid;begin
  perform 1 from public.groups where id=g for update;
  delete from public.members where group_id=g and user_id=u;
  select user_id into heir from public.members where group_id=g order by joined_at,user_id limit 1;
  if heir is null then delete from public.groups where id=g;
  else update public.groups set owner=heir where id=g and owner=u;end if;end$$;
create or replace function public.leave_group(g uuid) returns void language plpgsql security definer set search_path='' as $$
begin if not app.member(g) then raise exception 'You aren’t in that group.';end if;perform app.depart(g,auth.uid());end$$;
create or replace function public.remove_member(g uuid,who uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not app.owns(g) or who=auth.uid() then raise exception 'Only the person who runs the group can do that.';end if;
  delete from public.members where group_id=g and user_id=who;
  update public.invites set code=app.code(),expires_at=now()+interval '7 days' where group_id=g;end$$;  -- old invite stops working
create or replace function public.delete_account() returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();r record;begin
  if u is null then raise exception 'Sign in first.';end if;
  for r in select group_id from public.members where user_id=u loop perform app.depart(r.group_id,u);end loop;
  delete from auth.users where id=u;end$$;

-- ---------- streaks, evening reminders, widgets ----------
create table if not exists app.config(id boolean primary key default true check(id),secret text not null default replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),
  url text,apikey text,home text,vapid_pub text,vapid_priv jsonb);   -- filled in by reminders.sql
insert into app.config default values on conflict do nothing;
create table if not exists app.devices(endpoint text primary key,user_id uuid not null references public.profiles on delete cascade,p256dh text not null,auth text not null,created_at timestamptz not null default now());
create index if not exists devices_user on app.devices(user_id);
create table if not exists app.reminders(user_id uuid primary key references public.profiles on delete cascade,at time not null default '20:30',tz text not null,friends boolean not null default true,sent date);
create table if not exists app.outbox(id bigint generated always as identity primary key,user_id uuid not null references public.profiles on delete cascade,from_id uuid references public.profiles on delete cascade,title text not null,body text not null,created_at timestamptz not null default now(),taken boolean not null default false);
create table if not exists app.widget_keys(hash bytea primary key,user_id uuid not null references public.profiles on delete cascade,created_at timestamptz not null default now());
revoke all on all tables in schema app from public,anon,authenticated;

-- may v see u's reading? (sharing on, neither has blocked the other)
create or replace function app.visible(v uuid,u uuid) returns boolean language sql stable security definer set search_path='' as
$$select v=u or (coalesce((select share from public.profiles where id=u),false) and not exists(select 1 from public.blocks where (user_id=v and blocked=u) or (user_id=u and blocked=v)))$$;
create or replace function app.finished(u uuid,d date) returns boolean language sql stable security definer set search_path='' as
$$select exists(select 1 from public.activity where user_id=u and day=d and minutes>=goal)$$;
-- days in a row up to today; today only counts once it is finished, and an unfinished today does not break it
create or replace function app.streak(u uuid,today date) returns int language sql stable security definer set search_path='' as $$
  with f as(select day,day+(row_number() over(order by day desc))::int g from public.activity where user_id=u and minutes>=goal and day<=today+1),
  t as(select max(day) m from f)
  select case when m>=today-1 then (select count(*)::int from f where g=m+1) else 0 end from t$$;
create or replace function app.group_status(v uuid,g uuid,today date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p jsonb;n int:=0;d date;need int;got int;begin
  select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'you',x.id=v,'hidden',not x.vis,'done',x.vis and x.day is not null and x.minutes>=x.goal,'minutes',case when x.vis then coalesce(x.minutes,0) end,'goal',case when x.vis then x.goal end,
    'streak',case when x.vis then app.streak(x.id,today) else 0 end,'ref',x.ref,'week',x.week) order by x.joined_at,x.id) into p
  from(select f.id,f.name,m.joined_at,app.visible(v,f.id) vis,a.day,a.minutes,a.goal,
      case when app.visible(v,f.id) then (select l.ref from public.activity l where l.user_id=f.id order by l.day desc limit 1) end ref,
      case when app.visible(v,f.id) then (select count(*)::int from public.activity w where w.user_id=f.id and w.minutes>=w.goal and w.day between today-extract(dow from today)::int and today+1) end week
    from public.members m join public.profiles f on f.id=m.user_id
    left join lateral(select * from public.activity a where a.user_id=f.id and a.day between today and today+1 order by a.day desc limit 1) a on true where m.group_id=g) x;
  d:=today;
  while n<1000 loop
    select count(*),count(*) filter(where app.finished(m.user_id,d)) into need,got from public.members m where m.group_id=g and m.joined_at::date<=d and app.visible(v,m.user_id);
    if need>=2 and got=need then n:=n+1; elsif d<today then exit; end if;
    d:=d-1;
  end loop;
  return(select jsonb_build_object('id',k.id,'name',k.name,'week',k.week,'streak',n,'people',coalesce(p,'[]'::jsonb)) from public.groups k where k.id=g);end$$;
create or replace function app.near(day date) returns date language sql stable set search_path='' as $$select least(greatest(coalesce(day,current_date),current_date-1),current_date+1)$$;
create or replace function public.group_status(g uuid,day date) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin if not app.member(g) then raise exception 'You’re no longer in this group.';end if;return app.group_status(auth.uid(),g,app.near(day));end$$;

-- widgets: a key that can only read this summary, kept as a hash
create or replace function public.new_widget_key() returns text language plpgsql security definer set search_path='' as $$
declare k text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');u uuid:=auth.uid();begin
  if u is null then raise exception 'Sign in first.';end if;
  insert into app.widget_keys(hash,user_id) values(sha256(convert_to(k,'UTF8')),u);
  delete from app.widget_keys where user_id=u and hash not in(select hash from app.widget_keys where user_id=u order by created_at desc limit 6);return k;end$$;
create or replace function public.clear_widget_keys() returns void language sql security definer set search_path='' as $$delete from app.widget_keys where user_id=auth.uid()$$;
create or replace function public.widget(key text,day date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid;d date:=app.near(day);begin
  select user_id into u from app.widget_keys where hash=sha256(convert_to(widget.key,'UTF8'));
  if u is null then raise exception 'This widget has been turned off.';end if;
  return jsonb_build_object('streak',app.streak(u,d),'done',app.finished(u,d),'groups',coalesce((select jsonb_agg(jsonb_build_object('name',s->'name','streak',s->'streak',
    'people',(select jsonb_agg(jsonb_build_object('name',q->'name','you',q->'you','done',q->'done','streak',q->'streak')) from jsonb_array_elements(s->'people') q where not (q->>'hidden')::boolean)) order by j)
    from(select app.group_status(u,m.group_id,d) s,m.joined_at j from public.members m where m.user_id=u) z),'[]'::jsonb));end$$;

-- notifications
create or replace function public.push_key() returns text language sql stable security definer set search_path='' as $$select vapid_pub from app.config where auth.uid() is not null$$;
create or replace function public.my_reminder() returns jsonb language sql stable security definer set search_path='' as
$$select jsonb_build_object('at',to_char(at,'HH24:MI'),'friends',friends) from app.reminders where user_id=auth.uid()$$;
create or replace function public.set_reminder(endpoint text,p256dh text,auth text,at time,tz text,friends boolean) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();l timestamp;begin
  if u is null then raise exception 'Sign in first.';end if;
  if not exists(select 1 from pg_catalog.pg_timezone_names n where n.name=set_reminder.tz) then raise exception 'Your phone’s time zone isn’t recognised.';end if;
  if endpoint !~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/' or length(endpoint)>1000 or p256dh !~ '^[A-Za-z0-9_-]{87}$' or set_reminder.auth !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'This browser’s notifications aren’t supported.';end if;
  insert into app.devices values(set_reminder.endpoint,u,set_reminder.p256dh,set_reminder.auth) on conflict on constraint devices_pkey do update set user_id=u,p256dh=excluded.p256dh,auth=excluded.auth,created_at=now();
  delete from app.devices v where v.user_id=u and v.endpoint not in(select q.endpoint from app.devices q where q.user_id=u order by q.created_at desc limit 6);
  l:=now() at time zone set_reminder.tz;   -- a time that has already passed starts tomorrow
  insert into app.reminders values(u,set_reminder.at,set_reminder.tz,set_reminder.friends,case when l::time>=set_reminder.at then l::date end)
    on conflict on constraint reminders_pkey do update set at=excluded.at,tz=excluded.tz,friends=excluded.friends,sent=case when app.reminders.at=excluded.at or app.reminders.sent=l::date then app.reminders.sent else excluded.sent end;end$$;
create or replace function public.stop_reminder(endpoint text) returns void language plpgsql security definer set search_path='' as $$
begin delete from app.devices d where d.user_id=auth.uid() and (d.endpoint=stop_reminder.endpoint or stop_reminder.endpoint is null);
  if not exists(select 1 from app.devices d where d.user_id=auth.uid()) then delete from app.reminders where user_id=auth.uid();end if;end$$;
create or replace function app.kick() returns void language plpgsql security definer set search_path='' as $$
declare c app.config;begin select * into c from app.config;
  if c.url is null or to_regnamespace('net') is null then return;end if;
  execute 'select net.http_post(url:=$1,body:=$2,headers:=$3)' using c.url||'/functions/v1/remind',jsonb_build_object('secret',c.secret),jsonb_build_object('Content-Type','application/json','apikey',c.apikey);end$$;
create or replace function public.nudge(g uuid,who uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();begin   -- true if it reached a phone that has notifications on; at most one a day from each friend
  if not app.member(g) or u=who or not exists(select 1 from public.members where group_id=g and user_id=who) or not app.visible(who,u) then raise exception 'You can’t nudge this person.';end if;
  perform pg_advisory_xact_lock(hashtextextended(who::text,3));
  if not exists(select 1 from app.devices where user_id=who) or exists(select 1 from app.outbox where user_id=who and from_id=u and created_at>now()-interval '20 hours') then return false;end if;
  insert into app.outbox(user_id,from_id,title,body) select who,u,p.name||' is thinking of you','Have you had a chance to read today?' from public.profiles p where p.id=u;
  perform app.kick();return true;end$$;
create or replace function app.evening(u uuid,today date,friends boolean) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me boolean:=app.finished(u,today);n int:=app.streak(u,today);r record;s jsonb;late text[]:='{}';lines text[]:='{}';full_ text;c int;begin
  if not me then lines:=lines||case when n>1 then format('You haven’t finished today’s reading. Your streak is %s days.',n) else 'There’s still time for today’s reading.' end;end if;
  if friends then for r in select group_id from public.members where user_id=u order by joined_at loop
    s:=app.group_status(u,r.group_id,today);
    late:=late||array(select q->>'name' from jsonb_array_elements(s->'people') q where not (q->>'you')::boolean and not (q->>'hidden')::boolean and not (q->>'done')::boolean and not q->>'name'=any(late));
    if (select count(*) filter(where not (q->>'hidden')::boolean)>1 and bool_and((q->>'done')::boolean or (q->>'hidden')::boolean) from jsonb_array_elements(s->'people') q) then full_:=coalesce(full_,s->>'name');end if;
  end loop;end if;
  c:=cardinality(late);
  if c>0 then lines:=lines||(case when c=1 then late[1]||' hasn’t' when c=2 then late[1]||' and '||late[2]||' haven’t' when c=3 then late[1]||', '||late[2]||' and '||late[3]||' haven’t' else late[1]||', '||late[2]||' and '||(c-2)||' others haven’t' end||' finished today.'||case when me then ' Send some encouragement?' else '' end);end if;
  if c=0 and me and full_ is not null then lines:=lines||('Everyone in '||full_||' has read today.');end if;
  if cardinality(lines)=0 then return null;end if;
  return jsonb_build_object('title',case when not me then 'Your reading today' when c>0 then 'Your friends today' else 'All done' end,'body',array_to_string(lines,' '),'go',case when me then 'friends' else '' end);end$$;
-- the sender calls these with the project's own random secret
create or replace function public.push_jobs(secret text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c app.config;o jsonb:='[]';r record;m jsonb;begin
  select * into c from app.config;if secret is null or c.secret<>push_jobs.secret then raise exception 'No.' using errcode='42501';end if;
  for r in select e.*,(now() at time zone e.tz)::date d from app.reminders e where (now() at time zone e.tz)::time>=e.at and coalesce(e.sent,'-infinity')<(now() at time zone e.tz)::date for update skip locked loop
    update app.reminders set sent=r.d where user_id=r.user_id;m:=app.evening(r.user_id,r.d,r.friends);
    if m is not null then o:=o||coalesce((select jsonb_agg(jsonb_build_object('endpoint',v.endpoint,'p256dh',v.p256dh,'auth',v.auth,'message',m)) from app.devices v where v.user_id=r.user_id),'[]'::jsonb);end if;end loop;
  for r in update app.outbox set taken=true where not taken and created_at>now()-interval '6 hours' returning * loop
    o:=o||coalesce((select jsonb_agg(jsonb_build_object('endpoint',v.endpoint,'p256dh',v.p256dh,'auth',v.auth,'message',jsonb_build_object('title',r.title,'body',r.body,'go',''))) from app.devices v where v.user_id=r.user_id),'[]'::jsonb);end loop;
  delete from app.outbox where created_at<now()-interval '2 days';
  return jsonb_build_object('jobs',o,'pub',c.vapid_pub,'priv',c.vapid_priv,'home',c.home);end$$;
create or replace function public.push_report(secret text,gone text[] default '{}',pub text default null,priv jsonb default null) returns void language plpgsql security definer set search_path='' as $$
begin
  if secret is null or not exists(select 1 from app.config c where c.secret=push_report.secret) then raise exception 'No.' using errcode='42501';end if;
  delete from app.devices where endpoint=any(gone);
  if pub is not null then update app.config set vapid_pub=pub,vapid_priv=priv where vapid_pub is null;end if;end$$;

revoke all on all functions in schema app from public,anon,authenticated;
grant execute on function app.member(uuid),app.together(uuid),app.blocked(uuid),app.shares(uuid),app.owns(uuid),app.sees_message(bigint) to authenticated;
revoke all on function public.create_group(text,int,text),public.join_group(text),public.new_invite(uuid),public.leave_group(uuid),public.remove_member(uuid,uuid),public.delete_account() from public,anon;
grant execute on function public.create_group(text,int,text),public.join_group(text),public.new_invite(uuid),public.leave_group(uuid),public.remove_member(uuid,uuid),public.delete_account() to authenticated;
revoke all on function public.group_status(uuid,date),public.new_widget_key(),public.clear_widget_keys(),public.push_key(),public.my_reminder(),public.set_reminder(text,text,text,time,text,boolean),public.stop_reminder(text),public.nudge(uuid,uuid),public.widget(text,date),public.push_jobs(text),public.push_report(text,text[],text,jsonb) from public,anon,authenticated;
grant execute on function public.group_status(uuid,date),public.new_widget_key(),public.clear_widget_keys(),public.push_key(),public.my_reminder(),public.set_reminder(text,text,text,time,text,boolean),public.stop_reminder(text),public.nudge(uuid,uuid) to authenticated;
grant execute on function public.widget(text,date),public.push_jobs(text),public.push_report(text,text[],text,jsonb) to anon,authenticated;  -- each checks its own key first
notify pgrst,'reload schema';
commit;

-- Stillwater update 1: group plans, prayer requests, profile cards, daily check-ins, clearer invites.
-- Paste all of this into Supabase > SQL Editor > Run. Safe to run again.
begin;
-- a plan the whole group follows, one part a day
alter table public.groups add column if not exists study text check(study ~ '^[A-Za-z0-9-]{1,30}$');
alter table public.groups add column if not exists study_start date;
create table if not exists public.study_done(
  group_id uuid not null, user_id uuid not null, part smallint not null check(part between 1 and 200),
  primary key(group_id,user_id,part),
  foreign key(group_id,user_id) references public.members(group_id,user_id) on delete cascade);
-- prayer requests. With a name: user_id is set. Without: nobody's id is stored, only a scrambled key kept on the writer's phone.
create table if not exists public.requests(
  id uuid primary key default gen_random_uuid(), group_id uuid not null references public.groups on delete cascade,
  user_id uuid references public.profiles on delete cascade, key text, body text not null check(char_length(btrim(body)) between 1 and 500),
  day date not null default current_date, answered boolean not null default false, check((user_id is null)<>(key is null)));
create index if not exists requests_group on public.requests(group_id,day desc);
create table if not exists public.request_prayed(
  request_id uuid not null references public.requests on delete cascade, user_id uuid not null references public.profiles on delete cascade,
  primary key(request_id,user_id));
-- your character, if you choose to show it. Same rule as your reading: only people in your groups, never someone you've blocked, and nobody at all while your reading is hidden.
alter table public.profiles drop column if exists card;
create table if not exists public.cards(user_id uuid primary key references public.profiles on delete cascade,card jsonb not null check(octet_length(card::text)<=1000));

alter table public.study_done enable row level security;alter table public.requests enable row level security;alter table public.request_prayed enable row level security;
revoke all on public.study_done,public.requests,public.request_prayed from anon,authenticated,public; -- only through the functions below
alter table public.cards enable row level security;revoke all on public.cards from anon,authenticated,public;grant select,insert,update,delete on public.cards to authenticated;
drop policy if exists mine on public.cards;create policy mine on public.cards for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists friends on public.cards;create policy friends on public.cards for select to authenticated using(app.together(user_id) and app.shares(user_id) and not app.blocked(user_id));

create or replace function public.start_study(g uuid,study text,start date) returns void language plpgsql security definer set search_path='' as $$
begin
  if not app.member(g) then raise exception 'You’re no longer in this group.';end if;
  if start_study.study is not null and (start is null or start<current_date-1 or start>current_date+14) then raise exception 'Choose a start in the next two weeks.';end if;
  update public.groups x set study=start_study.study,study_start=case when start_study.study is not null then start end where x.id=g;
  delete from public.study_done d where d.group_id=g;end$$;
create or replace function public.finish_part(g uuid,part int) returns void language plpgsql security definer set search_path='' as $$
begin
  if not app.member(g) then raise exception 'You’re no longer in this group.';end if;
  insert into public.study_done values(g,auth.uid(),finish_part.part) on conflict do nothing;end$$;
create or replace function public.study_status(g uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not app.member(g) then raise exception 'You’re no longer in this group.';end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name',f.name,'you',f.id=auth.uid(),'parts',(select coalesce(jsonb_agg(d.part order by d.part),'[]') from public.study_done d where d.group_id=g and d.user_id=f.id)) order by m.joined_at,f.id)
    from public.members m join public.profiles f on f.id=m.user_id where m.group_id=g and app.visible(auth.uid(),f.id)),'[]'::jsonb);end$$;

create or replace function app.request_key(k text) returns text language sql immutable set search_path='' as $$select encode(sha256(convert_to(k,'UTF8')),'hex')$$;
create or replace function public.ask_prayer(g uuid,body text,key text default null) returns uuid language plpgsql security definer set search_path='' as $$
declare r uuid;begin
  if not app.member(g) then raise exception 'You’re no longer in this group.';end if;
  if key is not null and char_length(key)<32 then raise exception 'That didn’t work. Try again.';end if;
  perform pg_advisory_xact_lock(hashtextextended(g::text,2));
  if (select count(*) from public.requests q where q.group_id=g and q.day>=current_date)>=30 then raise exception 'That’s a lot of requests for one day. Try again tomorrow.';end if;
  insert into public.requests(group_id,user_id,key,body) values(g,case when ask_prayer.key is null then auth.uid() end,app.request_key(ask_prayer.key),btrim(ask_prayer.body)) returning id into r;return r;end$$;
-- newest day first, and in no particular order within a day, so the order gives nobody away
create or replace function public.prayers(g uuid,keys text[] default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not app.member(g) then raise exception 'You’re no longer in this group.';end if;
  delete from public.requests q where q.group_id=g and q.day<current_date-60;
  return coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'body',q.body,'day',q.day,'answered',q.answered,'name',f.name,
      'mine',coalesce(q.user_id=auth.uid(),q.key in(select app.request_key(k) from unnest(keys[1:200]) k)),
      'count',(select count(*) from public.request_prayed p where p.request_id=q.id),'prayed',exists(select 1 from public.request_prayed p where p.request_id=q.id and p.user_id=auth.uid())) order by q.answered,q.day desc,q.id)
    from public.requests q left join public.profiles f on f.id=q.user_id where q.group_id=g and (q.user_id is null or not app.blocked(q.user_id))),'[]'::jsonb);end$$;
create or replace function public.pray_for(request uuid,yes boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.requests q where q.id=request and app.member(q.group_id)) then raise exception 'That request has been removed.';end if;
  if yes then insert into public.request_prayed values(request,auth.uid()) on conflict do nothing;
  else delete from public.request_prayed p where p.request_id=request and p.user_id=auth.uid();end if;end$$;
-- the writer can mark it answered or remove it; whoever runs the group can remove it
create or replace function public.close_request(request uuid,remove boolean,key text default null) returns void language plpgsql security definer set search_path='' as $$
declare q public.requests;own boolean;begin
  select * into q from public.requests x where x.id=request;
  if q.id is null or not app.member(q.group_id) then raise exception 'That request has been removed.';end if;
  own:=coalesce(q.user_id=auth.uid(),q.key=app.request_key(close_request.key),false);
  if remove and (own or app.owns(q.group_id)) then delete from public.requests x where x.id=request;
  elsif own and not remove then update public.requests x set answered=true where x.id=request;
  else raise exception 'Only the person who wrote it can do that.';end if;end$$;
revoke all on function app.request_key(text),public.start_study(uuid,text,date),public.finish_part(uuid,int),public.study_status(uuid),public.ask_prayer(uuid,text,text),public.prayers(uuid,text[]),public.pray_for(uuid,boolean),public.close_request(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.start_study(uuid,text,date),public.finish_part(uuid,int),public.study_status(uuid),public.ask_prayer(uuid,text,text),public.prayers(uuid,text[]),public.pray_for(uuid,boolean),public.close_request(uuid,boolean,text) to authenticated;
-- a daily check-in: one line about what stood out, seen by the same people who see your reading
alter table public.activity add column if not exists note text check(char_length(btrim(note)) between 1 and 280);
-- what an invite is for, so a friend knows before making an account. The code itself is the key.
create or replace function public.invite_preview(code text) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('group',g.name,'by',p.name,'week',g.week,'pact',g.pact,'people',(select count(*) from public.members m where m.group_id=g.id))
  from public.invites i join public.groups g on g.id=i.group_id join public.profiles p on p.id=g.owner where i.code=upper(btrim(invite_preview.code)) and i.expires_at>now()$$;
revoke all on function public.invite_preview(text) from public;
grant execute on function public.invite_preview(text) to anon,authenticated;
-- reading plans friends can see (also in update-2.sql). A row exists only while its owner has chosen that
create table if not exists public.plans(user_id uuid primary key references public.profiles on delete cascade,
  plan text not null check(plan ~ '^[a-z]{2,12}$'),done int not null check(done between 0 and 2000),total int not null check(total between 1 and 2000),day int check(day between 0 and 299));
alter table public.plans enable row level security;revoke all on public.plans from anon,authenticated,public;grant select,insert,update,delete on public.plans to authenticated;
drop policy if exists mine on public.plans;create policy mine on public.plans for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists friends on public.plans;create policy friends on public.plans for select to authenticated using(app.together(user_id) and app.shares(user_id) and not app.blocked(user_id));
notify pgrst,'reload schema';
commit;
