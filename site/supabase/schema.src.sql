-- Planigo database: accounts, guests, progress, streaks, league, case content and video storage.
-- Run in Supabase: SQL Editor → New query → paste this whole file → Run.
-- Safe to run again: it only adds what is missing and replaces functions and the case content.
-- (Edit schema.src.sql, not schema.sql: "node site/supabase/build-sql.mjs" builds this file.)
--
-- Rules of the house:
--   * The browser holds only the public anon key, so every table has row-level security on.
--   * XP, streaks, freezes and plans are never written by the browser directly. They change
--     only inside the security-definer functions below, which check the numbers.
--   * Days are counted in India time (Asia/Kolkata), so a streak day ends at midnight IST.

-- ─────────────────────────────────────────────────────────────── tables

create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  display_name    text not null default '' check (char_length(display_name) <= 40),
  friend_code     text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  plan            text not null default 'free' check (plan in ('free', 'season', 'pro')),
  plan_expires_at timestamptz,
  xp              integer not null default 0 check (xp >= 0),
  streak          integer not null default 0 check (streak >= 0),
  best_streak     integer not null default 0 check (best_streak >= 0),
  last_played_on  date,
  freezes         integer not null default 1 check (freezes between 0 and 2),
  created_at      timestamptz not null default now()
);
-- A profiles table made earlier (by another version or a Supabase starter) keeps its own
-- columns; "if not exists" adds the ones Planigo needs without touching the rest.
alter table public.profiles add column if not exists display_name    text not null default '' check (char_length(display_name) <= 40);
alter table public.profiles add column if not exists friend_code     text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8));
alter table public.profiles add column if not exists plan            text not null default 'free' check (plan in ('free', 'season', 'pro'));
alter table public.profiles add column if not exists plan_expires_at timestamptz;
alter table public.profiles add column if not exists xp              integer not null default 0 check (xp >= 0);
alter table public.profiles add column if not exists streak          integer not null default 0 check (streak >= 0);
alter table public.profiles add column if not exists best_streak     integer not null default 0 check (best_streak >= 0);
alter table public.profiles add column if not exists last_played_on  date;
alter table public.profiles add column if not exists freezes         integer not null default 1 check (freezes between 0 and 2);
alter table public.profiles add column if not exists created_at      timestamptz not null default now();
alter table public.profiles add column if not exists about           jsonb;  -- the onboarding answers (site/onboard.js), written only by save_about()
alter table public.profiles add column if not exists avatar_path     text;   -- the profile photo in the private "avatars" bucket, set only by set_avatar()

create table if not exists public.cases (
  slug       text primary key,
  company    text not null,
  year       integer not null,
  title      text not null,
  decisions  integer not null check (decisions between 1 and 10),
  is_free    boolean not null default false,
  published  boolean not null default true,
  created_at timestamptz not null default now()
);
-- Added later; "if not exists" keeps a database made by an earlier version of this file working.
alter table public.cases add column if not exists sort_order    integer not null default 0;
alter table public.cases add column if not exists content       jsonb;  -- the whole playable case: context, lesson, data, decisions, outcome, GD card
alter table public.cases add column if not exists lesson_video  text;   -- path in the "media" storage bucket
alter table public.cases add column if not exists lesson_poster text;   -- the video's poster image, same bucket

create table if not exists public.case_plays (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  case_slug    text not null references public.cases (slug),
  picks        smallint[] not null,
  reasons      text[] not null default '{}',
  reflection   text not null default '' check (char_length(reflection) <= 240),
  matched      smallint not null,
  xp           integer not null default 0,
  profile_name text,
  dims         jsonb,
  played_on    date not null default ((now() at time zone 'Asia/Kolkata')::date),
  completed_at timestamptz not null default now()
);
alter table public.case_plays add column if not exists reasons      text[] not null default '{}';
alter table public.case_plays add column if not exists reflection   text not null default '' check (char_length(reflection) <= 240);
alter table public.case_plays add column if not exists xp           integer not null default 0;
alter table public.case_plays add column if not exists profile_name text;
alter table public.case_plays add column if not exists dims         jsonb;
alter table public.case_plays add column if not exists played_on    date not null default ((now() at time zone 'Asia/Kolkata')::date);
alter table public.case_plays add column if not exists completed_at timestamptz not null default now();
create index if not exists case_plays_user_idx on public.case_plays (user_id, completed_at desc);
create index if not exists case_plays_week_idx on public.case_plays (played_on, user_id);

