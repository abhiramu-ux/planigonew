// Builds the SQL to run in Supabase: schema.src.sql with every case from site/cases.js
// filled in. Run: node site/supabase/build-sql.mjs
// Writes site/supabase/schema.sql and PLANIGO-SUPABASE-SQL.txt (the copy-paste file).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const window = {};
new Function('window', readFileSync(here('../cases.js'), 'utf8'))(window);
const cases = window.PLANIGO_CASES;
if (!Array.isArray(cases) || !cases.length) throw new Error('cases.js has no cases');

const lit = (v) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const rows = cases.map((c, i) => {
  const json = JSON.stringify(c);
  if (json.includes('$case$')) throw new Error(`${c.slug}: content contains the SQL quote marker $case$`);
  const first = c.lessons[0];
  const media = first.media || `lessons/${first.file}`;
  return `(${lit(c.slug)}, ${lit(c.company)}, ${Number(c.year)}, ${lit(c.title)}, ${c.decisions.length}, ${c.free ? 'true' : 'false'}, ${i + 1},
        ${lit(media + '.mp4')}, ${lit(media + '.jpg')},
        $case$${json}$case$::jsonb)`;
});
const insert = `insert into public.cases (slug, company, year, title, decisions, is_free, sort_order, lesson_video, lesson_poster, content)
values ${rows.join(',\n       ')}
on conflict (slug) do update
  set company = excluded.company, year = excluded.year, title = excluded.title,
      decisions = excluded.decisions, is_free = excluded.is_free, sort_order = excluded.sort_order,
      lesson_video = excluded.lesson_video, lesson_poster = excluded.lesson_poster, content = excluded.content;`;

const sql = readFileSync(here('schema.src.sql'), 'utf8').replace('@@CASES_SQL@@', () => insert);
if (sql.includes('@@')) throw new Error('a placeholder was left unfilled');
writeFileSync(here('schema.sql'), sql);
writeFileSync(here('../../PLANIGO-SUPABASE-SQL.txt'), sql);
console.log(`wrote schema.sql and PLANIGO-SUPABASE-SQL.txt: ${cases.length} cases (${sql.length} characters)`);
