// Tests for site/about-fit.js. Run: node --test site/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const F = createRequire(import.meta.url)('../about-fit.js');
const MOODS = ['happy', 'cheer', 'cool', 'think', 'oops', 'wave'];
const EMOJI = /\p{Extended_Pictographic}/u;
const words = (s) => s.trim().split(/\s+/).length;

test('clean drops unknown values', () => {
  const a = F.clean({ name: '  Ana  ', age: '99', stage: 'pilot', goals: ['gdpi', 'x'], examDate: '2026-13-40', sectors: ['telecom', 'moon'] });
  assert.equal(typeof a.at, 'number');
  delete a.at;
  assert.deepEqual(a, { v: 1, name: 'Ana', age: null, stage: null, goals: ['gdpi'], examDate: null, sectors: ['telecom'], gut: null, skipped: false });
  assert.equal(F.clean('x'), null);
  assert.equal(F.clean(null), null);
  assert.equal(F.clean({ name: 'a'.repeat(60) }).name.length, 40);
});

test('clean keeps valid values and caps goals at two', () => {
  const a = F.clean({ name: 'Ravi', age: '18-21', stage: 'prep', goals: ['gdpi', 'news', 'work'], examDate: '2027-01-24', sectors: ['fmcg'], gut: { slug: 'jio-2016', pick: 'b' }, skipped: true, at: 5 });
  assert.deepEqual(a, { v: 1, name: 'Ravi', age: '18-21', stage: 'prep', goals: ['gdpi', 'news'], examDate: '2027-01-24', sectors: ['fmcg'], gut: { slug: 'jio-2016', pick: 'b' }, skipped: true, at: 5 });
});

test('group maps stages', () => {
  assert.equal(F.group('mba'), 'college');
  assert.equal(F.group('jobhunt'), 'college');
  assert.equal(F.group('curious'), 'any');
  assert.equal(F.group('nope'), 'any');
  assert.equal(F.group('prep'), 'prep');
});

test('asker', () => {
  assert.equal(F.asker('work'), 'Your manager may ask');
  assert.equal(F.asker('business'), 'An investor may ask');
  assert.equal(F.asker('curious'), 'A friend may ask');
  assert.equal(F.asker('school'), 'A panel may ask');
  assert.equal(F.asker(undefined), 'A panel may ask');
});

test('coverLine fallbacks', () => {
  const c = { forYou: { any: 'A', prep: 'P' } };
  assert.equal(F.coverLine(c, { stage: 'prep' }), 'P');
  assert.equal(F.coverLine(c, { stage: 'work' }), 'A');
  assert.equal(F.coverLine({}, { stage: 'work' }), null);
  assert.equal(F.coverLine(c, null), null);
});

test('askFor fallback', () => {
  const c = { gd: { ask: 'Q', askFor: { work: 'W' } } };
  assert.equal(F.askFor(c, 'work'), 'W');
  assert.equal(F.askFor(c, 'school'), 'Q');
  assert.equal(F.askFor({ gd: { ask: 'Q' } }, 'work'), 'Q');
});

test('rank', () => {
  const cs = [{ slug: 'a', sector: 'fmcg', free: false }, { slug: 'b', sector: 'telecom', free: true }, { slug: 'c', sector: 'telecom', free: false }];
  assert.deepEqual(F.rank(cs, { sectors: ['telecom'] }, ['b']).map((c) => c.slug), ['b', 'c', 'a']);
  assert.deepEqual(F.rank(cs, null, []).map((c) => c.slug), ['a', 'b', 'c']);
  assert.deepEqual(cs.map((c) => c.slug), ['a', 'b', 'c'], 'does not reorder the input');
});

test('needsDate', () => {
  assert.equal(F.needsDate({ stage: 'prep' }), true);
  assert.equal(F.needsDate({ goals: ['placement'] }), true);
  assert.equal(F.needsDate({ stage: 'work', goals: ['news'] }), false);
  assert.equal(F.needsDate(null), false);
});

test('pace', () => {
  assert.deepEqual(F.pace('2027-01-24', '2026-12-14', 30, 2), { days: 41, perWeek: 5, label: '41 days to go' });
  const today = F.pace('2026-12-14', '2026-12-14', 30, 0);
  assert.equal(today.label, "Today's the day");
  assert.equal(today.perWeek, 0);
  assert.equal(F.pace('2026-12-15', '2026-12-14', 30, 0).label, '1 day to go');
  assert.equal(F.pace(null, '2026-12-14', 30, 0), null);
  assert.equal(F.pace('2026-12-01', '2026-12-14', 30, 0), null);
  assert.equal(F.pace('2027-01-24', '2026-12-14', 3, 3).perWeek, 0, 'nothing left to play');
});

