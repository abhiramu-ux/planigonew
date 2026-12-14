# Onboarding Profile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A short, Gogo-led onboarding (name, age, stage, goals, exam date, sectors, gut call) whose answers set the first case, the picker order, a cover line, the GD card's asker and a countdown plan.

**Architecture:** The pure logic and all question and reaction data live in `site/about-fit.js` (a UMD file, tested with `node --test`). `site/onboard.js` draws the full-screen flow and saves the answers to localStorage and Supabase. `case.js` reads `window.PlanigoAbout` to gate play and tailor the case. Supabase gets a `profiles.about` jsonb column and a `save_about` RPC.

**Tech Stack:** plain browser JS (ES5 style like the rest of `site/`), CSS, Supabase (Postgres + supabase-js v2), Node 26 `node:test` for the logic tests.

**Spec:** `docs/superpowers/specs/2026-12-14-onboarding-profile-design.md`

## Global Constraints

- No framework, no build step, web only. Scripts are plain `<script>` tags; match the IIFE / `var` style of `case.js`.
- Works with Supabase unreachable: localStorage `planigo.about` is the source of truth in the browser.
- Name is **required** (Next is disabled until it has non-blank text, at most 40 characters). "Skip, just play" still leaves the whole flow.
- Do not look like Empirio: no interlude screens, no fake loader, no labelled 3-part progress bar, no email step, no gender, money or savings questions.
- Design rules: no emoji as icons (use `<svg class="i"><use href="#i-…"/></svg>` sprite icons), no gradient text, no glass blur; colours come only from theme variables (`--ink`, `--muted`, `--amber`, `--amber-text`, `--amber-soft`, `--surface*`, `--line*`, `rgb(var(--fg-rgb) / x)`), so dark and light both work.
- Gogo uses only the moods `happy | cheer | cool | think | oops | wave` (`window.Gogo.svg(mood)`).
- Sounds come only via `window.PlanigoSound.play(name)` on a tap (it already respects mute).
- Mobile: tap targets ≥ 44px, inputs `font-size` ≥ 16px, `env(safe-area-inset-*)` padding, native `<input type="date">`.
- Accessibility: modal `<dialog>`, radio or checkbox semantics on options, Gogo's line in `aria-live="polite"`, Esc = skip; `prefers-reduced-motion` turns off the bounce and the auto-advance.
- Copy: plain, short, specific; a reaction line has at most 12 words and is never a bare "Great choice!".
- Schema edits go in `site/supabase/schema.src.sql` only, then `node site/supabase/build-sql.mjs`.

## Review Focus