-- Friendships are stored both ways (A→B and B→A) so each person's list is one lookup.
create table if not exists public.friends (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  friend_id  uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

-- ─────────────────────────────────────────────────────────────── seed

-- Every case, word for word as the site plays it (built from site/cases.js).
-- Free cases can be played by everyone, guests included.
@@CASES_SQL@@

-- ─────────────────────────────────────────────────────────────── storage (videos and images)

-- A public bucket: anyone with the link can watch. Upload files in the dashboard:
-- Storage → media → create folder "lessons" → drag in each lesson's .mp4 and .jpg
-- (penetration-pricing, habit-before-revenue, price-anchoring, access-barrier, crisis-management, cost-leadership).
-- A lesson not uploaded yet plays from the website's own copy.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['video/mp4', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Profile photos: a PRIVATE bucket. The site makes each photo a 256px square before upload.
-- A photo can be seen only by its owner and their league friends, through links that expire.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Each person writes only inside their own folder, <user id>/..., and guests can't upload.
drop policy if exists "avatars: own folder upload" on storage.objects;
create policy "avatars: own folder upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
              and coalesce((select auth.jwt() ->> 'is_anonymous')::boolean, false) = false);
drop policy if exists "avatars: own folder change" on storage.objects;
create policy "avatars: own folder change" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "avatars: own folder delete" on storage.objects;
create policy "avatars: own folder delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Seeing (and so getting a link to) a photo: your own, or a league friend's.
drop policy if exists "avatars: me and my friends see" on storage.objects;
create policy "avatars: me and my friends see" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.friends f
                where f.user_id = (select auth.uid()) and f.friend_id::text = (storage.foldername(name))[1])));

-- ─────────────────────────────────────────────────────────────── new users

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    -- Guests (anonymous sign-in) have no email, so they start as "Guest".
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), nullif(split_part(new.email, '@', 1), ''), 'Guest'), 40)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────── access

alter table public.profiles   enable row level security;
alter table public.cases      enable row level security;
alter table public.case_plays enable row level security;
alter table public.friends    enable row level security;

revoke all on public.profiles, public.cases, public.case_plays, public.friends from anon, authenticated;
-- Everyone may list cases, but not read their content: Pro content comes only through get_case().
grant select (slug, company, year, title, decisions, is_free, published, sort_order, lesson_poster, created_at)
  on public.cases to anon, authenticated;
grant select on public.profiles, public.case_plays, public.friends to authenticated;
grant update (display_name) on public.profiles to authenticated;  -- the only column people edit themselves

drop policy if exists "cases are public" on public.cases;
create policy "cases are public" on public.cases for select to anon, authenticated using (published);

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));

drop policy if exists "rename own profile" on public.profiles;
create policy "rename own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "read own plays" on public.case_plays;
create policy "read own plays" on public.case_plays for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "read own friends" on public.friends;
create policy "read own friends" on public.friends for select to authenticated using (user_id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────── functions

-- Is this person's paid plan active right now?
create or replace function public.plan_active(p public.profiles)
returns boolean language sql stable set search_path = '' as $$
  select p.plan <> 'free' and (p.plan_expires_at is null or p.plan_expires_at > now());
$$;

-- Is this a guest (Supabase anonymous sign-in) rather than an account with an email?
create or replace function public.is_guest(uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select u.is_anonymous from auth.users u where u.id = uid), false);
$$;

-- One case to play. Free cases go to everyone, guests and logged-out visitors included;
-- the rest only to people with an active Season pass or Pro.
create or replace function public.get_case(p_slug text)
returns json language plpgsql stable security definer set search_path = '' as $$
declare
  c public.cases;
