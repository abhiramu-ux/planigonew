// Planigo onboarding: the questions, Gogo's reaction to every answer, and the rules that fit cases
// to a person's answers. Pure logic and data only: onboard.js draws it and case.js uses it.
// Runs in the browser (window.PlanigoFit) and in Node for the tests (site/tests/).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlanigoFit = factory();
})(this, function () {
  var AGES = ['u18', '18-21', '22-25', '26-30', '31+'];
  var STAGES = ['school', 'college', 'prep', 'mba', 'jobhunt', 'work', 'business', 'curious'];
  var GOALS = ['gdpi', 'placement', 'work', 'startup', 'news'];
  var SECTORS = ['telecom', 'fmcg', 'travel', 'fintech', 'retail', 'tech', 'auto', 'media'];

  function o(v, label, icon, mood, line) { return { v: v, label: label, icon: icon, react: { mood: mood, line: line } }; }

  var QUESTIONS = [
    { id: 'name', kind: 'text', ask: 'First, what should I call you?', max: 40,
      intro: { mood: 'wave', line: 'Hi, I\'m Gogo. A minute of questions, then your first case.' },
      react: { mood: 'happy', line: 'Nice to meet you, {name}.' } },
    { id: 'age', kind: 'one', ask: 'How old are you?', options: [
      o('u18', 'Under 18', 'sprout', 'cheer', 'Starting early. Panels love people who read the news.'),
      o('18-21', '18 to 21', 'cap', 'happy', 'Perfect age to build a habit that sticks.'),
      o('22-25', '22 to 25', 'target', 'cool', 'Placements, CAT, first jobs. Big decade for decisions.'),
      o('26-30', '26 to 30', 'briefcase', 'cool', 'Real calls at work start now. Let\'s sharpen them.'),
      o('31+', '31 or older', 'star', 'happy', 'Experience plus cases. You\'ll spot things others miss.')
    ] },
    { id: 'stage', kind: 'one', ask: 'What are you doing right now?', options: [
      o('school', 'In school (Class 11 or 12)', 'school', 'cheer', 'Ahead of your batch already. I like it.'),
      o('college', 'In college', 'college', 'happy', 'College is where GD skills quietly get built.'),
      o('prep', 'Preparing for CAT, XAT or another MBA entrance', 'pencil', 'think', 'Then GD-PI is where I can really help.'),
      o('mba', 'In an MBA or PGDM', 'cap', 'cool', 'Case method, but ten minutes and Indian companies.'),
      o('jobhunt', 'Looking for a job or placement', 'search', 'think', 'Interviewers love a real example. You\'ll have plenty.'),
      o('work', 'Working', 'briefcase', 'cool', 'Then the GD card becomes what your manager asks.'),
      o('business', 'Running my own business', 'store', 'cheer', 'A founder! These calls will feel very familiar.'),
      o('curious', 'Just curious about business', 'spark', 'happy', 'Best reason there is. No exam, just good stories.')
    ] },
    { id: 'goals', kind: 'many', max: 2, ask: 'What do you want from Planigo?', hint: 'Pick up to two', options: [
      o('gdpi', 'Crack a GD or PI', 'chat', 'cool', 'Every case ends with points a panel wants to hear.'),
      o('placement', 'Do well in placement interviews', 'handshake', 'think', '"Tell me about a tough call" gets easy now.'),
      o('work', 'Make better calls at work', 'briefcase', 'cool', 'Real trade-offs, no jargon. Straight to your next meeting.'),
      o('startup', 'Start something of my own', 'rocket', 'cheer', 'Founders before you made these calls. Steal their thinking.'),
      o('news', 'Make sense of business news', 'news', 'happy', 'Soon the business pages will read like stories.')
    ] },
    { id: 'exam', kind: 'date', ask: 'When is your GD, PI or interview?' },
    { id: 'sectors', kind: 'many', ask: 'Which industries pull you in?', hint: 'Pick any', options: [
      o('telecom', 'Telecom and internet', 'signal', 'cool', 'Jio\'s price war is waiting for you.'),
      o('fmcg', 'Food and FMCG', 'cart', 'happy', 'Maggi\'s comeback is one of my favourites.'),
      o('travel', 'Airlines and travel', 'plane', 'cheer', 'IndiGo it is. Cheap seats, serious strategy.'),
      o('fintech', 'Fintech and banking', 'wallet', 'think', 'Money moves fast there. Cases on the way.'),
      o('retail', 'Retail and e-commerce', 'bag', 'happy', 'Shops, apps and price fights. Good pick.'),
      o('tech', 'Startups and tech', 'code', 'cool', 'Blitz-scaling, burn rates, pivots. Fun ones.'),
      o('auto', 'Cars and manufacturing', 'car', 'think', 'Factories make some of the hardest calls.'),
      o('media', 'Media and entertainment', 'film', 'cheer', 'Streaming wars and box office bets. Nice.')
    ] },
    { id: 'gut', kind: 'gut', ask: 'Gut call' } // the prompt and options come from the first case's `gut`
  ];

  var NO_SECTOR = { mood: 'think', line: 'No favourites? Then I\'ll start with India\'s big one.' };
  var NO_DATE = { mood: 'happy', line: 'No rush then. One case a day keeps it sharp.' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function q(id) { for (var i = 0; i < QUESTIONS.length; i++) if (QUESTIONS[i].id === id) return QUESTIONS[i]; return null; }
  function only(list, allowed, max) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (v) { if (allowed.indexOf(v) >= 0 && out.indexOf(v) < 0) out.push(v); });
    return max ? out.slice(0, max) : out;
  }
  function isoOk(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var d = new Date(s + 'T00:00:00Z');
    return !isNaN(d) && d.toISOString().slice(0, 10) === s;
  }
  function dayNum(s) { return Math.round(Date.parse(s + 'T00:00:00Z') / 864e5); }
  function todayISO() {
    var d = new Date(Date.now() + 5.5 * 36e5); // the site counts days in India time, like the streak
    return d.toISOString().slice(0, 10);
  }

  // A stored profile may be old, partial or edited by hand: keep only what is valid.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var name = typeof raw.name === 'string' ? raw.name.trim().replace(/\s+/g, ' ').slice(0, 40) : '';
    var gut = raw.gut && typeof raw.gut === 'object' && typeof raw.gut.slug === 'string' && typeof raw.gut.pick === 'string'
      ? { slug: raw.gut.slug.slice(0, 40), pick: raw.gut.pick.slice(0, 20) } : null;
    return {
      v: 1,
      name: name,
      age: AGES.indexOf(raw.age) >= 0 ? raw.age : null,
      stage: STAGES.indexOf(raw.stage) >= 0 ? raw.stage : null,
      goals: only(raw.goals, GOALS, 2),
      examDate: isoOk(raw.examDate) ? raw.examDate : null,
      sectors: only(raw.sectors, SECTORS),
      gut: gut,
      skipped: raw.skipped === true,
      at: typeof raw.at === 'number' && isFinite(raw.at) ? raw.at : 0 // no timestamp: never counts as newest
    };
  }

  function group(stage) {
    if (stage === 'mba' || stage === 'jobhunt' || stage === 'college') return 'college';
    if (stage === 'school' || stage === 'prep' || stage === 'work' || stage === 'business') return stage;
    return 'any';
  }
  function asker(stage) {
    if (stage === 'work') return 'Your manager may ask';
    if (stage === 'business') return 'An investor may ask';
    if (stage === 'curious') return 'A friend may ask';
    return 'A panel may ask';
  }
  function askFor(c, stage) {
    var g = (c && c.gd) || {};
    return (g.askFor && (stage === 'work' || stage === 'business') && g.askFor[stage]) || g.ask || '';
  }
  function coverLine(c, about) {
    if (!about || !c || !c.forYou) return null;
    return c.forYou[group(about.stage)] || c.forYou.any || null;
  }

  // Order cases for this person: their industries first, then free ones, then ones not yet played.
  function rank(cases, about, played) {
    var list = cases.slice();
    if (!about) return list;
    played = played || [];
    var sectors = about.sectors || [];
    function score(c) { return (sectors.indexOf(c.sector) >= 0 ? 3 : 0) + (c.free ? 2 : 0) + (played.indexOf(c.slug) < 0 ? 1 : 0); }
    return list.map(function (c, i) { return { c: c, i: i, s: score(c) }; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
      .map(function (x) { return x.c; });
  }

  var SHORT = { school: 'In school', college: 'In college', prep: 'Preparing for an MBA entrance', mba: 'Doing an MBA', jobhunt: 'Looking for a job', work: 'Working', business: 'Running a business', curious: 'Curious about business' };
  function stageShort(stage) { return SHORT[stage] || 'Here to learn'; }

  // The calendar on the exam-date question: one month at a time, weeks starting on Sunday.
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function month(y, m) {
    var count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), days = [];
    for (var d = 1; d <= count; d++) days.push(y + '-' + pad(m + 1) + '-' + pad(d));
    return { label: MONTHS[m] + ' ' + y, lead: new Date(Date.UTC(y, m, 1)).getUTCDay(), days: days };
  }
  function shiftMonth(y, m, by) { var t = y * 12 + m + by; return [Math.floor(t / 12), ((t % 12) + 12) % 12]; }
  function niceDate(iso) {
    if (!isoOk(iso)) return '';
    var d = new Date(iso + 'T00:00:00Z');
    return DAYS[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }

  function firstName(name) { return String(name || '').trim().split(/\s+/)[0] || ''; }

  // Which way to copy when this browser and the account disagree: 'push' (browser → account),
  // 'pull' (account → browser) or null. The newer copy wins, except that a profile with no
  // answers (say, "Skip" on a new phone) never replaces one that has them.
  function syncWay(local, remote) {
    function real(a) { return !!(a && a.stage); }
    if (!local && !remote) return null;
    if (!remote) return 'push';
    if (!local) return 'pull';
    if (real(remote) && !real(local)) return 'pull';
    if (real(local) && !real(remote)) return 'push';
    if ((local.at || 0) > (remote.at || 0)) return 'push';
    if ((remote.at || 0) > (local.at || 0)) return 'pull';
    return null;
  }

  function needsDate(about) {
    if (!about) return false;
    var g = about.goals || [];
    return g.indexOf('gdpi') >= 0 || g.indexOf('placement') >= 0 || ['prep', 'mba', 'jobhunt'].indexOf(about.stage) >= 0;
  }

  // Days to the exam and the cases a week it takes to play everything left before it.
  function pace(examDate, today, total, played) {
    if (!isoOk(examDate)) return null;
    var days = dayNum(examDate) - dayNum(today || todayISO());
    if (days < 0) return null;
    if (days === 0) return { days: 0, perWeek: 0, label: 'Today\'s the day' };
    var left = Math.max(0, (total || 0) - (played || 0));
    return { days: days, perWeek: left ? Math.ceil(left / (days / 7)) : 0, label: days + (days === 1 ? ' day' : ' days') + ' to go' };
  }

  // Gogo's reply to an answer. The name is escaped: the line is shown as HTML.
  function react(id, value, about, today) {
    var name = esc((about && about.name) || 'friend');
    function fill(r) { return { mood: r.mood, line: r.line.replace('{name}', function () { return name; }) }; }
    var Q = q(id);
    if (!Q) return { mood: 'happy', line: '' };
    if (id === 'name') return fill(value && String(value).trim() ? Q.react : Q.intro);
    if (id === 'exam') {
      if (!value) return NO_DATE;
      var p = pace(value, today || todayISO(), 1, 0);
      if (!p) return { mood: 'oops', line: 'Pick a date in the next year.' };
      if (p.days < 14) return { mood: 'oops', line: 'Tight! Then one case a day, no skipping.' };
      if (p.days <= 60) return { mood: 'cool', line: p.days + ' days is plenty if we start today.' };
      return { mood: 'happy', line: 'Lots of time. We\'ll build it up slowly.' };
    }
    if (Q.options) {
      var v = Array.isArray(value) ? value[value.length - 1] : value;
      if (Array.isArray(value) && !value.length) return id === 'sectors' ? NO_SECTOR : { mood: 'think', line: 'Pick what fits. You can change it later.' };
      for (var i = 0; i < Q.options.length; i++) if (Q.options[i].v === v) return fill(Q.options[i].react);
    }
    return { mood: 'happy', line: '' };
  }

  return {
    AGES: AGES, STAGES: STAGES, GOALS: GOALS, SECTORS: SECTORS, QUESTIONS: QUESTIONS,
    clean: clean, group: group, asker: asker, askFor: askFor, coverLine: coverLine, rank: rank,
    needsDate: needsDate, firstName: firstName, month: month, shiftMonth: shiftMonth, niceDate: niceDate, syncWay: syncWay, stageShort: stageShort, pace: pace, react: react, esc: esc, todayISO: todayISO, isoOk: isoOk, question: q
  };
});
