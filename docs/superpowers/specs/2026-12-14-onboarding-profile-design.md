# Onboarding profile: "Gogo gets to know you"

Date: 2026-12-14. Status: approved by the user, 2026-12-14 (name made required).

## Why

Planigo wants what Empirio's sign-up flow does well: a newcomer answers a few quick questions, the
mascot reacts, and they come away feeling the product was set up for them. Two outcomes matter
equally:

1. **More people start and finish a first case** (and later sign up), because the start feels personal.
2. **The cases genuinely fit the person.** A Class 12 student, someone preparing for CAT and someone
   with a job should each feel the case speaks to them.

It must **not feel like a copy of Empirio.** Planigo's own centre is real Indian companies, GD-PI and
placement prep, batch leagues and GD cards. The onboarding is built on that, and it adds things Empirio
doesn't have.

## Goals

- About 7 short questions, one per screen, each answered with a single tap (one asks for a name and one
  for a date, and both can be skipped).
- Gogo stays on screen the whole time and reacts to every answer: his mood changes, he does a small
  bounce, and his speech bubble says a line written for that answer.
- The answers change what the person gets:
  - **which case they play first**, and the order of the case picker
  - **a one-line intro written for them** on each case's cover
  - **who asks the GD card's question** ("A panel may ask" / "Your manager may ask" / "An investor may ask")
  - **a countdown plan to their GD/PI or interview date**, shown on the plan screen, the case cover
    and the account panel
- Nothing blocks play. Every screen has "Skip, just play".
- Profiles work for people who never sign up, and they carry over when a guest makes an account.

## Non-goals

- Rewriting case stories, lessons or decisions for each audience. The case body stays the same for everyone.
- Questions about money, savings, income or gender.
- Asking for an email inside the onboarding. Sign-up stays where it is now: after the GD card.
- A choice of language or difficulty levels.

## Anti-goals (failure even if it works)

- **It looks or reads like Empirio.** So there are no separate mascot interlude screens, no fake
  "Building your profile…" progress bar, no grid of famous-leader photos, no 3-part Profile /
  Personality / Personalize progress bar, no "30 days to mastery" chart with made-up projections, and
  no invented user counts or testimonials.
- **A newcomer has to answer questions before they can play.**
- **The extra lines read as generic AI text** ("Great choice!" on every answer). Each reaction says
  something specific about that answer.
- **It breaks the site's design rules.** That means no emoji used as icons, no gradient text and no
  glass blur. Icons come from the existing sprite, and colours go through the theme variables so
  dark and light both work.

## Approaches considered

- **A. Short Gogo-led onboarding; the profile shapes what surrounds the case (chosen).** Tailoring
  happens in case order, the cover line, the GD card's asker and the countdown plan, not in the case
  body. It is real tailoring, and a new case costs only a few extra lines.
- **B. Every case written at two levels.** This is the deepest fit, but it doubles all future case
  writing (30 cases are planned).
- **C. Questions plus Gogo reactions only.** Quick to build, but the tailoring is mostly for show.

The user picked A.

## How it is different from (and better than) Empirio

| Empirio | Planigo |
|---|---|
| About 27 screens | About 7 questions plus one plan screen, about a minute |
| Mascot interlude screens between questions | Gogo is on screen throughout and reacts within the same screen |
| Money-centred questions (savings, $10,000, money feelings) | Questions about stage, exam or interview date, the sectors you care about, and a gut call on a real Indian case |
| Mini-cases from US history (Coke, Blockbuster) | One gut call on the case they'll actually play next; Gogo says "hold that thought" and they find out inside the case |
| Fake "building profile" loader, then an email wall | No loader and no email wall: straight into the first case |
| Generic 30-day plan | A countdown to *your* GD/PI date: how many cases a week reaches it, with real case names |
| Gender question | No gender question |

## The flow

The flow opens full screen with a dark backdrop, the same feel as the full-screen case. On a phone it
fills the screen; on a desktop it is a centred column about 520px wide. Gogo sits at the top. Under him
is his speech bubble, then the question, then the answer options as large tap rows with sprite icons.
A thin progress line (not labelled sections) and "Back" / "Skip, just play" sit along the top edge.