begin
  select * into c from public.cases where slug = p_slug and published;
  if not found then
    raise exception 'That case does not exist.' using errcode = 'P0002';
  end if;
  if not c.is_free and not exists (
       select 1 from public.profiles p where p.id = auth.uid() and public.plan_active(p)) then
    raise exception 'This case is part of Pro.' using errcode = '42501';
  end if;
  return json_build_object(
    'slug', c.slug, 'company', c.company, 'year', c.year, 'title', c.title,
    'decisions', c.decisions, 'is_free', c.is_free,
    'lesson_video', c.lesson_video, 'lesson_poster', c.lesson_poster,
    'content', c.content
  );
end $$;

-- Everything the account panel needs, with the streak as it stands today
-- (a stored streak of 9 is really 0 if the last case was a week ago).
create or replace function public.me()
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'display_name',    p.display_name,
    'is_guest',        public.is_guest(p.id),
    'friend_code',     p.friend_code,
    'plan',            case when public.plan_active(p) then p.plan else 'free' end,
    'plan_expires_at', p.plan_expires_at,
    'xp',              p.xp,
    'best_streak',     p.best_streak,
    'freezes',         p.freezes,
    'about',           p.about,
    'avatar_path',     p.avatar_path,
    'played_today',    coalesce(p.last_played_on = t.d, false),
    'streak',          case
                         when p.last_played_on >= t.d - 1 then p.streak
                         when p.last_played_on = t.d - 2 and p.freezes > 0 then p.streak
                         else 0
                       end
  )
  from public.profiles p, (select (now() at time zone 'Asia/Kolkata')::date as d) t
  where p.id = auth.uid();
$$;

-- Save a finished case and move the streak on. Returns the new numbers.
--   * XP counts only the first time someone finishes a given case, and at most 100.
--   * One missed day is covered by a freeze, if there is one left.
--   * Every 7th streak day earns a freeze, holding at most 2.
create or replace function public.complete_case(
  p_case         text,
  p_picks        smallint[],
  p_reasons      text[],
  p_reflection   text,
  p_matched      smallint,
  p_xp           integer,
  p_profile_name text,
  p_dims         jsonb
)
returns json language plpgsql security definer set search_path = '' as $$
declare
  uid         uuid := auth.uid();
  today       date := (now() at time zone 'Asia/Kolkata')::date;
  c           public.cases;
  p           public.profiles;
  first_time  boolean;
  gained      integer;
  used_freeze boolean := false;
  new_streak  integer;
  new_freezes integer;
begin
  if uid is null then
    raise exception 'Log in to save your case.' using errcode = '28000';
  end if;

  select * into c from public.cases where slug = p_case and published;
  if not found then
    raise exception 'That case does not exist.' using errcode = 'P0002';
  end if;

  select * into p from public.profiles where id = uid for update;
  if not found then
    raise exception 'Your profile is missing. Log out and back in.' using errcode = 'P0002';
  end if;

  if not c.is_free and not public.plan_active(p) then
    raise exception 'This case is part of Pro.' using errcode = '42501';
  end if;

  if coalesce(array_length(p_picks, 1), 0) <> c.decisions
     or p_matched is null or p_matched < 0 or p_matched > c.decisions
     or exists (select 1 from unnest(p_picks) x where x is null or x < 0 or x > 5) then
    raise exception 'That result does not fit this case.' using errcode = '22023';
  end if;

  first_time := not exists (select 1 from public.case_plays where user_id = uid and case_slug = p_case);
  gained := case when first_time then least(greatest(coalesce(p_xp, 0), 0), 100) else 0 end;

  if p.last_played_on = today then
    new_streak := p.streak;
  elsif p.last_played_on = today - 1 then
    new_streak := p.streak + 1;
  elsif p.last_played_on = today - 2 and p.freezes > 0 then
    new_streak := p.streak + 1;
    used_freeze := true;
  else
    new_streak := 1;
  end if;

  new_freezes := p.freezes - (case when used_freeze then 1 else 0 end);
  if new_streak > p.streak and new_streak % 7 = 0 then
    new_freezes := new_freezes + 1;
  end if;
  new_freezes := least(greatest(new_freezes, 0), 2);

  insert into public.case_plays (user_id, case_slug, picks, reasons, reflection, matched, xp, profile_name, dims, played_on)
  values (
    uid, p_case, p_picks,
    coalesce((select array_agg(left(coalesce(r, ''), 200) order by i)
              from unnest(p_reasons[1:c.decisions]) with ordinality as u(r, i)), '{}'),
    left(coalesce(p_reflection, ''), 240),
    p_matched, gained, left(p_profile_name, 40), p_dims, today
  );

  update public.profiles
     set xp = xp + gained,
         streak = new_streak,
         best_streak = greatest(best_streak, new_streak),
         last_played_on = today,
         freezes = new_freezes
   where id = uid;

  return json_build_object(
    'xp_gained',   gained,
    'xp_total',    p.xp + gained,
    'streak',      new_streak,
    'best_streak', greatest(p.best_streak, new_streak),
    'freezes',     new_freezes,
    'used_freeze', used_freeze,
    'first_time',  first_time
  );