test('react escapes the name', () => {
  const r = F.react('name', '<b>', { name: '<b>' });
  assert.ok(r.line.includes('&lt;b&gt;'));
  assert.ok(!r.line.includes('<b>'));
  assert.ok(MOODS.includes(r.mood));
});

test('react for options and dates', () => {
  assert.equal(F.react('stage', 'work', {}).mood, F.QUESTIONS.find((q) => q.id === 'stage').options.find((o) => o.v === 'work').react.mood);
  assert.equal(F.react('exam', '2026-12-20', {}, '2026-12-14').mood, 'oops');
  assert.equal(F.react('exam', null, {}, '2026-12-14').mood, 'happy');
  assert.ok(MOODS.includes(F.react('sectors', [], {}).mood));
});

test('every option has a reaction', () => {
  for (const q of F.QUESTIONS) {
    assert.ok(q.ask && !EMOJI.test(q.ask), q.id + ' ask');
    for (const o of q.options || []) {
      assert.ok(MOODS.includes(o.react.mood), q.id + '/' + o.v + ' mood');
      assert.ok(o.react.line && words(o.react.line) <= 12, q.id + '/' + o.v + ' line: ' + o.react.line);
      assert.ok(!EMOJI.test(o.label) && !EMOJI.test(o.react.line), q.id + '/' + o.v + ' emoji');
      assert.ok(o.icon, q.id + '/' + o.v + ' icon');
    }
  }
  assert.deepEqual(F.QUESTIONS.map((q) => q.id), ['name', 'age', 'stage', 'goals', 'exam', 'sectors', 'gut']);
  assert.deepEqual(F.QUESTIONS.find((q) => q.id === 'age').options.map((o) => o.v), F.AGES);
  assert.deepEqual(F.QUESTIONS.find((q) => q.id === 'stage').options.map((o) => o.v), F.STAGES);
});

test('esc', () => {
  assert.equal(F.esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
});

test('stageShort', () => {
  assert.equal(F.stageShort('prep'), 'Preparing for an MBA entrance');
  assert.equal(F.stageShort('work'), 'Working');
  assert.equal(F.stageShort(null), 'Here to learn');
});

// Fixes from the final review
test('clean gives a missing timestamp 0, so it never counts as newest', () => {
  assert.equal(F.clean({ name: 'A' }).at, 0);
});

test('syncWay: newest wins, but an empty or skipped profile never beats real answers', () => {
  const real = { name: 'Ana', stage: 'prep', at: 100 };
  const skipped = { name: '', stage: null, skipped: true, at: 500 };
  assert.equal(F.syncWay(skipped, real), 'pull', 'a skipped phone must not wipe the account');
  assert.equal(F.syncWay(real, skipped), 'push');
  assert.equal(F.syncWay({ ...real, at: 200 }, real), 'push');
  assert.equal(F.syncWay(real, { ...real, at: 200 }), 'pull');
  assert.equal(F.syncWay(real, null), 'push');
  assert.equal(F.syncWay(null, real), 'pull');
  assert.equal(F.syncWay(null, null), null);
  assert.equal(F.syncWay(real, { ...real }), null, 'same age: nothing to do');
});

test('react keeps $ patterns in names literal', () => {
  assert.equal(F.react('name', '$&', { name: '$&' }).line, 'Nice to meet you, $&amp;.');
});

test('firstName trims and falls back', () => {
  assert.equal(F.firstName('  Ravi Kumar '), 'Ravi');
  assert.equal(F.firstName('   '), '');
  assert.equal(F.firstName(null), '');
});

// The themed calendar on the exam-date question (onboard.js)
test('month lays out a month from Sunday', () => {
  const m = F.month(2027, 0); // January 2027 starts on a Friday
  assert.equal(m.label, 'January 2027');
  assert.equal(m.lead, 5);
  assert.equal(m.days.length, 31);
  assert.equal(m.days[0], '2027-01-01');
  assert.equal(m.days[30], '2027-01-31');
  assert.equal(F.month(2028, 1).days.length, 29, 'leap February');
});

test('shiftMonth wraps across years', () => {
  assert.deepEqual(F.shiftMonth(2026, 11, 1), [2027, 0]);
  assert.deepEqual(F.shiftMonth(2027, 0, -1), [2026, 11]);
});

test('niceDate', () => {
  assert.equal(F.niceDate('2027-01-24'), 'Sunday, 24 January 2027');
  assert.equal(F.niceDate('bad'), '');
});