```
 ←  ━━━━━━━━━──────────────   Skip, just play
            (Gogo, mood: think)
      ┌──────────────────────────────┐
      │ CAT next year? Then GD-PI is │
      │ where I can really help.     │
      └──────────────────────────────┘
   What are you doing right now?
   [icon] In school (Class 11–12)
   [icon] In college
   [icon] Preparing for CAT / XAT / MBA entrance   ← picked, amber
   ...
                      [ Next ]
```

Tapping an option selects it and Gogo reacts right away. For single-choice questions, the flow
moves on by itself about 0.9s after the reaction, so the person has time to read it. They can also
press Next. Reduced motion turns off the bounce and the auto-advance.

### Questions

1. **"First, what should I call you?"** A text field (40 characters), **required** (decided by the
   user): Next stays disabled until a name is typed. "Skip, just play" at the top still leaves the
   whole flow. Gogo waves; after they type, his line uses the name.
2. **Age group:** Under 18 · 18–21 · 22–25 · 26–30 · 31+
3. **What are you doing right now?**
   - In school (Class 11–12) → `school`
   - In college → `college`
   - Preparing for CAT / XAT / MBA entrance → `prep`
   - In an MBA / PGDM → `mba`
   - Looking for a job or placement → `jobhunt`
   - Working → `work`
   - Running my own business → `business`
   - Just curious about business → `curious`
4. **What do you want from Planigo?** Pick up to two:
   - Crack a GD or PI
   - Do well in placement interviews
   - Make better calls at work
   - Start something of my own
   - Make sense of business news
5. **"When is your GD, PI or interview?"** This is shown only if answer 4 includes GD/PI or placements,
   or answer 3 is `prep`, `mba` or `jobhunt`. It offers a date picker plus "No date yet". A date in
   the past or more than a year ahead is rejected kindly.
6. **Which industries pull you in?** Pick any:
   Telecom & internet · Food & FMCG · Airlines & travel · Fintech & banking · Retail & e-commerce ·
   Startups & tech · Cars & manufacturing · Media & entertainment. Every case gets a `sector`, and
   these choices rank the cases.
7. **Gut call.** This shows one line from the recommended first case, for example (Jio): "Jio gives 4G
   data away free for months. Gut call?" The answers are "Brilliant" / "Reckless" / "Depends". Gogo
   says something like "Hold that thought. You'll make this exact call in a minute." Each case gets
   a `gut` field: a prompt and three options, each with Gogo's reply. The answer is saved and shown
   again in the case's "what happened" step: "You said *Reckless* before you started."

### Plan screen (the end)