end $$;

-- Add a friend by their 8-character code. Both people see each other in the league.
-- Save the onboarding answers. Only known values are kept (the same lists as site/about-fit.js);
-- the name also becomes the league name while that is still "Guest" or empty.
create or replace function public.save_about(p jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid    uuid := auth.uid();
  v_name text;
  v      jsonb;
begin
  if uid is null then raise exception 'Log in first.'; end if;
  if jsonb_typeof(p) is distinct from 'object' then raise exception 'That profile could not be read.'; end if;
  v_name := left(btrim(regexp_replace(coalesce(p ->> 'name', ''), '\s+', ' ', 'g')), 40);
  v := jsonb_build_object(
    'v',        1,
    'name',     v_name,
    'age',      case when p ->> 'age' in ('u18', '18-21', '22-25', '26-30', '31+') then p ->> 'age' end,
    'stage',    case when p ->> 'stage' in ('school', 'college', 'prep', 'mba', 'jobhunt', 'work', 'business', 'curious') then p ->> 'stage' end,
    'goals',    coalesce((
                  select jsonb_agg(g order by n) from (
                    select g, min(n) as n
                    from jsonb_array_elements_text(case when jsonb_typeof(p -> 'goals') = 'array' then p -> 'goals' else '[]'::jsonb end) with ordinality as t(g, n)
                    where g in ('gdpi', 'placement', 'work', 'startup', 'news')
                    group by g order by min(n) limit 2
                  ) x), '[]'::jsonb),
    'examDate', case when p ->> 'examDate' ~ '^\d{4}-\d{2}-\d{2}$' then p ->> 'examDate' end,
    'sectors',  coalesce((
                  select jsonb_agg(g order by n) from (
                    select g, min(n) as n
                    from jsonb_array_elements_text(case when jsonb_typeof(p -> 'sectors') = 'array' then p -> 'sectors' else '[]'::jsonb end) with ordinality as t(g, n)
                    where g in ('telecom', 'fmcg', 'travel', 'fintech', 'retail', 'tech', 'auto', 'media')
                    group by g
                  ) x), '[]'::jsonb),
    'gut',      case when jsonb_typeof(p -> 'gut') = 'object' and jsonb_typeof(p -> 'gut' -> 'slug') = 'string' and jsonb_typeof(p -> 'gut' -> 'pick') = 'string'
                     then jsonb_build_object('slug', left(p -> 'gut' ->> 'slug', 40), 'pick', left(p -> 'gut' ->> 'pick', 20)) end,
    'skipped',  case when jsonb_typeof(p -> 'skipped') = 'boolean' then (p -> 'skipped')::boolean else false end,
    'at',       case when jsonb_typeof(p -> 'at') = 'number' then p -> 'at' else to_jsonb(floor(extract(epoch from now()) * 1000)) end
  );
  update public.profiles
     set about = v,
         display_name = case when v_name <> '' and display_name in ('', 'Guest') then v_name else display_name end
   where id = uid;
end $$;

-- Set or clear the profile photo. The path must be the caller's own folder and a file name the
-- site makes (site/photo.js): <user id>/<number>.webp or .jpg. Guests can't have one.
create or replace function public.set_avatar(p_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Log in first.'; end if;
  if p_path is not null then
    if public.is_guest(uid) then raise exception 'Create a free account to add a photo.'; end if;
    if p_path !~ ('^' || uid::text || '/[0-9]{1,15}\.(webp|jpg)$') then raise exception 'That photo could not be saved.'; end if;
  end if;
  update public.profiles set avatar_path = p_path where id = uid;
end $$;

create or replace function public.add_friend(p_code text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  uid   uuid := auth.uid();
  fid   uuid;
  fname text;
begin
  if uid is null then
    raise exception 'Log in to add friends.' using errcode = '28000';
  end if;
  if public.is_guest(uid) then
    raise exception 'Create a free account to join a league.' using errcode = '42501';
  end if;

  select id, display_name into fid, fname
    from public.profiles where friend_code = upper(trim(p_code));
  if fid is null then
    raise exception 'No one has that code. Check it and try again.' using errcode = 'P0002';
  end if;
  if fid = uid then
    raise exception 'That is your own code.' using errcode = '22023';
  end if;
  if (select count(*) from public.friends where user_id = uid) >= 50 then
    raise exception 'Your league is full (50 friends).' using errcode = '54000';
  end if;

  insert into public.friends (user_id, friend_id)
  values (uid, fid), (fid, uid)
  on conflict do nothing;
  return fname;
end $$;

create or replace function public.remove_friend(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fid uuid;
begin
  select id into fid from public.profiles where friend_code = upper(trim(p_code));
  delete from public.friends
   where (user_id = uid and friend_id = fid) or (user_id = fid and friend_id = uid);
end $$;

-- This week's table: you and your friends, by XP earned since Monday (India time).
-- The return type gained avatar_path, and Postgres can't change that in place: drop, then create.
drop function if exists public.league();
create or replace function public.league()
returns table (display_name text, friend_code text, weekly_xp bigint, is_me boolean, avatar_path text)
language sql stable security definer set search_path = '' as $$
  with members as (
    select auth.uid() as id
    union
    select f.friend_id from public.friends f where f.user_id = auth.uid()
  ),
  wk as (select date_trunc('week', now() at time zone 'Asia/Kolkata')::date as start)
  select p.display_name,
         p.friend_code,
         coalesce(sum(cp.xp), 0)::bigint as weekly_xp,
         p.id = auth.uid() as is_me,
         p.avatar_path
    from members m
    join public.profiles p on p.id = m.id
    left join public.case_plays cp on cp.user_id = p.id and cp.played_on >= (select start from wk)
   group by p.id, p.display_name, p.friend_code, p.avatar_path
   order by weekly_xp desc, p.display_name;
$$;

-- Only signed-in people may call these.
revoke execute on function public.me()                    from public, anon;
revoke execute on function public.complete_case(text, smallint[], text[], text, smallint, integer, text, jsonb) from public, anon;
revoke execute on function public.add_friend(text)        from public, anon;
revoke execute on function public.remove_friend(text)     from public, anon;
revoke execute on function public.league()                from public, anon;
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.is_guest(uuid)          from public, anon, authenticated;
revoke execute on function public.get_case(text)          from public;
grant  execute on function public.get_case(text)          to anon, authenticated;
grant  execute on function public.me()                    to authenticated;
grant  execute on function public.complete_case(text, smallint[], text[], text, smallint, integer, text, jsonb) to authenticated;
grant  execute on function public.add_friend(text)        to authenticated;
grant  execute on function public.remove_friend(text)     to authenticated;
grant  execute on function public.league()                to authenticated;
grant  execute on function public.save_about(jsonb)        to authenticated;
revoke execute on function public.set_avatar(text)        from public, anon;
grant  execute on function public.set_avatar(text)        to authenticated;

-- Giving someone Pro (until payments are wired up), run as admin in the SQL Editor:
--   update public.profiles set plan = 'pro', plan_expires_at = now() + interval '1 year'
--   where id = (select id from auth.users where email = 'someone@example.com');
