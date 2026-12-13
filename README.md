# Planigo

Business cases you play, from real Indian companies. Plain HTML, CSS and JavaScript, with Supabase for accounts, guests, progress, case content and video storage.

## Folders

- `site/`: the website Vercel serves (`vercel.json` points at it). `index.html`, `case.js` (the case player), `auth.js` (log in, sign up, guests, account panel). `config.js` holds the Supabase URL and public anon key; on deploy `scripts/build-config.mjs` rewrites it from the `SUPABASE_URL` and `SUPABASE_ANON_KEY` environment variables (Vercel env, or `.env` locally; see `.env.example`).
- `site/supabase/`: the database. Edit `schema.src.sql`, then run `node site/supabase/build-sql.mjs` to build `schema.sql` and `PLANIGO-SUPABASE-SQL.txt` (the file to paste into Supabase → SQL Editor).
- `video/penetration-pricing/`: the 1-minute lesson video, made with explainroo (`script.md` is the narration, `scenes.js` the pictures).

## Run it locally

```
node scripts/build-config.mjs
node site/serve.mjs
```

Then open http://localhost:4321.

## Supabase setup

1. SQL Editor → paste `PLANIGO-SUPABASE-SQL.txt` → Run.
2. Authentication → Sign In / Providers → allow anonymous sign-ins (guest mode).
3. Storage → `media` → folder `lessons` → upload `site/assets/video/penetration-pricing-v2.mp4` and `.jpg`, renamed to `penetration-pricing.mp4` / `.jpg`.
4. Authentication → URL Configuration → Site URL and Redirect URLs: your Vercel address (and `http://localhost:4321/` for local work).

Only the public anon key belongs in the site. Never commit the service_role key.

## Link preview (WhatsApp, LinkedIn, Instagram, X)

`site/og.jpg` (1200×630) is the card shown when someone shares a link. Change the design in
`scripts/build-og.mjs`, then run `node scripts/build-og.mjs` (needs Chrome and ffmpeg; set
`CHROME` / `FFMPEG` if they are not found). On deploy, `build-config.mjs` turns the preview
tags into full addresses using Vercel's production domain, or `SITE_URL` if you set it
(do that for a custom domain, e.g. `https://planigo.in`).