Gogo cheers. A card shows:
- the name plus a one-line summary: "Ananya · preparing for CAT · GD-PI in 41 days"
- **Your first case:** company, year, title, and why it's first ("Telecom is your pick, and it's free")
- **Your pace:** cases per week needed to play all published cases before the date (or "one a day
  keeps the streak" if there's no date), shown as a small row of week dots. These are real cases from
  the library, not invented skills.

One button: **Start my first case.** It opens the full-screen case with that case loaded. A small
link underneath says "Change my answers".

### Gogo reactions

Gogo uses only the moods he already has (`happy`, `cheer`, `cool`, `think`, `oops`, `wave`). A new
pose is just a mood change plus a short CSS bounce. Every option has its own reaction:
`{ mood, line }`. Lines are short (at most about 12 words), specific, and in Planigo's voice. A few
examples to set the tone (the full set goes in the code):

- Age `under18`: think. "Starting early. GD panels love people who already read the news."
- Stage `work`: cool. "Then the GD card turns into what your manager will ask."
- Stage `curious`: happy. "Best reason there is. No exam, just good stories."
- Date in under 14 days: oops. "Tight! Then we go one case a day, no skipping."
- Sector, nothing picked: think. "No favourites? Then I'll start with the one India talks about most."

Each reaction plays one of the existing quiet sounds from `sound.js`, and the mute switch is respected.

## When it shows

- **First visit:** on any "Play today's case" or "Start the case" press, if no profile is saved yet,
  the onboarding opens first. "Skip, just play" goes straight to the case and marks it as skipped, so
  it isn't shown again on that browser.
- **Returning visitors with a profile** go straight to the case, as today.
- **The account panel** gets a "Your profile" section with a one-line summary and "Change my
  answers", which reopens the flow with the answers filled in.
- **People who already have an account with no profile saved** see a small card at the top of
  the account panel: "Tell Gogo about you (1 min)". They are not interrupted.

## How the answers are used

All of this lives in a small `profileFit` helper so `case.js` stays readable.

- **Order:** a case scores points if its sector matches the person's picks, if it's free, and if it
  hasn't been played yet. The case picker is sorted by score. "Today's case" stays as is for people
  without a profile.
- **Cover line:** each case gets `forYou`, an object keyed by group with a fallback:
  `school`, `college` (also used for `mba` and `jobhunt`), `prep`, `work`, `business`, and `any`
  (used for `curious` and anything missing). The cover shows that line above the tagline, and Gogo's
  greeting uses the name ("Ready, Ananya?").
- **GD card asker:** the label changes by group, and the case may give its own question per group:
  `gd.askFor: { work: '…', business: '…' }`, falling back to `gd.ask`.
  - `school`, `college`, `prep`, `mba`, `jobhunt`: "A panel may ask"
  - `work`: "Your manager may ask"
  - `business`: "An investor may ask"
  - `curious`: "A friend may ask"
- **Countdown:** the case cover shows a chip, for example "41 days to your PI". The account panel
  shows days left and cases played versus the plan. The plan is worked out on the fly from the date,
  the number of published cases and the cases played, so it never goes stale.

The three current cases (Jio, Maggi, IndiGo) each get: `sector`, `forYou` (6 lines), `gut` (a
prompt, 3 options and 3 replies), and `gd.askFor` for `work` and `business` (2 lines). That's about
14 short lines per case, written in the same plain voice as the case.

## Data

- **In the browser:** `localStorage['planigo.about']` holds
  `{ v: 1, name, age, stage, goals[], examDate|null, sectors[], gut: { slug, pick }, skipped, at }`.
  This is written on every answer, so the flow works with no Supabase and with guests turned off.
- **In Supabase:** a new column `profiles.about jsonb` and a security-definer RPC
  `save_about(p jsonb)`. The RPC checks every field against the allowed values, then writes it.
  `display_name` is set from `name` only while it is still "Guest" or empty. `me()` returns `about`.
  - Signed-in people and guests are saved when the flow ends.
  - Visitors with no session keep the answers locally. When a guest session starts (on finishing a
    case) or they log in, `auth.js` sends the local profile if the server has none.
  - If both exist, the newer `at` wins.
- The schema change goes in `site/supabase/schema.src.sql` (`add column if not exists`, the
  function, and a grant to `authenticated`). Then `node site/supabase/build-sql.mjs` regenerates
  `schema.sql` and `PLANIGO-SUPABASE-SQL.txt`, and the user pastes that into the SQL editor.
- `privacy.html` gets a short paragraph: what we ask, why, that it's optional, and how to change it.

## Files

- `site/onboard.js` (new): the flow, the reaction table, saving, and `window.PlanigoAbout`
  (`get()`, `open(opts)`, `fit` helpers).
- `site/site.css`: an `.ob` block, mobile first, using theme variables; reduced motion supported.
- `site/index.html`: the onboarding container plus a script tag (before `case.js`).
- `site/case.js`: the gate before playing, the cover line, the countdown chip, the gut-call echo,
  the GD asker, and picker ordering.
- `site/cases.js`: `sector`, `forYou`, `gut`, `gd.askFor` for the three cases.
- `site/auth.js`: sync on login or guest start, and the "Your profile" section in the account panel.
- `site/supabase/schema.src.sql` (then rebuild): the column, `save_about`, and `me()` returning `about`.
- `site/privacy.html`: the paragraph described above.

## Constraints

- Plain JS and CSS like the rest of the site: no framework, no build step, web only.
- It must work fully when Supabase is unreachable (local profile only).
- Mobile first. Tap targets are at least 44px, inputs are 16px or larger (no zoom on iOS), safe-area
  padding is applied, and the native `<input type="date">` is used.
- Accessible: the flow is a modal dialog with focus inside it. Options are radio or checkbox groups,
  and Gogo's line is in a polite live region. Esc acts like "Skip".
- Dark and light themes both work.

## Left to the builder

- The exact wording of every reaction line and `forYou` line, within the voice rules above.
- The sector point weights, which only decide order.
- Animation timing within the site's existing easing.
- Which existing sprite icons go with which options (new symbols may be added to the sprite if
  nothing fits).
