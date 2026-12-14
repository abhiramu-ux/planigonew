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
insert into public.cases (slug, company, year, title, decisions, is_free, sort_order, lesson_video, lesson_poster, content)
values ('jio-2016', 'Reliance Jio', 2016, 'Price a network nobody uses yet', 4, true, 1,
        'lessons/penetration-pricing.mp4', 'lessons/penetration-pricing.jpg',
        $case${"slug":"jio-2016","company":"Reliance Jio","short":"Jio","logo":{"letter":"J","color":"#1f4fa8"},"year":"2016","title":"Price a network nobody uses yet","tagline":"Price a 4G network nobody uses yet.","lead":"You run strategy at Jio: a ₹1.5 lakh crore 4G network, three big rivals and no customers.","role":"Head of Strategy","minutes":12,"free":true,"sector":"telecom","forYou":{"school":"Your phone data is cheap because of this launch. Find out how it happened.","college":"The price war every GD on telecom comes back to. Make the calls yourself.","prep":"Pricing, market share and regulators in one case: a GD-PI favourite.","work":"How do you win customers who are happy where they are? Jio found out.","business":"You built something huge and nobody uses it yet. Sound familiar?","any":"The launch that made mobile data cheap for all of India."},"gut":{"ask":"Jio gives 4G data away free for months. Gut call?","options":[{"v":"brilliant","label":"Brilliant","mood":"cheer","line":"Bold! Hold that thought. You'll make this call soon."},{"v":"reckless","label":"Reckless","mood":"oops","line":"Careful type. Let's see if the numbers back you."},{"v":"depends","label":"Depends","mood":"think","line":"On what, exactly? The case will push you to say."}]},"context":[{"k":"September 2016","h":"You run strategy at Reliance Jio.","p":"Reliance has spent about <b>₹1.5 lakh crore</b> building a 4G-only network that reaches most of India. Launch is days away.","mood":"wave"},{"k":"The market","h":"Three big rivals already own the customer.","p":"<b>Airtel, Vodafone and Idea</b> hold most of India's mobile users. Data is expensive, so most people use very little of it and stick to voice calls.","mood":"think"},{"k":"The catch","h":"A great network with zero users.","p":"Most Indians already have a SIM they trust, and many phones still run on 2G. Your job: <b>get India onto Jio</b> and, in time, get it to pay.","mood":"happy"}],"lessons":[{"concept":"Penetration pricing","file":"penetration-pricing-v2","media":"lessons/penetration-pricing","line":"Price very low, even free, to win users fast. Raise prices once they have made you a habit.","works":"It works when serving one more user costs almost nothing and users are hard to win back once they settle in.","risks":"Risks: burning cash for years, and regulators calling it predatory pricing."},{"concept":"Habit before revenue","file":"habit-before-revenue","line":"Charge only once the product has become the habit. Charge too early and people go back to what they used before.","works":"It works when leaving is easy today but gets harder the longer people use you, like a second SIM that slowly becomes the main one.","risks":"Risks: every free month costs money, and some users only ever came for free."},{"concept":"Commitment and price anchoring","file":"price-anchoring","line":"A small first payment turns users into members, and a price looks cheap when it sits next to a bigger one.","works":"It works when the comparison is easy to see: ₹303 a month next to rivals charging more for less data.","risks":"Risks: rivals can move the anchor by cutting their own prices."},{"concept":"Removing the access barrier","file":"access-barrier","line":"If people can't use your product, find the one thing stopping them and take it away.","works":"It works when the barrier is a single cost, like a phone, that you can turn into a deposit, a subsidy or a loan.","risks":"Risks: you pay for the hardware, and the new users often spend the least."}],"data":{"title":"How fast did Jio grow?","unit":"M users","tick":"M","max":400,"ticks":[0,100,200,300,400],"start":2,"aria":"Jio users in millions, rising from 16 million in October 2016 to about 370 million in December 2019","series":[{"t":"Oct 2016","v":16,"note":"About 16 million users in the first month."},{"t":"Dec 2016","v":72,"note":"About 72 million by the end of the free Welcome Offer."},{"t":"Feb 2017","v":100,"note":"100 million users in 170 days."},{"t":"Dec 2017","v":160,"note":"About 160 million, a year after charging began."},{"t":"Dec 2018","v":280,"note":"About 280 million users."},{"t":"Dec 2019","v":370,"note":"About 370 million: India's largest operator by users."}],"price":[{"y":"2014","v":"₹269","s":"per GB of mobile data"},{"y":"2018","v":"₹12","s":"per GB of mobile data"}],"src":"Company announcements and TRAI data, rounded. You will see the later numbers again at the end."},"reasonHint":"e.g. The network is idle anyway, so…","decisions":[{"title":"Launch pricing","when":"Sep 2016","q":"How should Jio price its launch?","context":"The network has spare capacity and almost no cost for each extra user. Rivals will cut prices the moment you launch.","options":[{"t":"Match Airtel's prices and win on network quality","dims":{"risk":25,"horizon":40,"money":30,"reach":40}},{"t":"Give data and calls free for the first months","dims":{"risk":95,"horizon":85,"money":95,"reach":90}},{"t":"Price 20% under rivals from day one","dims":{"risk":55,"horizon":55,"money":55,"reach":60}}],"real":1,"what":"Jio launched on 5 September 2016 with data and calls free under a Welcome Offer, and voice calls free for life.","why":"With no users, the network sat idle anyway. Free removed every reason not to try Jio, and made millions of people use mobile data for the first time.","concept":"Penetration pricing","factors":[{"k":["cost","spare","capacity","marginal","idle","empty","unused"],"label":"the near-zero cost of each extra user"},{"k":["habit","try","trial","adopt","first","switch","users","acquire","scale","grow"],"label":"getting people to try Jio and mobile data"},{"k":["rival","airtel","vodafone","idea","compet","incumbent"],"label":"how the rivals would react"}]},{"title":"When the free period ends","when":"Dec 2016","q":"The Welcome Offer ends on 31 December. What now?","context":"Jio has about 72 million users, but has earned ₹0 from them. Many keep their old SIM as the main one and use Jio only for data.","options":[{"t":"Start charging full price from 1 January","dims":{"risk":30,"horizon":20,"money":10,"reach":40}},{"t":"Extend free service for three more months, with a daily data limit","dims":{"risk":80,"horizon":90,"money":85,"reach":80}},{"t":"Charge only the heaviest data users","dims":{"risk":50,"horizon":55,"money":50,"reach":60}}],"real":1,"what":"Jio extended free service to 31 March 2017 as the Happy New Year Offer, with a fair-use limit of 1 GB a day.","why":"Charging early would have pushed users back to their old SIM before the habit set in. The daily limit kept network costs under control.","concept":"Habit before revenue","factors":[{"k":["habit","sticky","switch","sim","dual","loyal","leave","churn","back"],"label":"the risk of users going back to their old SIM"},{"k":["cost","limit","cap","fair","usage","congest","load"],"label":"the cost of unlimited free usage"},{"k":["revenue","money","cash","pay","profit","earn","investor"],"label":"pressure to start earning"}]},{"title":"Turning users into payers","when":"Feb 2017","q":"How do you get 100 million free users to pay?","context":"Jio passed 100 million users in 170 days. Rivals are now cutting their own prices to stop the bleeding.","options":[{"t":"Raise prices to match the market","dims":{"risk":30,"horizon":25,"money":15,"reach":30}},{"t":"Keep a free tier paid for by advertising","dims":{"risk":85,"horizon":70,"money":90,"reach":85}},{"t":"A ₹99 membership, then ₹303 a month","dims":{"risk":60,"horizon":75,"money":60,"reach":75}}],"real":2,"what":"Jio launched Jio Prime: ₹99 to join, then ₹303 a month for roughly the benefits users had been getting free. About 72 million signed up by the deadline.","why":"A small one-time fee filtered serious users and made them feel they had joined something. ₹303 was still well under what rivals charged for similar data.","concept":"Commitment and price anchoring","factors":[{"k":["member","fee","commit","join","club","small","one-time","filter","serious"],"label":"a small commitment that filters serious users"},{"k":["cheap","lower","under","less","rival","compar","anchor","value"],"label":"staying cheaper than rivals"},{"k":["loyal","keep","retain","churn","stay"],"label":"keeping users from leaving"}]},{"title":"The phones that can't run Jio","when":"Jul 2017","q":"Hundreds of millions still use 2G feature phones. How do you reach them?","context":"Jio is 4G only. A large share of India, especially outside big cities, cannot afford a smartphone and so cannot use Jio at all.","options":[{"t":"Subsidise ₹2,000 smartphones with handset makers","dims":{"risk":60,"horizon":60,"money":50,"reach":70}},{"t":"A 4G feature phone for a ₹1,500 refundable deposit","dims":{"risk":85,"horizon":90,"money":80,"reach":95}},{"t":"Focus on smartphone users and wait for 2G to fade","dims":{"risk":15,"horizon":30,"money":30,"reach":15}}],"real":1,"what":"At its July 2017 AGM, Reliance announced the JioPhone: a 4G feature phone at an effective price of ₹0, with a ₹1,500 deposit refundable after three years.","why":"Feature-phone users wanted voice and a few apps, not a smartphone. A deposit, not a price, removed the cost barrier and pulled them straight onto Jio's 4G network.","concept":"Removing the access barrier","factors":[{"k":["2g","feature","rural","village","bharat","poor","income","small town"],"label":"the users still on 2G phones"},{"k":["afford","cost","price","cheap","subsid","deposit","free","barrier"],"label":"the cost of the device itself"},{"k":["network","data","4g","ecosystem","apps","lock"],"label":"getting them onto Jio's 4G network"}]}],"outcomeTitle":"Free broke the market open.","outcome":[{"t":"Sep 2016","p":"Jio launches free. It becomes one of the fastest product launches India has seen."},{"t":"Feb 2017","p":"<b>100 million users in 170 days.</b>"},{"t":"Apr 2017","p":"Jio Prime begins. About 72 million users had paid ₹99 to join."},{"t":"2017 to 2018","p":"Rivals cut prices hard. <b>Vodafone and Idea merge</b>; several smaller operators shut down or sell."},{"t":"2018","p":"Mobile data in India falls to about <b>₹12 per GB</b>, from about ₹269 in 2014."},{"t":"2019","p":"Jio becomes <b>India's largest operator</b> by users."},{"t":"2020","p":"Facebook and Google invest over <b>₹77,000 crore</b> together in Jio Platforms."}],"takeaway":{"concept":"Penetration pricing","principle":"When each extra user costs almost nothing and users stay once they settle in, win the habit first and charge later.","reflection":"Would this work for a company without Reliance's balance sheet? Where would you have drawn the line?"},"dims":[{"id":"risk","name":"Risk appetite","lo":"Careful","hi":"Bold"},{"id":"horizon","name":"Time horizon","lo":"This quarter","hi":"Next decade"},{"id":"money","name":"Monetisation","lo":"Cash first","hi":"Habit first"},{"id":"reach","name":"Market reach","lo":"Premium","hi":"Mass market"}],"gd":{"pro":["100 million users in 170 days","Made cheap mobile data normal across India","Brought feature-phone users onto 4G"],"con":["Rivals called it predatory pricing","The market shrank to three private players"],"ask":"Is giving a product away free a fair way to compete?","askFor":{"work":"Would you give your product away free to win customers?","business":"How long can you afford to give it away free?"}},"sources":"Reliance Industries announcements and AGMs (2016 to 2017), TRAI subscriber data, news reports."}$case$::jsonb),
       ('maggi-2015', 'Nestlé India', 2015, 'Save India''s favourite noodles', 4, true, 2,
        'lessons/crisis-management.mp4', 'lessons/crisis-management.jpg',
        $case${"slug":"maggi-2015","company":"Nestlé India","short":"Nestlé","logo":{"letter":"M","color":"#c8281e"},"year":"2015","title":"Save India's favourite noodles","tagline":"Save a brand the whole country grew up on.","lead":"You run Maggi at Nestlé India: nearly 80% of the instant-noodle market, and a lab report that says your noodles have too much lead.","role":"Head of the Maggi business","minutes":11,"free":true,"sector":"fmcg","forYou":{"school":"The noodles you grew up on vanished from shops. Here is why.","college":"A brand crisis case every marketing GD loves to bring up.","prep":"Crisis, trust and regulators: a GD-PI topic panels keep asking about.","work":"What do you say when a report says your product is unsafe?","business":"One lab report can sink a brand. How would you save yours?","any":"The ban that pulled India's favourite noodles off every shelf."},"gut":{"ask":"A lab says your noodles have too much lead. You believe they're safe. Recall them?","options":[{"v":"recall","label":"Recall everything","mood":"cool","line":"Expensive but clean. Hold that thought for the case."},{"v":"fight","label":"Fight the report","mood":"oops","line":"Brave. Let's see how the public takes it."},{"v":"depends","label":"Depends","mood":"think","line":"On what? The case makes you choose fast."}]},"context":[{"k":"May 2015","h":"You run Maggi at Nestlé India.","p":"Maggi is India's instant noodle, with <b>nearly 80% of the market</b>. For many families it is the two-minute meal they grew up on.","mood":"wave"},{"k":"The report","h":"A state lab says Maggi is unsafe.","p":"Food inspectors in Uttar Pradesh report <b>lead above the legal limit</b>, and question the \"No added MSG\" line on the pack. TV channels run the story all day.","mood":"think"},{"k":"The catch","h":"Your own tests say it is safe.","p":"Nestlé's labs find lead within limits. But states are starting their own tests and bans, and every day of headlines costs trust. Your job: <b>protect the brand</b>, then bring it back.","mood":"oops"}],"lessons":[{"concept":"Crisis management","file":"crisis-management","line":"In a safety scare, act on trust first and argue about the facts second. People forgive a fast recall; they don't forgive a fight.","works":"It works when you move faster than the news, say one clear thing, and come back once the facts are settled.","risks":"Risks: a recall costs crores and can look like an admission, even when you believe the product is safe."}],"data":{"title":"What happened to Maggi's market share?","unit":"% share","tick":"%","max":100,"ticks":[0,25,50,75,100],"start":0,"aria":"Maggi's share of instant noodles in India: about 80% before June 2015, zero during the ban, back to about 60% by 2017","series":[{"t":"Apr 2015","v":80,"note":"Nearly 80% of instant noodles sold in India were Maggi."},{"t":"Jul 2015","v":0,"note":"Off the shelves everywhere: zero."},{"t":"Jun 2016","v":57,"note":"About 57%, seven months after the relaunch."},{"t":"Dec 2017","v":60,"note":"About 60%, still India's biggest noodle brand."}],"price":[{"y":"Jun 2015","v":"₹320 cr","s":"of Maggi withdrawn and destroyed"},{"y":"Nov 2015","v":"60,000","s":"welcome kits sold in 5 minutes online"}],"src":"Nestlé India statements and market reports, rounded."},"reasonHint":"e.g. Every day of headlines costs trust, so…","decisions":[{"title":"The lab report","when":"Jun 2015","q":"States are testing and banning Maggi one by one. What do you do?","context":"Your tests say Maggi is safe. Kerala, Delhi and others are announcing bans or tests. Shops are already pulling packs on their own.","options":[{"t":"Keep selling where allowed and fight each state's test","dims":{"risk":80,"horizon":20,"money":20,"reach":20}},{"t":"Pull every pack from every shop in India, now","dims":{"risk":60,"horizon":90,"money":90,"reach":80}},{"t":"Withdraw only from the states that ban it","dims":{"risk":40,"horizon":45,"money":40,"reach":40}}],"real":1,"what":"On 5 June 2015 Nestlé India withdrew Maggi from shelves across the country, while saying the noodles were safe. The same day the national food regulator, FSSAI, banned nine Maggi variants.","why":"A state-by-state fight would have kept Maggi in the headlines for months. Pulling everything showed that safety came before sales, and stopped the confusion in shops.","concept":"Crisis management","factors":[{"k":["trust","parent","famil","safe","child","kid","consumer","reput","brand","image"],"label":"parents' trust in the brand"},{"k":["news","media","headline","tv","story","confus","fast","quick","speed"],"label":"ending the daily headlines and confusion"},{"k":["cost","money","sales","loss","crore","revenue"],"label":"the cost of a nationwide recall"}]},{"title":"The recalled stock","when":"Jun 2015","q":"You have about ₹320 crore of Maggi sitting in warehouses. What happens to it?","context":"The ban says these noodles cannot be sold in India. Courts may clear them later, but that could take months, and noodles don't keep forever.","options":[{"t":"Store it until the courts clear Maggi","dims":{"risk":50,"horizon":30,"money":20,"reach":30}},{"t":"Destroy it all, in public view","dims":{"risk":50,"horizon":85,"money":85,"reach":80}},{"t":"Sell it abroad, where it is allowed","dims":{"risk":70,"horizon":30,"money":15,"reach":20}}],"real":1,"what":"Nestlé India destroyed the withdrawn stock, about ₹320 crore of noodles, by burning it in cement kilns. The company reported its first quarterly loss in about 30 years.","why":"Old stock would have expired anyway, and keeping it raised the question of whether it would come back. Destroying it drew a line: the Maggi that came back would be new, freshly tested noodles.","concept":"Crisis management","factors":[{"k":["trust","line","clean","fresh","new","doubt","suspic","public","show"],"label":"drawing a clear line for customers"},{"k":["expir","old","shelf","stale","date","keep"],"label":"the stock expiring while the case went on"},{"k":["cost","loss","crore","money","waste","write"],"label":"the size of the loss"}]},{"title":"The ban","when":"Jun 2015","q":"FSSAI's ban stands. How do you get Maggi back?","context":"You believe the tests were flawed: different labs, different methods. But a public fight with the food regulator could look arrogant.","options":[{"t":"Accept the ban, change the recipe quietly and wait","dims":{"risk":20,"horizon":40,"money":40,"reach":30}},{"t":"Challenge the ban in court and ask for fresh, independent tests","dims":{"risk":70,"horizon":80,"money":60,"reach":70}},{"t":"Launch the same noodles under a new brand name","dims":{"risk":85,"horizon":30,"money":30,"reach":40}}],"real":1,"what":"Nestlé took FSSAI's order to the Bombay High Court. On 13 August 2015 the court set the ban aside and ordered fresh tests at three accredited labs. Every sample passed.","why":"A court-ordered test by independent labs was the only result parents and shops would believe. It let Nestlé say \"safe\" with someone else's proof, not its own.","concept":"Proof from outside","factors":[{"k":["independ","test","lab","proof","evidence","third","neutral","science"],"label":"proof that does not come from Nestlé itself"},{"k":["court","legal","law","regulat","fssai","order"],"label":"the legal route to lifting the ban"},{"k":["brand","name","maggi","trust","love","loyal"],"label":"how much the Maggi name was worth"}]},{"title":"The comeback","when":"Nov 2015","q":"Maggi is cleared. How do you bring it back?","context":"Rivals like Yippee! and Top Ramen grew while Maggi was gone. Shops are cautious and some parents still have doubts.","options":[{"t":"Back on shelves quietly, and let people find it","dims":{"risk":20,"horizon":40,"money":30,"reach":30}},{"t":"A loud return: \"We miss you too\" ads and an online flash sale","dims":{"risk":70,"horizon":75,"money":75,"reach":90}},{"t":"Return with heavy discounts to win share back fast","dims":{"risk":50,"horizon":30,"money":20,"reach":70}}],"real":1,"what":"Maggi returned on 9 November 2015, first through a flash sale on Snapdeal: 60,000 welcome kits sold in about five minutes. The \"We miss you too\" campaign played on years of memories.","why":"Maggi's strength was love, not price. A loud, warm return turned the comeback into news, and the sell-out showed shops that people still wanted it.","concept":"Brand equity","factors":[{"k":["nostalg","memor","emotion","love","miss","childhood","feel","warm"],"label":"the feelings people had for Maggi"},{"k":["shop","retail","store","dealer","kirana","demand","sell"],"label":"showing shops that demand was back"},{"k":["rival","yippee","top ramen","compet","share","discount"],"label":"rivals that grew during the ban"}]}],"outcomeTitle":"Maggi came back, smaller but still first.","outcome":[{"t":"May 2015","p":"A UP lab reports too much lead in Maggi. States start their own tests."},{"t":"5 Jun 2015","p":"Nestlé India <b>pulls Maggi from every shop</b>. FSSAI bans it the same day."},{"t":"Jul 2015","p":"About <b>₹320 crore</b> of noodles destroyed. Nestlé India posts its first quarterly loss in about 30 years."},{"t":"13 Aug 2015","p":"The Bombay High Court sets the ban aside and orders new tests. <b>All samples pass.</b>"},{"t":"9 Nov 2015","p":"Maggi returns. 60,000 welcome kits sell out online in about five minutes."},{"t":"2016 to 2017","p":"Market share climbs back to <b>about 60%</b>. Maggi stays India's top noodle brand."}],"takeaway":{"concept":"Crisis management","principle":"In a safety scare, protect trust before sales: act fast, let independent proof speak for you, and come back loud.","reflection":"Nestlé said Maggi was safe all along. Should it still have pulled every pack? What would you have said to parents on day one?"},"dims":[{"id":"risk","name":"Risk appetite","lo":"Careful","hi":"Bold"},{"id":"horizon","name":"Time horizon","lo":"This quarter","hi":"Next decade"},{"id":"money","name":"Cost of action","lo":"Save cash","hi":"Spend to protect"},{"id":"reach","name":"Visibility","lo":"Keep it quiet","hi":"Out loud"}],"gd":{"pro":["A nationwide recall within days","Independent tests cleared the noodles","Won back about 60% of the market"],"con":["Early messages were seen as defensive","About ₹320 crore lost and a first quarterly loss in 30 years"],"ask":"Should a company recall a product it believes is safe?","askFor":{"work":"How would you handle a safety scare about our product?","business":"Would you recall stock you believe is safe?"}},"sources":"Nestlé India statements and annual report (2015), FSSAI order of 5 June 2015, Bombay High Court order of 13 August 2015, news reports."}$case$::jsonb),
       ('indigo-2005', 'IndiGo', 2005, 'Start an airline in a crowded sky', 4, true, 3,
        'lessons/cost-leadership.mp4', 'lessons/cost-leadership.jpg',
        $case${"slug":"indigo-2005","company":"IndiGo","short":"IndiGo","logo":{"letter":"I","color":"#1b2a8a"},"year":"2005","title":"Start an airline in a crowded sky","tagline":"Start an airline when everyone else is losing money.","lead":"You are planning IndiGo: no planes yet, rivals with free meals and lounges, and an industry that rarely makes a profit.","role":"Co-founder","minutes":11,"free":true,"sector":"travel","forYou":{"school":"Ever flown IndiGo? It started with zero planes and a huge order.","college":"How a late, no-frills airline became India's biggest. A great GD example.","prep":"Low-cost strategy and market power: a GD-PI topic with real numbers.","work":"Doing one thing very well beat doing everything. See how.","business":"Entering a market where everyone loses money. Would you dare?","any":"How the airline with no free meals ended up flying most of India."},"gut":{"ask":"No planes yet, and you order 100 at once. Gut call?","options":[{"v":"genius","label":"Genius","mood":"cheer","line":"Big bet! Hold that thought. It's your first decision."},{"v":"crazy","label":"Crazy","mood":"oops","line":"Fair worry. The case shows how they paid for it."},{"v":"depends","label":"Depends","mood":"think","line":"On the price per plane, maybe? You'll see."}]},"context":[{"k":"2005","h":"You are starting a new Indian airline.","p":"InterGlobe, a travel company, wants its own airline. Indians are flying more every year, and <b>low fares</b> are bringing in people who used to take the train.","mood":"wave"},{"k":"The market","h":"The sky is getting crowded.","p":"<b>Jet Airways and Indian Airlines</b> lead. Kingfisher sells luxury; Air Deccan and SpiceJet sell cheap tickets. Most of them lose money.","mood":"think"},{"k":"The catch","h":"Cheap fares, thin margins.","p":"Fuel, planes and airport fees cost everyone about the same. To sell cheap seats and still profit, you have to <b>cost less to run</b> than anyone else.","mood":"happy"}],"lessons":[{"concept":"Cost leadership","file":"cost-leadership","line":"Be the cheapest to run, not just the cheapest to buy. Then you can sell low and still make money.","works":"It works when every choice, from the planes to the turnaround time, cuts cost a little, and you stay strict about it for years.","risks":"Risks: rivals copy the fares, and customers may mistake no frills for poor service."}],"data":{"title":"How much of India's domestic flying is IndiGo?","unit":"% share","tick":"%","max":100,"ticks":[0,25,50,75,100],"start":2,"aria":"IndiGo's share of Indian domestic passengers, rising from about 17% in 2010 to about 60% in 2023","series":[{"t":"2010","v":17,"note":"About 17% of domestic passengers, four years after the first flight."},{"t":"2012","v":27,"note":"About 27%: India's largest domestic airline."},{"t":"2015","v":37,"note":"About 37%, the year of its stock market listing."},{"t":"2018","v":42,"note":"About 42%."},{"t":"2023","v":60,"note":"About 60%: six of every ten domestic flyers."}],"price":[{"y":"2005","v":"100","s":"Airbus A320s ordered before the first flight"},{"y":"2023","v":"500","s":"A320-family jets ordered in one deal"}],"src":"DGCA domestic traffic data and company announcements, rounded."},"reasonHint":"e.g. A bigger order gets a bigger discount, so…","decisions":[{"title":"The first order","when":"Jun 2005","q":"You have not flown a single flight. How many planes do you order?","context":"Airbus wants a big launch order at the Paris Air Show. Big orders get big discounts, but you have no customers yet.","options":[{"t":"Lease 10 second-hand planes and grow slowly","dims":{"risk":20,"horizon":30,"money":40,"reach":30}},{"t":"Order 100 new Airbus A320s in one go","dims":{"risk":95,"horizon":95,"money":85,"reach":90}},{"t":"Order 20 new planes and add more if it works","dims":{"risk":55,"horizon":55,"money":55,"reach":50}}],"real":1,"what":"At the Paris Air Show in June 2005, IndiGo ordered 100 Airbus A320s, more than a year before its first flight in August 2006.","why":"A huge order bought a deep discount and a steady stream of new, fuel-saving planes for years. New planes also break down less, which keeps flights on time.","concept":"Economies of scale","factors":[{"k":["discount","bulk","scale","cheap","price","negotiat","deal"],"label":"the discount on a bulk order"},{"k":["new","fuel","young","efficien","reliab","maint"],"label":"new planes that burn less fuel and break less"},{"k":["grow","demand","market","future","traffic","slot","expand"],"label":"how fast Indian flying was growing"}]},{"title":"The fleet","when":"2006","q":"Which planes should IndiGo fly?","context":"Small towns want flights, and some routes are too thin for a 180-seat jet. Gulf routes would need longer-range planes.","options":[{"t":"Only the A320, nothing else","dims":{"risk":60,"horizon":80,"money":70,"reach":60}},{"t":"A320s plus small turboprops for small towns","dims":{"risk":50,"horizon":50,"money":40,"reach":80}},{"t":"A320s plus a few wide-bodies for foreign routes","dims":{"risk":80,"horizon":50,"money":30,"reach":40}}],"real":0,"what":"For its first decade IndiGo flew only the A320 family. It ordered ATR turboprops for small towns only in 2017, once it was by far India's biggest airline.","why":"One plane type means one kind of pilot training, one set of spare parts and one kind of mechanic. Any crew can fly any plane, so a breakdown rarely cancels a flight.","concept":"Cost leadership","factors":[{"k":["single","one type","same","simple","common","standard"],"label":"the savings of a single plane type"},{"k":["pilot","crew","train","spare","part","mechanic","maint"],"label":"pilots, spares and maintenance"},{"k":["small","town","route","reach","regional","foreign","gulf"],"label":"the routes you give up"}]},{"title":"The promise","when":"2006","q":"What do you promise passengers?","context":"Jet and Kingfisher serve free meals and run lounges. Air Deccan sells the cheapest seats, but its flights are often late.","options":[{"t":"Full service at a lower price than Jet","dims":{"risk":70,"horizon":40,"money":20,"reach":50}},{"t":"The lowest fare in the market, whatever it takes","dims":{"risk":80,"horizon":30,"money":50,"reach":90}},{"t":"Low fares, no frills, and flights that leave on time","dims":{"risk":50,"horizon":85,"money":70,"reach":75}}],"real":2,"what":"IndiGo sold low fares with no free meals and no business class, and made punctuality its promise: \"on time, every time\". Quick turnarounds kept each plane flying more hours a day.","why":"Being on time costs nothing extra; it comes from discipline. It gave a cheap airline a reason to be chosen that was not only price, and busy travellers paid for it.","concept":"Positioning","factors":[{"k":["time","punctual","late","delay","reliab","schedul"],"label":"punctuality as the promise"},{"k":["frill","meal","lounge","business","cost","cheap","fare"],"label":"cutting the extras to keep fares low"},{"k":["turnaround","hours","utiliz","use","fly more"],"label":"flying each plane more hours a day"}]},{"title":"Paying for 100 planes","when":"2006","q":"Each A320 costs tens of millions of dollars. How do you pay for them?","context":"Banks see airlines as risky. Leasing companies around the world are keen to own new A320s and rent them out.","options":[{"t":"Borrow from banks and own every plane","dims":{"risk":70,"horizon":60,"money":30,"reach":40}},{"t":"Buy at the bulk discount, sell to leasing firms and lease them back","dims":{"risk":60,"horizon":75,"money":85,"reach":70}},{"t":"Raise money from investors before buying","dims":{"risk":30,"horizon":50,"money":40,"reach":40}}],"real":1,"what":"IndiGo used sale-and-leaseback: it bought planes at its big discount, sold them to leasing companies at closer to market price, and rented them back, often for about six years.","why":"It kept debt low, brought cash in from each sale, and returned planes before they got old and costly to fix. The fleet stayed among the youngest in the world.","concept":"Sale and leaseback","factors":[{"k":["lease","rent","sell","sale","back"],"label":"selling the planes and renting them back"},{"k":["debt","loan","borrow","cash","capital","money","bank"],"label":"keeping debt low and cash coming in"},{"k":["young","new","old","replace","fleet","maint"],"label":"keeping the fleet young"}]}],"outcomeTitle":"The cheapest airline to run became the biggest.","outcome":[{"t":"Aug 2006","p":"IndiGo's first flight, from Delhi to Imphal via Guwahati."},{"t":"2011","p":"Orders <b>180 more A320s</b>, one of the biggest orders Airbus had ever had."},{"t":"2012","p":"Kingfisher stops flying. IndiGo becomes <b>India's largest domestic airline</b>."},{"t":"2015","p":"Lists on the stock market."},{"t":"2019","p":"Jet Airways stops flying. IndiGo carries close to half of India's domestic flyers."},{"t":"2023","p":"Orders <b>500 A320-family jets</b> in one deal, the largest order in aviation history. Its share passes 60%."}],"takeaway":{"concept":"Cost leadership","principle":"Low prices last only if your costs are lower than everyone else's. Make every choice, from planes to turnaround times, cut cost, and keep at it for years.","reflection":"IndiGo now carries about six of every ten domestic flyers. Is that good for Indian passengers? What would you watch out for?"},"dims":[{"id":"risk","name":"Risk appetite","lo":"Careful","hi":"Bold"},{"id":"horizon","name":"Time horizon","lo":"This quarter","hi":"Next decade"},{"id":"money","name":"Cost discipline","lo":"Spend to please","hi":"Cost first"},{"id":"reach","name":"Market reach","lo":"Niche","hi":"Mass market"}],"gd":{"pro":["India's largest airline within six years of its first flight","Made punctuality its brand","Kept costs low with one plane type and a young fleet"],"con":["Sale-and-leaseback gains flattered early profits","Its size leaves Indian flyers with fewer choices"],"ask":"Is it good for passengers when one airline carries most of a country's flyers?","askFor":{"work":"What should we stop doing so we do one thing well?","business":"Would you order big before you have a single customer?"}},"sources":"IndiGo (InterGlobe Aviation) prospectus (2015) and announcements, Airbus press releases (2005, 2011, 2023), DGCA traffic data, news reports."}$case$::jsonb)
on conflict (slug) do update
  set company = excluded.company, year = excluded.year, title = excluded.title,
      decisions = excluded.decisions, is_free = excluded.is_free, sort_order = excluded.sort_order,
      lesson_video = excluded.lesson_video, lesson_poster = excluded.lesson_poster, content = excluded.content;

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
