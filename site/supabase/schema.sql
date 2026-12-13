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

-- The Jio case, word for word as the site plays it. Free, so guests can play it.
insert into public.cases (slug, company, year, title, decisions, is_free, sort_order, lesson_video, lesson_poster, content)
values ('jio-2016', 'Reliance Jio', 2016, 'Price a network nobody uses yet', 4, true, 1,
        'lessons/penetration-pricing.mp4', 'lessons/penetration-pricing.jpg',
        $case${"company":"Reliance Jio","year":"2016","role":"Head of Strategy","minutes":12,"context":[{"k":"September 2016","h":"You run strategy at Reliance Jio.","p":"Reliance has spent about <b>₹1.5 lakh crore</b> building a 4G-only network that reaches most of India. Launch is days away.","mood":"wave"},{"k":"The market","h":"Three big rivals already own the customer.","p":"<b>Airtel, Vodafone and Idea</b> hold most of India's mobile users. Data is expensive, so most people use very little of it and stick to voice calls.","mood":"think"},{"k":"The catch","h":"A great network with zero users.","p":"Most Indians already have a SIM they trust, and many phones still run on 2G. Your job: <b>get India onto Jio</b> and, in time, get it to pay.","mood":"happy"}],"lesson":{"concept":"Penetration pricing","video":"assets/video/penetration-pricing-v2","line":"Price very low, even free, to win users fast. Raise prices once they have made you a habit.","works":"It works when serving one more user costs almost nothing and users are hard to win back once they settle in.","risks":"Risks: burning cash for years, and regulators calling it predatory pricing."},"data":{"title":"How fast did Jio grow?","series":[{"t":"Oct 2016","v":16,"note":"About 16 million users in the first month."},{"t":"Dec 2016","v":72,"note":"About 72 million by the end of the free Welcome Offer."},{"t":"Feb 2017","v":100,"note":"100 million users in 170 days."},{"t":"Dec 2017","v":160,"note":"About 160 million, a year after charging began."},{"t":"Dec 2018","v":280,"note":"About 280 million users."},{"t":"Dec 2019","v":370,"note":"About 370 million: India's largest operator by users."}],"price":[{"y":"2014","v":"₹269","s":"per GB of mobile data"},{"y":"2018","v":"₹12","s":"per GB of mobile data"}],"src":"Company announcements and TRAI data, rounded. You will see the later numbers again at the end."},"decisions":[{"title":"Launch pricing","when":"Sep 2016","q":"How should Jio price its launch?","context":"The network has spare capacity and almost no cost for each extra user. Rivals will cut prices the moment you launch.","options":[{"t":"Match Airtel's prices and win on network quality","dims":{"risk":25,"horizon":40,"money":30,"reach":40}},{"t":"Give data and calls free for the first months","dims":{"risk":95,"horizon":85,"money":95,"reach":90}},{"t":"Price 20% under rivals from day one","dims":{"risk":55,"horizon":55,"money":55,"reach":60}}],"real":1,"what":"Jio launched on 5 September 2016 with data and calls free under a Welcome Offer, and voice calls free for life.","why":"With no users, the network sat idle anyway. Free removed every reason not to try Jio, and made millions of people use mobile data for the first time.","concept":"Penetration pricing","factors":[{"k":["cost","spare","capacity","marginal","idle","empty","unused"],"label":"the near-zero cost of each extra user"},{"k":["habit","try","trial","adopt","first","switch","users","acquire","scale","grow"],"label":"getting people to try Jio and mobile data"},{"k":["rival","airtel","vodafone","idea","compet","incumbent"],"label":"how the rivals would react"}]},{"title":"When the free period ends","when":"Dec 2016","q":"The Welcome Offer ends on 31 December. What now?","context":"Jio has about 72 million users, but has earned ₹0 from them. Many keep their old SIM as the main one and use Jio only for data.","options":[{"t":"Start charging full price from 1 January","dims":{"risk":30,"horizon":20,"money":10,"reach":40}},{"t":"Extend free service for three more months, with a daily data limit","dims":{"risk":80,"horizon":90,"money":85,"reach":80}},{"t":"Charge only the heaviest data users","dims":{"risk":50,"horizon":55,"money":50,"reach":60}}],"real":1,"what":"Jio extended free service to 31 March 2017 as the Happy New Year Offer, with a fair-use limit of 1 GB a day.","why":"Charging early would have pushed users back to their old SIM before the habit set in. The daily limit kept network costs under control.","concept":"Habit before revenue","factors":[{"k":["habit","sticky","switch","sim","dual","loyal","leave","churn","back"],"label":"the risk of users going back to their old SIM"},{"k":["cost","limit","cap","fair","usage","congest","load"],"label":"the cost of unlimited free usage"},{"k":["revenue","money","cash","pay","profit","earn","investor"],"label":"pressure to start earning"}]},{"title":"Turning users into payers","when":"Feb 2017","q":"How do you get 100 million free users to pay?","context":"Jio passed 100 million users in 170 days. Rivals are now cutting their own prices to stop the bleeding.","options":[{"t":"Raise prices to match the market","dims":{"risk":30,"horizon":25,"money":15,"reach":30}},{"t":"Keep a free tier paid for by advertising","dims":{"risk":85,"horizon":70,"money":90,"reach":85}},{"t":"A ₹99 membership, then ₹303 a month","dims":{"risk":60,"horizon":75,"money":60,"reach":75}}],"real":2,"what":"Jio launched Jio Prime: ₹99 to join, then ₹303 a month for roughly the benefits users had been getting free. About 72 million signed up by the deadline.","why":"A small one-time fee filtered serious users and made them feel they had joined something. ₹303 was still well under what rivals charged for similar data.","concept":"Commitment and price anchoring","factors":[{"k":["member","fee","commit","join","club","small","one-time","filter","serious"],"label":"a small commitment that filters serious users"},{"k":["cheap","lower","under","less","rival","compar","anchor","value"],"label":"staying cheaper than rivals"},{"k":["loyal","keep","retain","churn","stay"],"label":"keeping users from leaving"}]},{"title":"The phones that can't run Jio","when":"Jul 2017","q":"Hundreds of millions still use 2G feature phones. How do you reach them?","context":"Jio is 4G only. A large share of India, especially outside big cities, cannot afford a smartphone and so cannot use Jio at all.","options":[{"t":"Subsidise ₹2,000 smartphones with handset makers","dims":{"risk":60,"horizon":60,"money":50,"reach":70}},{"t":"A 4G feature phone for a ₹1,500 refundable deposit","dims":{"risk":85,"horizon":90,"money":80,"reach":95}},{"t":"Focus on smartphone users and wait for 2G to fade","dims":{"risk":15,"horizon":30,"money":30,"reach":15}}],"real":1,"what":"At its July 2017 AGM, Reliance announced the JioPhone: a 4G feature phone at an effective price of ₹0, with a ₹1,500 deposit refundable after three years.","why":"Feature-phone users wanted voice and a few apps, not a smartphone. A deposit, not a price, removed the cost barrier and pulled them straight onto Jio's 4G network.","concept":"Removing the access barrier","factors":[{"k":["2g","feature","rural","village","bharat","poor","income","small town"],"label":"the users still on 2G phones"},{"k":["afford","cost","price","cheap","subsid","deposit","free","barrier"],"label":"the cost of the device itself"},{"k":["network","data","4g","ecosystem","apps","lock"],"label":"getting them onto Jio's 4G network"}]}],"outcome":[{"t":"Sep 2016","p":"Jio launches free. It becomes one of the fastest product launches India has seen."},{"t":"Feb 2017","p":"<b>100 million users in 170 days.</b>"},{"t":"Apr 2017","p":"Jio Prime begins. About 72 million users had paid ₹99 to join."},{"t":"2017 to 2018","p":"Rivals cut prices hard. <b>Vodafone and Idea merge</b>; several smaller operators shut down or sell."},{"t":"2018","p":"Mobile data in India falls to about <b>₹12 per GB</b>, from about ₹269 in 2014."},{"t":"2019","p":"Jio becomes <b>India's largest operator</b> by users."},{"t":"2020","p":"Facebook and Google invest over <b>₹77,000 crore</b> together in Jio Platforms."}],"takeaway":{"concept":"Penetration pricing","principle":"When each extra user costs almost nothing and users stay once they settle in, win the habit first and charge later.","reflection":"Would this work for a company without Reliance's balance sheet? Where would you have drawn the line?"},"dims":[{"id":"risk","name":"Risk appetite","lo":"Careful","hi":"Bold"},{"id":"horizon","name":"Time horizon","lo":"This quarter","hi":"Next decade"},{"id":"money","name":"Monetisation","lo":"Cash first","hi":"Habit first"},{"id":"reach","name":"Market reach","lo":"Premium","hi":"Mass market"}],"gd":{"pro":["100 million users in 170 days","Made cheap mobile data normal across India","Brought feature-phone users onto 4G"],"con":["Rivals called it predatory pricing","The market shrank to three private players"],"ask":"Is giving a product away free a fair way to compete?"}}$case$::jsonb)
on conflict (slug) do update
  set company = excluded.company, year = excluded.year, title = excluded.title,
      decisions = excluded.decisions, is_free = excluded.is_free, sort_order = excluded.sort_order,
      lesson_video = excluded.lesson_video, lesson_poster = excluded.lesson_poster, content = excluded.content;

-- ─────────────────────────────────────────────────────────────── storage (videos and images)

-- A public bucket: anyone with the link can watch. Upload files in the dashboard:
-- Storage → media → create folder "lessons" → drag in penetration-pricing.mp4 and penetration-pricing.jpg.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['video/mp4', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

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
create or replace function public.league()
returns table (display_name text, friend_code text, weekly_xp bigint, is_me boolean)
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
         p.id = auth.uid() as is_me
    from members m
    join public.profiles p on p.id = m.id
    left join public.case_plays cp on cp.user_id = p.id and cp.played_on >= (select start from wk)
   group by p.id, p.display_name, p.friend_code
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

-- Giving someone Pro (until payments are wired up), run as admin in the SQL Editor:
--   update public.profiles set plan = 'pro', plan_expires_at = now() + interval '1 year'
--   where id = (select id from auth.users where email = 'someone@example.com');
