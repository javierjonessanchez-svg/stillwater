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
notify pgrst,'reload schema';
commit;