- **A stored profile from an older version, or one edited by hand** (missing keys, unknown stage, bad date): `clean()` must drop unknown values and every consumer must fall back to defaults. The test is in Task 1.
- **The exam date is today, in the past, or more than a year away:** today gives "Today's the day" with no division by zero; a past date or one more than 365 days away is rejected in the flow. The tests are in Task 1 (`pace`) and Task 3 (date validation).
- **A case missing `forYou`, `gut`, `sector` or `gd.askFor`** (any future case): the cover line falls back to `lead`, the gut call is skipped, and the asker falls back to `gd.ask`. The test is in Task 1.
- **Supabase is down, or guests are disabled:** finishing the flow still opens the case, and the answers stay local and sync on the next login. The check is in Task 5 (manual, with config cleared).
- **Very long names, or names with `<`, `&` or quotes:** these are escaped everywhere they are shown (Gogo's line, cover, account panel). The test is in Task 1 (`greet` escapes) and a check in Task 3.

---

### Task 1: Logic and data module `about-fit.js`

**Files:**
- Create: `site/about-fit.js`
- Create: `site/tests/about-fit.test.mjs`

**Interfaces:**
- Produces `window.PlanigoFit` in the browser and `module.exports` under Node (UMD: `(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.PlanigoFit = f(); })(this, function () { … })`):
  - `QUESTIONS: Array<{ id: 'name'|'age'|'stage'|'goals'|'exam'|'sectors'|'gut', kind: 'text'|'one'|'many'|'date'|'gut', ask: string, max?: number, options?: Array<{ v: string, label: string, icon: string, react: { mood: string, line: string } }>, react?: { mood, line } }>`. `react.line` may contain `{name}`.
  - `AGES = ['u18','18-21','22-25','26-30','31+']`, `STAGES = ['school','college','prep','mba','jobhunt','work','business','curious']`, `GOALS = ['gdpi','placement','work','startup','news']`, `SECTORS = ['telecom','fmcg','travel','fintech','retail','tech','auto','media']`. Option labels exactly as in the spec.
  - `clean(raw: any): About|null` builds `{ v:1, name, age, stage, goals[], examDate: 'YYYY-MM-DD'|null, sectors[], gut: {slug, pick}|null, skipped: bool, at: number }`, dropping unknown values. It returns null if `raw` is not an object.
  - `group(stage): 'school'|'college'|'prep'|'work'|'business'|'any'` (`mba` and `jobhunt` → `college`; `curious` and unknown → `any`).
  - `asker(stage): string`: "A panel may ask" / "Your manager may ask" / "An investor may ask" / "A friend may ask".
  - `askFor(caseObj, stage): string` returns `gd.askFor[work|business]` when present, else `gd.ask`.
  - `coverLine(caseObj, about): string|null` returns `forYou[group]`, else `forYou.any`, else null.
  - `rank(cases, about, playedSlugs: string[]): case[]` is a stable sort by score: +3 for a sector match, +2 for free, +1 for not played; no profile returns the same order.
  - `needsDate(about): bool` is true if goals include `gdpi` or `placement`, or stage ∈ {prep, mba, jobhunt}.
  - `pace(examDate, todayISO, total, played): { days, perWeek, label }|null`.
  - `react(qid, value, about): { mood, line }` fills `{name}` with the **escaped** name.
  - `esc(s)`.

- [ ] **Step 1: Write the failing tests** in `site/tests/about-fit.test.mjs` (`import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; const F = createRequire(import.meta.url)('../about-fit.js');`):
  - `clean drops unknown values`: `clean({ name:'  Ana  ', age:'99', stage:'pilot', goals:['gdpi','x'], examDate:'2026-13-40', sectors:['telecom','moon'] })` deep-equals `{ v:1, name:'Ana', age:null, stage:null, goals:['gdpi'], examDate:null, sectors:['telecom'], gut:null, skipped:false, at: <number> }` (check `at` with `typeof`); `clean('x') === null`; a name of 60 characters is cut to 40.
  - `group maps stages`: `mba→college`, `jobhunt→college`, `curious→any`, `nope→any`, `prep→prep`.
  - `asker`: `work→'Your manager may ask'`, `business→'An investor may ask'`, `curious→'A friend may ask'`, `school→'A panel may ask'`.
  - `coverLine fallbacks`: a case with `forYou:{any:'A', prep:'P'}` gives `'P'` for prep and `'A'` for work; a case without `forYou` gives `null`.
  - `askFor fallback`: `{gd:{ask:'Q', askFor:{work:'W'}}}` gives `'W'` for work and `'Q'` for school; with no `askFor`, `'Q'`.
  - `rank`: cases `[a(fmcg,free:false), b(telecom,free:true), c(telecom,free:false)]` with sectors `['telecom']` and played `['b']` → slugs `['b','c','a']`(b: 3+2=5, c: 3+1=4, a: 1); with `about=null` → `['a','b','c']`.
  - `needsDate`: true for `{stage:'prep'}`, true for `{goals:['placement']}`, false for `{stage:'work',goals:['news']}`.
  - `pace`: `pace('2027-01-24','2026-12-14',30,2)` → `{ days:41, perWeek:5, label:'41 days to go' }` (28 cases left over 41/7 weeks, rounded up); `pace('2026-12-14','2026-12-14',30,0).label === "Today's the day"` with `perWeek:0`; `pace(null, …) === null`; `pace('2026-12-01','2026-12-14',30,0) === null`.
  - `react escapes`: `react('name','<b>', {name:'<b>'}).line` contains `&lt;b&gt;` and not `<b>`.
  - `every option has a reaction`: for every question with `options`, every option has `react.mood` in the six moods and a non-empty `react.line` of ≤ 12 words; no `label` or `line` contains an emoji (`/\p{Extended_Pictographic}/u`).

- [ ] **Step 2: Run them and confirm they fail.** Run: `node --test site/tests/` Expected: FAIL, `Cannot find module '../about-fit.js'`.

- [ ] **Step 3: Implement `site/about-fit.js`** with the interface above. Write all option reaction lines here (stage, age, goals, sectors and date buckets: `<14 days` → oops "Tight! Then one case a day, no skipping.", `14–60` → cool, `>60` and "No date yet" → happy). The `gut` question's text comes from the case (Task 2), so its reactions live on the case. Use sprite icon ids from Task 3's list.

- [ ] **Step 4: Run the tests and confirm they pass.** Run: `node --test site/tests/` Expected: all pass.

- [ ] **Step 5: Commit**
```bash
git add site/about-fit.js site/tests/about-fit.test.mjs
git commit -m "Add onboarding questions, Gogo reactions and profile-fit logic"
```

### Task 2: Case content: sector, cover lines, gut call, GD askers

**Files:**
- Modify: `site/cases.js` (the three cases `jio-2016`, Maggi, IndiGo)
- Create: `site/tests/cases-fit.test.mjs`

**Interfaces:**
- Produces per case: `sector: one of SECTORS` (Jio `telecom`, Maggi `fmcg`, IndiGo `travel`); `forYou: { school, college, prep, work, business, any }` (each one sentence, ≤ 20 words); `gut: { ask: string, options: [{ v, label, mood, line }] ×3 }` (`line` ≤ 12 words and ends by pointing at the case, for example "Hold that thought. You'll make this exact call in a minute."); `gd.askFor: { work, business }`.
- Consumes: `PlanigoFit.SECTORS` and `QUESTIONS` moods (Task 1).

- [ ] **Step 1: Write the failing test** `site/tests/cases-fit.test.mjs`. Load `cases.js` the way `build-sql.mjs` does (`new Function('window', src)(win)`). For every case, assert:
  - `SECTORS.includes(c.sector)`
  - all six `forYou` keys are non-empty strings
  - `gut.options.length === 3`, each with a mood in the six moods and a line of ≤ 12 words
  - `gd.askFor.work` and `gd.askFor.business` are non-empty
  - no emoji in any new string

- [ ] **Step 2: Run it and confirm it fails.** Run: `node --test site/tests/` Expected: `cases-fit` fails on `sector`.

- [ ] **Step 3: Write the content into `site/cases.js`.** Use the voice of each case (the facts already in its `context`/`outcome`, nothing new invented). Jio's gut call: "Jio gives 4G data away free for months. Gut call?" with options Brilliant / Reckless / Depends.

- [ ] **Step 4: Run the tests and the SQL build.** Run: `node --test site/tests/ && node site/supabase/build-sql.mjs` Expected: all pass; the build writes `schema.sql` with no error.

- [ ] **Step 5: Commit** `site/cases.js`, `site/tests/cases-fit.test.mjs`, `site/supabase/schema.sql`, `PLANIGO-SUPABASE-SQL.txt`: "Add sector, cover lines, gut calls and GD askers to the cases".

### Task 3: The onboarding flow UI (`onboard.js`, CSS, markup, icons)

**Files:**
- Create: `site/onboard.js`
- Modify: `site/index.html`: add `<dialog class="ob" id="ob" aria-labelledby="ob-q"><div class="ob__in" id="ob-body"></div></dialog>` next to `#acct`; add sprite symbols `i-school i-college i-target i-cap i-search i-briefcase i-store i-spark i-calendar i-chat i-news i-rocket` (simple 24px stroke icons, the same stroke style as the existing ones); add `<script src="about-fit.js"></script><script src="onboard.js"></script>` after `sound.js` and before `cases.js`.
- Modify: `site/site.css`: a new `/* onboarding (onboard.js) */` block.

**Interfaces:**
- Consumes: `PlanigoFit` (Task 1), `PLANIGO_CASES` with `gut` (Task 2), `Gogo.svg`, `PlanigoSound.play`, `PlanigoAccount` (optional, may be absent).
- Produces `window.PlanigoAbout`:
  - `get(): About|null`: `clean(JSON.parse(localStorage['planigo.about']))`
  - `set(about): void`: writes localStorage, and calls `PlanigoAccount.saveAbout(about)` if it exists (Task 5)
  - `seen(): bool`: a profile exists, or `skipped` is true
  - `open({ onDone(slug: string|null), edit?: bool }): void`. `onDone` is called with the first case's slug after "Start my first case", or with `null` on skip.

- [ ] **Step 1: Build the flow in `onboard.js`.** Screens follow `QUESTIONS` in order. `exam` is skipped unless `needsDate(answers)`. `gut` uses `rank(PLANIGO_CASES, answers, [])[0].gut` and is skipped if that case has no `gut`. The last screen is the plan.
  - **Layout:** a top bar (Back, a thin progress line, "Skip, just play"), then Gogo (`.ob__gogo`), Gogo's bubble (`.ob__say`, `aria-live="polite"`), the question `h2#ob-q`, options, and a Next button.
  - **Tapping an option:** select it, swap Gogo's SVG to `react().mood`, add the `.is-bounce` class for 400ms, set the bubble line, and call `PlanigoSound.play('tick')`. For `one` questions, auto-advance after 900ms unless reduced motion is on. `many` allows up to `max`.
  - **Name:** Next is disabled while `name.trim()` is empty.
  - **Date:** `min` is today, `max` is today + 365; anything outside shows the line "Pick a date in the next year." and blocks Next. A "No date yet" button sets null.
  - **Plan screen:** Gogo `cheer`; a card with the name and summary, the first case (company, year, title, and the reason: its sector is one of their picks, or it's free); `pace()` as week dots (at most 12 dots); a "Start my first case" button; a "Change my answers" link that returns to step 1.
  - **Saving:** answers save on every step via `set()` with `at: Date.now()`. Skip saves `{ skipped: true }`, keeping any answers already given.
  - **Edit mode:** prefills from `get()`.

- [ ] **Step 2: Style `.ob`** like `.acct` (the same dialog reset as the mobile fix: `max-width:100%`). Full screen on ≤ 640px, a centred 520px column above that. Options are 52px rows with an icon, the picked one uses `--amber-soft` plus an inset amber line. The bounce is a `@keyframes ob-bounce` translateY(-6px), with `prefers-reduced-motion` turning it off. Week dots are small circles, filled up to "this week".

- [ ] **Step 3: Browser check.** Run `node site/serve.mjs 4321` (ask the user to start it if the sandbox blocks it), open `http://localhost:4321/` at 390×844 and at 1280×800, and run `localStorage.removeItem('planigo.about'); PlanigoAbout.open({onDone: s => console.log('done', s)})`. Confirm:
  - every screen renders with no horizontal scroll
  - Gogo changes mood and the bubble line on each tap
  - Next is disabled on an empty name; a name of `<b>x</b>` shows literally
  - an exam date 2 days ago is rejected; "No date yet" works
  - the plan screen shows the right first case for sectors `['fmcg']` (Maggi)
  - Skip logs `done null`
  - the light theme looks right

- [ ] **Step 4: Commit** `site/onboard.js site/index.html site/site.css`: "Add the Gogo onboarding flow".

### Task 4: Tailor the case player

**Files:**
- Modify: `site/case.js`
- Modify: `site/site.css` (the `.cp__for` line and the countdown chip only)

**Interfaces:**
- Consumes: `PlanigoAbout.get/seen/open` (Task 3), `PlanigoFit.rank/coverLine/asker/askFor/pace` (Task 1).
- Produces `window.PlanigoCase = { pick: pick, open: openCase }` (used by Task 5's account panel).

- [ ] **Step 1: Gate.** In `openCase(fromHistory)`: if `!fromHistory && window.PlanigoAbout && !PlanigoAbout.seen()`, call `PlanigoAbout.open({ onDone: function (slug) { if (slug) pick(slug); openCase(); } })` and return. `seen()` is true after the first run, so this cannot loop. Shared `#case/…` links (`fromHistory`) are never gated.

- [ ] **Step 2: Picker order and first case.** `drawPicker()` iterates `PlanigoFit.rank(CASES, about, played)`. `played` is `[]` for now; with no stored about the order is unchanged. When there's no hash and no remembered slug, and a profile exists, `CASE` starts as the first of the ranked list.

- [ ] **Step 3: Cover.**
  - If `coverLine()` returns text, show it as `<p class="cp__for">` above the tagline.
  - Gogo's greeting becomes "Hi {name}, I'm Gogo…" with the name escaped.
  - If `pace()` isn't null, add a chip `cp__chip--amber` with `pace.label`.

- [ ] **Step 4: Gut echo.** In `S.outcome`, if `about.gut && about.gut.slug === CASE.slug`, add a line before the timeline: "Before you started, you said: <b>{label}</b>." The label comes from `CASE.gut.options`.

- [ ] **Step 5: GD asker.** In `S.gd`, replace `'Panel may ask: '` + `g.ask` with `asker(stage) + ': '` + `askFor(CASE, stage)`. With no profile, keep "A panel may ask" and `gd.ask`.

- [ ] **Step 6: Browser check.**
  - With no profile: press "Play today's case", the onboarding opens; finish it with stage `work` and sectors `['travel']`.
  - IndiGo opens, its cover shows the `work` line, the GD card says "Your manager may ask:" with `gd.askFor.work`, and the picker lists IndiGo first.
  - Reload and press Play: no onboarding.
  - Open `/#case/jio-2016` with storage cleared: no onboarding.
  - Run `node --test site/tests/`, which still passes.

- [ ] **Step 7: Commit** `site/case.js site/site.css`: "Tailor cases to the onboarding profile".

### Task 5: Supabase sync, account panel and privacy

**Files:**
- Modify: `site/supabase/schema.src.sql`, then rebuild `schema.sql` and `PLANIGO-SUPABASE-SQL.txt`
- Modify: `site/auth.js`
- Modify: `site/privacy.html`

**Interfaces:**
- Consumes: `PlanigoAbout.get/set/open` (Task 3), `PlanigoCase.pick/open` (Task 4), `PlanigoFit.clean/pace` (Task 1).
- Produces `PlanigoAccount.saveAbout(about): Promise<void>` (a no-op when there's no session), and `me.about` from `me()`.

- [ ] **Step 1: SQL.** Make these changes in `schema.src.sql`:
  - `alter table public.profiles add column if not exists about jsonb;`
  - Add `create or replace function public.save_about(p jsonb) returns void language plpgsql security definer set search_path = ''`. It:
    - requires `auth.uid()`
    - rebuilds a clean object, keeping only `name` (trimmed, ≤ 40), `age` ∈ AGES, `stage` ∈ STAGES, `goals` ⊆ GOALS (≤ 2), `examDate` matching `^\d{4}-\d{2}-\d{2}$`, `sectors` ⊆ SECTORS, `gut` `{slug: text ≤ 40, pick: text ≤ 20}`, `skipped` boolean, `at` number
    - sets `about = that`
    - sets `display_name = name` only when `display_name` is `''` or `'Guest'`
  - Add `'about', p.about` to `me()`.
  - Add `grant execute on function public.save_about(jsonb) to authenticated;`.
  - Run `node site/supabase/build-sql.mjs` and confirm `grep -c save_about site/supabase/schema.sql` is ≥ 2.

- [ ] **Step 2: Sync in `auth.js`.**
  - `saveAbout(a)` calls `sb.rpc('save_about', { p: a })` when there's a session.
  - In `loadMe()`, after `me` arrives:
    - If there's a local `PlanigoAbout.get()` and either `!me.about` or `local.at > me.about.at`, call `saveAbout(local)`.
    - If `me.about` is newer, write it to localStorage via `localStorage.setItem('planigo.about', JSON.stringify(me.about))` (not `set()`, to avoid a loop).

- [ ] **Step 3: Account panel.** Add a "Your profile" `acct__sec` showing:
  - name · stage label · `pace().label` when there is a date
  - a "Change my answers" `acct__swap` button that closes the dialog and calls `PlanigoAbout.open({ edit: true, onDone: s => { if (s) { PlanigoCase.pick(s); } } })`
  - if there's no profile, an `acct__guest` card: "Tell Gogo about you (1 min)", with the same button

- [ ] **Step 4: Privacy.** Add a paragraph to `privacy.html` under the data section: what the onboarding asks (name, age group, what you do, goals, exam date, industries, one gut call), why (to pick and frame cases), that only the name is required to finish it and the whole thing can be skipped, that it's stored in this browser and in your Planigo account, and how to change it (Account → Your profile).

- [ ] **Step 5: Check.**
  - Run `node --test site/tests/`, which passes.
  - In the browser with Supabase config present, the account panel shows "Your profile".
  - With `window.PLANIGO_SUPABASE` removed (edit `config.js` locally, then revert), finishing the onboarding still opens the case and nothing throws in the console.

- [ ] **Step 6: Commit** `site/supabase/schema.src.sql site/supabase/schema.sql PLANIGO-SUPABASE-SQL.txt site/auth.js site/privacy.html`: "Save the onboarding profile to Supabase and show it in the account panel". Tell the user to paste `PLANIGO-SUPABASE-SQL.txt` into the Supabase SQL editor.
