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

revoke all on all functions in schema app from public,anon,authenticated;
grant execute on function app.member(uuid),app.together(uuid),app.blocked(uuid),app.shares(uuid),app.owns(uuid),app.sees_message(bigint) to authenticated;
revoke all on function public.create_group(text,int,text),public.join_group(text),public.new_invite(uuid),public.leave_group(uuid),public.remove_member(uuid,uuid),public.delete_account() from public,anon;
grant execute on function public.create_group(text,int,text),public.join_group(text),public.new_invite(uuid),public.leave_group(uuid),public.remove_member(uuid,uuid),public.delete_account() to authenticated;
notify pgrst,'reload schema';
commit;
