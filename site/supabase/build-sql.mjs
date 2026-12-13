// Builds the SQL to run in Supabase: schema.src.sql with each case's content
// filled in from site/case.js. Run: node site/supabase/build-sql.mjs
// Writes site/supabase/schema.sql and PLANIGO-SUPABASE-SQL.txt (the copy-paste file).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const src = readFileSync(here('../case.js'), 'utf8');
const start = src.indexOf('var CASE = {') + 'var CASE = '.length;
let i = start, depth = 0;
for (; i < src.length; i++) {
  if (src[i] === '{') depth++;
  else if (src[i] === '}' && --depth === 0) break;
}
const jio = JSON.stringify(new Function('return ' + src.slice(start, i + 1))());
if (jio.includes('$case$')) throw new Error('case content contains the SQL quote marker $case$');

const sql = readFileSync(here('schema.src.sql'), 'utf8').replace('@@JIO_JSON@@', jio);
if (sql.includes('@@')) throw new Error('a placeholder was left unfilled');
writeFileSync(here('schema.sql'), sql);
writeFileSync(here('../../PLANIGO-SUPABASE-SQL.txt'), sql);
console.log(`wrote schema.sql and PLANIGO-SUPABASE-SQL.txt (${sql.length} characters)`);
