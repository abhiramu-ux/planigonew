// Every case carries what the onboarding needs. Run: node --test site/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const F = createRequire(import.meta.url)('../about-fit.js');
const win = {};
new Function('window', readFileSync(new URL('../cases.js', import.meta.url), 'utf8'))(win);
const MOODS = ['happy', 'cheer', 'cool', 'think', 'oops', 'wave'];
const EMOJI = /\p{Extended_Pictographic}/u;
const words = (s) => s.trim().split(/\s+/).length;

for (const c of win.PLANIGO_CASES) {
  test(c.slug + ' has onboarding fields', () => {
    assert.ok(F.SECTORS.includes(c.sector), 'sector');
    for (const k of ['school', 'college', 'prep', 'work', 'business', 'any']) {
      assert.ok(typeof c.forYou?.[k] === 'string' && c.forYou[k].length, 'forYou.' + k);
      assert.ok(words(c.forYou[k]) <= 20 && !EMOJI.test(c.forYou[k]), 'forYou.' + k + ' length/emoji');
    }
    assert.ok(c.gut?.ask && !EMOJI.test(c.gut.ask), 'gut.ask');
    assert.equal(c.gut.options.length, 3);
    for (const o of c.gut.options) {
      assert.ok(o.v && o.label && !EMOJI.test(o.label), 'gut option');
      assert.ok(MOODS.includes(o.mood), 'gut mood');
      assert.ok(o.line && words(o.line) <= 12 && !EMOJI.test(o.line), 'gut line: ' + o.line);
    }
    assert.ok(c.gd.askFor?.work && c.gd.askFor?.business, 'gd.askFor');
  });
}
