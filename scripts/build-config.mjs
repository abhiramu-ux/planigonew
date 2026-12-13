// Writes site/config.js from environment variables, when they are set.
// Vercel runs this on every deploy (see vercel.json). Locally: put the values in .env, then
// run "node scripts/build-config.mjs".
//   SUPABASE_URL       https://<project-ref>.supabase.co
//   SUPABASE_ANON_KEY  the public "anon" key (Supabase → Project Settings → API)
// Never use the service_role key here: config.js is sent to every visitor's browser.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const envFile = root + '.env';
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
const fail = (msg) => { console.error('build-config: ' + msg); process.exit(1); };
if (!url || !key) {
  // No variables set: keep the committed site/config.js, so a deploy never breaks.
  if (existsSync(root + 'site/config.js')) { console.log('build-config: SUPABASE_URL / SUPABASE_ANON_KEY not set, keeping site/config.js'); process.exit(0); }
  fail('set SUPABASE_URL and SUPABASE_ANON_KEY (Vercel → Settings → Environment Variables, or .env locally).');
}
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) fail('SUPABASE_URL should look like https://<project-ref>.supabase.co');
try {
  const role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role;
  if (role === 'service_role') fail('that is the service_role key. Use the public anon key; the service_role key must never reach the browser.');
} catch { /* newer publishable keys are not JWTs */ }

writeFileSync(root + 'site/config.js',
  '// Written by scripts/build-config.mjs from environment variables. Do not edit or commit.\n' +
  'window.PLANIGO_SUPABASE = ' + JSON.stringify({ url: url.replace(/\/$/, ''), anonKey: key }, null, 2) + ';\n');
console.log('build-config: wrote site/config.js for ' + url);
