// Planigo case player: plays any case from cases.js in the web case panel.
// Flow: cover → context (3 cards) → lesson(s) → data → decisions (pick, reason, reveal) → what happened → takeaway → profile → GD card.
(function () {
  var root = document.getElementById('case-player');
  if (!root || !window.PLANIGO_CASES || !window.PLANIGO_CASES.length) return;

  var CASES = window.PLANIGO_CASES;
  // Videos found in the Supabase "media" bucket, by lesson file name: { mp4, jpg }.
  var bucket = {};

  function bySlug(slug) { for (var i = 0; i < CASES.length; i++) if (CASES[i].slug === slug) return CASES[i]; return null; }
  function hashSlug() { var m = /^#case\/([\w-]+)$/.exec(location.hash); return m && bySlug(m[1]) ? m[1] : null; }
  var remembered = null;
  try { remembered = sessionStorage.getItem('planigo-case'); } catch (e) {}

  var CASE = bySlug(hashSlug() || remembered) || (window.PlanigoFit && window.PlanigoAbout ? window.PlanigoFit.rank(CASES, window.PlanigoAbout.get(), [])[0] : null) || CASES[0];
  var D, FLOW;
  function buildFlow() {
    D = CASE.decisions.length;
    FLOW = ['cover', 'ctx', 'lesson', 'data'];
    for (var i = 0; i < D; i++) FLOW.push('dec' + i);
    FLOW.push('outcome', 'takeaway', 'profile', 'gd');
  }
  buildFlow();

  var state;
  function reset() {
    state = { at: 0, ctx: 0, lesson: 0, watch: [], picks: [], reasons: [], locked: [], xp: 0, chart: CASE.data.start || 0, reflection: '', reasonOpen: [], saved: null, save: null, saveErr: '' };
  }
  reset();

  function ic(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // The onboarding profile (onboard.js + about-fit.js); every use falls back when there is none.
  var Fit = window.PlanigoFit;
  function about() { return window.PlanigoAbout && Fit ? window.PlanigoAbout.get() : null; }
  function ranked() { return Fit ? Fit.rank(CASES, about(), []) : CASES; }
  function snd(name) { if (window.PlanigoSound) window.PlanigoSound.play(name); }
  function gogo(mood, cls) { return '<span class="gogo ' + (cls || '') + '">' + window.Gogo.svg(mood) + '</span>'; }
  function matched() { var m = 0; CASE.decisions.forEach(function (d, i) { if (state.picks[i] === d.real) m++; }); return m; }
  function who() { return CASE.short || CASE.company; }

  function bar() {
    var p = Math.round((state.at / (FLOW.length - 1)) * 100);
    return '<div class="cp__bar"><button type="button" class="cp__x" data-act="restart" aria-label="Restart the case"><svg class="i"><use href="#i-restart"/></svg></button>' +
      '<div class="cp__prog" role="progressbar" aria-label="Case progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="--p:' + p + '%"></i></div>' +
      '<span class="cp__xp" aria-label="' + state.xp + ' XP"><svg class="i"><use href="#i-bolt"/></svg>' + state.xp + '</span>' +
      '<button type="button" class="cp__x cp__exit cp__snd" data-sound-toggle aria-pressed="false" aria-label="Mute sounds"><svg class="i i-snd-on"><use href="#i-sound"/></svg><svg class="i i-snd-off"><use href="#i-mute"/></svg></button>' +
      '<button type="button" class="cp__x cp__exit" data-act="exit" aria-label="Close the case"><svg class="i"><use href="#i-x"/></svg></button></div>';
  }
  function foot(inner) { return '<div class="cp__foot">' + inner + '</div>'; }
  function next(label, extra) { return '<button type="button" class="cp__btn" data-act="next"' + (extra || '') + '>' + label + '</button>'; }

  // A lesson's video: the copy in the Supabase bucket when it is there, else the site's own.
  function video(L, extraCls) {
    var b = bucket[L.file] || {}, own = 'assets/video/' + L.file;
    return '<div class="cp__video' + (extraCls || '') + '"><video controls playsinline preload="metadata" poster="' + (b.jpg || own + '.jpg') + '" aria-label="One-minute video lesson: ' + esc(L.concept) + ', with Gogo">' +
      (b.mp4 ? '<source src="' + b.mp4 + '" type="video/mp4">' : '') + '<source src="' + own + '.mp4" type="video/mp4"></video></div>';
  }
  function lessonFor(concept) {
    for (var i = 0; i < CASE.lessons.length; i++) if (CASE.lessons[i].concept === concept) return i;
    return -1;
  }

  /* screens */
  var S = {};

  S.cover = function () {
    var A = about(), forYou = Fit ? Fit.coverLine(CASE, A) : null;
    var pace = A && Fit ? Fit.pace(A.examDate, Fit.todayISO(), CASES.length, 0) : null;
    var hi = A && A.name ? 'Hi ' + esc(Fit.firstName(A.name)) + ', I\'m Gogo.' : 'Hi, I\'m Gogo.';
    return '<div class="cp__cover">' +
      gogo('wave', 'cp__gogo') +
      '<p class="cp__k">' + (CASE === CASES[0] ? 'Today\'s case' : 'Case') + (CASE.free ? ' · Free' : '') + '</p>' +
      '<h3 class="cp__h cp__h--xl">' + esc(CASE.company) + ', ' + CASE.year + '</h3>' +
      (forYou ? '<p class="cp__for">' + esc(forYou) + '</p>' : '') +
      '<p class="cp__p">' + esc(CASE.tagline) + '</p>' +
      '<div class="cp__meta">' + (pace ? '<span class="cp__chip cp__chip--amber">' + esc(pace.label) + '</span>' : '') + '<span class="cp__chip cp__chip--amber">' + CASE.minutes + ' min</span><span class="cp__chip">' + D + ' decisions</span>' +
        (CASE.lessons.length > 1 ? '<span class="cp__chip">' + CASE.lessons.length + ' video lessons</span>' : '') +
        '<span class="cp__chip">You: ' + esc(CASE.role) + '</span></div>' +
      '</div>' +
      '<p class="cp__p">' + hi + ' I\'ll sit with you through this one. Ready to make ' + esc(who()) + '\'s calls?</p>' +
      foot(next('Start the case'));
  };

  S.ctx = function () {
    var c = CASE.context[state.ctx];
    var dots = CASE.context.map(function (_, i) { return '<i class="' + (i === state.ctx ? 'on' : '') + '"></i>'; }).join('');
    return '<p class="cp__k">' + esc(c.k) + '</p>' +
      '<h3 class="cp__h">' + c.h + '</h3>' +
      gogo(c.mood, 'cp__gogo') +
      '<div class="cp__card"><p class="cp__p">' + c.p + '</p></div>' +
      '<div class="cp__dots" aria-hidden="true">' + dots + '</div>' +
      foot(next(state.ctx < CASE.context.length - 1 ? 'Continue' : 'Got it'));
  };

  S.lesson = function () {
    var LL = CASE.lessons, L = LL[state.lesson], many = LL.length > 1;
    var list = !many ? '' : '<p class="cp__k cp__k--list">' + LL.length + ' one-minute lessons in this case</p><div class="cp__lessons" role="tablist" aria-label="Lessons">' +
      LL.map(function (l, i) {
        var on = i === state.lesson;
        return '<button type="button" role="tab" aria-selected="' + on + '" class="cp__lsn' + (on ? ' on' : '') + '" data-lesson="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(l.concept) + '</span>' + (on ? ic('play') : '') + '</button>';
      }).join('') + '</div>';
    return '<p class="cp__k">' + (many ? 'Lesson ' + (state.lesson + 1) + ' of ' + LL.length : '1-minute lesson') + '</p>' +
      '<h3 class="cp__h">' + esc(L.concept) + '</h3>' +
      video(L) +
      '<p class="cp__p">' + esc(L.line) + '</p>' +
      '<div class="cp__card"><p class="cp__p">' + esc(L.works) + '</p></div>' +
      '<div class="cp__card cp__card--amber"><p class="cp__p">' + esc(L.risks) + '</p></div>' +
      list +
      foot(many && state.lesson < LL.length - 1
        ? '<button type="button" class="cp__btn" data-act="next-lesson">Next lesson: ' + esc(LL[state.lesson + 1].concept) + '</button><button type="button" class="cp__btn cp__btn--ghost" data-act="next">Skip to the data</button>'
        : next('See the data'));
  };

  function chart() {
    var data = CASE.data, s = data.series, W = 600, H = 250, padL = 44, padB = 26, padT = 14, max = data.max;
    var x = function (i) { return padL + i * ((W - padL - 8) / (s.length - 1)); };
    var y = function (v) { return padT + (H - padT - padB) * (1 - v / max); };
    var line = s.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
    var area = line + ' L' + x(s.length - 1) + ' ' + (H - padB) + ' L' + x(0) + ' ' + (H - padB) + 'Z';
    var grid = data.ticks.map(function (v) { return '<line class="grid-l" x1="' + padL + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="ax" x="0" y="' + (y(v) + 3) + '">' + v + data.tick + '</text>'; }).join('');
    var pts = s.map(function (p, i) {
      return '<circle class="pt' + (i === state.chart ? ' on' : '') + '" cx="' + x(i) + '" cy="' + y(p.v) + '" r="' + (i === state.chart ? 7 : 5) + '"/>' +
        '<circle class="hit" data-pt="' + i + '" cx="' + x(i) + '" cy="' + y(p.v) + '" r="16"><title>' + esc(p.t) + '</title></circle>';
    }).join('');
    var every = s.length > 5 ? 2 : 1;
    var labels = s.map(function (p, i) { return (i % every === 0 || i === s.length - 1) ? '<text class="ax" text-anchor="middle" x="' + x(i) + '" y="' + (H - 4) + '">' + esc(p.t.replace(/ 20(\d\d)$/, ' ’$1')) + '</text>' : ''; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(data.aria) + '">' +
      '<defs><linearGradient id="cp-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb21e" stop-opacity=".35"/><stop offset="1" stop-color="#ffb21e" stop-opacity="0"/></linearGradient></defs>' +
      grid + '<path class="area" d="' + area + '"/><path class="ln" d="' + line + '"/>' + pts + labels + '</svg>';
  }

  S.data = function () {
    var s = CASE.data.series, p = s[state.chart];
    var chips = s.map(function (q, i) { return '<button type="button" data-pt="' + i + '" class="' + (i === state.chart ? 'on' : '') + '" aria-pressed="' + (i === state.chart) + '">' + esc(q.t) + '</button>'; }).join('');
    return '<p class="cp__k">Interactive data</p>' +
      '<h3 class="cp__h">' + esc(CASE.data.title) + '</h3>' +
      '<p class="cp__p">Pick a point. This is where your calls lead, so keep it in mind.</p>' +
      '<div class="cp__chart">' + chart() + '</div>' +
      '<div class="cp__chips">' + chips + '</div>' +
      '<div class="cp__card cp__readout" aria-live="polite"><b>' + p.v + esc(CASE.data.unit) + '</b><p class="cp__p">' + esc(p.t) + ': ' + esc(p.note) + '</p></div>' +
      '<div class="cp__price">' + CASE.data.price.map(function (q) { return '<div><span>' + esc(q.y) + '</span><b>' + esc(q.v) + '</b><span>' + esc(q.s) + '</span></div>'; }).join('') + '</div>' +
      '<p class="cp__src">' + esc(CASE.data.src) + '</p>' +
      foot(next('Make your first call'));
  };

  function reasonCheck(d, text) {
    var t = (text || '').toLowerCase();
    if (!t.trim()) return null;
    var hit = [], miss = [];
    d.factors.forEach(function (f) { (f.k.some(function (k) { return t.indexOf(k) !== -1; }) ? hit : miss).push(f.label); });
    return { hit: hit, miss: miss };
  }

  function decision(n) {
    var d = CASE.decisions[n], locked = state.locked[n], pick = state.picks[n], co = who();
    var html = '<p class="cp__k">Decision ' + (n + 1) + ' of ' + D + ' · ' + esc(d.when) + '</p>' +
      '<h3 class="cp__h">' + esc(d.q) + '</h3>';
    if (!locked) html += '<div class="cp__bubble">' + gogo('think') + '<p>' + esc(d.context) + '</p></div>';
    html += '<div class="cp__opts" role="radiogroup" aria-label="Your options">';
    d.options.forEach(function (o, i) {
      var cls = 'cp__opt';
      if (!locked && pick === i) cls += ' is-pick';
      if (locked) { if (i === d.real) cls += ' is-real'; else if (i === pick) cls += ' is-miss'; else cls += ' is-dim'; }
      html += '<button type="button" role="radio" aria-checked="' + (pick === i) + '" class="' + cls + '" data-opt="' + i + '"' + (locked ? ' disabled' : '') + '><b>' + 'ABC'[i] + '</b><span>' + esc(o.t) + '</span></button>';
    });
    html += '</div>';

    if (!locked) {
      html += (state.reasonOpen[n] || state.reasons[n]
          ? '<label class="cp__label" for="cp-reason">Why this call? One line</label>' +
            '<textarea id="cp-reason" class="cp__input" rows="2" maxlength="200" enterkeyhint="done" placeholder="' + esc(CASE.reasonHint || '') + '">' + esc(state.reasons[n] || '') + '</textarea>'
          : '<button type="button" class="cp__more" data-act="reason">' + ic('plus') + 'Add your reason (optional)</button>') +
        foot('<button type="button" class="cp__btn" data-act="lock"' + (pick === undefined ? ' disabled' : '') + '>Lock in my call</button>');
      return html;
    }

    var ok = pick === d.real;
    html += '<div class="cp__verdict ' + (ok ? 'cp__verdict--ok' : 'cp__verdict--no') + '">' + gogo(ok ? 'cheer' : 'oops') +
      '<div><b>' + (ok ? 'Same call as ' + esc(co) + '!' : esc(co) + ' went with ' + 'ABC'[d.real] + '.') + '</b><span>' + (ok ? '+15 XP · you read the situation the way they did.' : '+10 XP · your call can still be defended. Here is what ' + esc(co) + ' weighed.') + '</span></div></div>';
    html += '<div class="cp__card cp__story"><p class="cp__k">What ' + esc(co) + ' did</p><p class="cp__p">' + esc(d.what) + '</p>' +
      '<p class="cp__k">Why</p><p class="cp__p">' + esc(d.why) + '</p></div>';
    var rc = reasonCheck(d, state.reasons[n]);
    if (rc) {
      html += '<div class="cp__card"><p class="cp__k" style="margin-bottom:8px">Your reason</p><p class="cp__p" style="margin-bottom:10px">“' + esc(state.reasons[n]) + '”</p><ul class="cp__fb">';
      rc.hit.forEach(function (h) { html += '<li><i>' + ic('check') + '</i><span>You named <b>' + esc(h) + '</b></span></li>'; });
      rc.miss.slice(0, rc.hit.length ? 1 : 2).forEach(function (m) { html += '<li><i class="w">' + ic('alert') + '</i><span>' + esc(co) + ' also weighed <b>' + esc(m) + '</b></span></li>'; });
      html += '</ul></div>';
    }
    html += '<div class="cp__meta"><span class="cp__chip cp__chip--amber">Concept: ' + esc(d.concept) + '</span></div>';
    // The lesson behind this call, a tap away (the first lesson was already shown before the data).
    var li = lessonFor(d.concept);
    if (li > 0) {
      html += state.watch[n]
        ? video(CASE.lessons[li], ' cp__video--inline')
        : '<button type="button" class="cp__more cp__watch" data-act="watch">' + ic('play') + 'Watch the 1-minute lesson: ' + esc(d.concept) + '</button>';
    }
    html += foot(next(n < D - 1 ? 'Next decision' : 'See what happened'));
    return html;
  }

  S.outcome = function () {
    var A = about(), gut = A && A.gut && A.gut.slug === CASE.slug && CASE.gut ? CASE.gut.options.filter(function (o) { return o.v === A.gut.pick; })[0] : null;
    return '<p class="cp__k">What happened next</p>' +
      '<h3 class="cp__h">' + esc(CASE.outcomeTitle) + '</h3>' +
      (gut ? '<p class="cp__gut">Before you started, your gut said: <b>' + esc(gut.label) + '</b>. Did it hold up?</p>' : '') +
      '<ol class="cp__tl">' + CASE.outcome.map(function (o) { return '<li><small>' + esc(o.t) + '</small><p>' + o.p + '</p></li>'; }).join('') + '</ol>' +
      foot(next('The takeaway'));
  };

  S.takeaway = function () {
    var T = CASE.takeaway;
    return '<p class="cp__k">Takeaway</p>' +
      '<h3 class="cp__h">Three things to keep.</h3>' +
      '<div class="cp__card cp__card--amber"><p class="cp__k" style="margin-bottom:6px">Concept</p><p class="cp__h" style="font-size:20px">' + esc(T.concept) + '</p></div>' +
      '<div class="cp__card"><p class="cp__k" style="margin-bottom:6px">Principle</p><p class="cp__p">' + esc(T.principle) + '</p></div>' +
      '<div class="cp__card"><p class="cp__k" style="margin-bottom:6px">Reflect</p><p class="cp__p" style="margin-bottom:10px">' + esc(T.reflection) + '</p>' +
      '<textarea id="cp-reflect" class="cp__input" rows="2" maxlength="240" placeholder="Your answer, saved with your GD card">' + esc(state.reflection) + '</textarea></div>' +
      foot(next('Reveal my decision profile'));
  };

  function profile() {
    var out = {};
    CASE.dims.forEach(function (dm) {
      var sum = 0; CASE.decisions.forEach(function (d, i) { sum += d.options[state.picks[i]].dims[dm.id]; });
      out[dm.id] = Math.round(sum / D);
    });
    var r = out.risk, h = out.horizon, avg = (out.risk + out.horizon + out.money + out.reach) / 4;
    var name = avg >= 72 ? 'The Disruptor' : (r < 40 && h < 45) ? 'The Steward' : (h >= 60) ? 'The Builder' : 'The Strategist';
    var blurb = {
      'The Disruptor': 'You play long and bold. You will give up profit today to own a market tomorrow.',
      'The Steward': 'You protect cash and avoid big bets. Panels respect it; just be ready to argue against bold moves.',
      'The Builder': 'You think in years and build step by step, with less appetite for all-or-nothing bets.',
      'The Strategist': 'You balance risk and return and rarely go to extremes. Show the trade-off you weighed.'
    }[name];
    return { v: out, name: name, blurb: blurb };
  }

  S.profile = function () {
    var P = profile(), m = matched();
    var dims = CASE.dims.map(function (dm) {
      return '<div class="dim"><div class="dim__l"><span>' + esc(dm.lo) + '</span><b>' + esc(dm.name) + '</b><span>' + esc(dm.hi) + '</span></div><div class="dim__bar"><i style="--v:' + P.v[dm.id] + '%"></i></div></div>';
    }).join('');
    return '<div class="cp__cover">' + gogo('cool', 'cp__gogo') +
      '<p class="cp__k">Your decision profile</p><h3 class="cp__h cp__h--xl">' + P.name + '</h3><p class="cp__p">' + P.blurb + '</p></div>' +
      '<div class="cp__score"><div><b>' + m + '/' + D + '</b><span>Calls matched</span></div><div><b>' + state.xp + '</b><span>XP earned</span></div>' + streakCell() + '</div>' +
      '<div class="cp__card cp__dims">' + dims + '</div>' +
      foot(next('Get my GD card'));
  };

  S.gd = function () {
    var P = profile(), m = matched(), g = CASE.gd, A = about(), stage = A && Fit ? A.stage : null;
    var li = g.pro.map(function (p) { return '<li><i>' + ic('plus') + '</i><span>' + esc(p) + '</span></li>'; }).join('') +
      g.con.map(function (p) { return '<li><i class="r">' + ic('minus') + '</i><span>' + esc(p) + '</span></li>'; }).join('') +
      '<li><i class="q">' + ic('help') + '</i><span>' + esc(stage ? Fit.asker(stage) : 'A panel may ask') + ': <b>' + esc(stage ? Fit.askFor(CASE, stage) : g.ask) + '</b></span></li>';
    var more = ranked().filter(function (c) { return c !== CASE; });
    return '<p class="cp__k">Case complete</p>' +
      '<h3 class="cp__h">Your GD card is ready.</h3>' +
      '<div class="cp__gd"><div class="cp__gd__h"><b>GD card · ' + esc(CASE.company) + '</b><span class="cp__chip cp__chip--amber">' + esc(CASE.takeaway.concept) + '</span></div><ul class="cp__fb">' + li + '</ul></div>' +
      '<div class="cp__share"><small>Planigo · ' + esc(CASE.company) + ', ' + CASE.year + '</small><b>I made ' + esc(who()) + '\'s call ' + m + ' of ' + D + ' times.</b><span>Profile: ' + P.name + '</span></div>' +
      saveLine() +
      (more.length ? '<div class="cp__next"><p class="cp__k">Play another case</p>' + more.map(function (c) {
        return '<button type="button" class="cp__nextc" data-case="' + c.slug + '"><span class="cp-rail__logo" style="background:' + c.logo.color + '">' + esc(c.logo.letter) + '</span><span><b>' + esc(c.company) + ', ' + c.year + '</b><small>' + esc(c.title) + '</small></span>' + ic('arrow') + '</button>';
      }).join('') + '</div>' : '') +
      '<p class="cp__src">Sources: ' + esc(CASE.sources) + '</p>' +
      foot('<button type="button" class="cp__btn" data-act="copy">Copy my share line</button><button type="button" class="cp__btn cp__btn--ghost" data-act="restart">Play again</button><p class="cp__note" data-copied aria-live="polite"></p>');
  };

  /* saving to the account (auth.js) */
  function streakCell() {
    var s = state.saved;
    if (s === 'saved') { var n = state.save.streak; return '<div data-streak><b>' + n + '</b><span>Day streak' + (n === 1 ? ' begins' : '') + '</span></div>'; }
    if (s === 'saving') return '<div data-streak><b>…</b><span>Saving</span></div>';
    if (s === 'guest') return '<div data-streak><button type="button" class="cp__score-btn" data-act="login"><b>Log in</b><span>to start a streak</span></button></div>';
    return '<div data-streak><b>–</b><span>Day streak</span></div>';
  }
  function saveLine() {
    var s = state.saved, r = state.save, t = '';
    if (s === 'saving') t = 'Saving to your account…';
    else if (s === 'saved' && state.saveGuest) t = ic('check') + '<span>Saved as a guest' + (r.streak > 1 ? ', ' + r.streak + '-day streak' : '') + '. <button type="button" class="cp__inline" data-act="login">Create a free account</button> to keep it on any device.</span>';
    else if (s === 'saved') t = ic('check') + '<span>Saved to your account. ' + (r.used_freeze ? 'A freeze covered the day you missed. ' : '') +
      (r.streak > 1 ? r.streak + '-day streak.' : 'Your streak starts today.') + (r.first_time ? '' : ' Replays don\'t earn XP again.') + '</span>';
    else if (s === 'guest') t = '<span><button type="button" class="cp__inline" data-act="login">Sign up free</button> to save this GD card and start your streak.</span>';
    else if (s === 'error') t = '<span>Couldn\'t save: ' + esc(state.saveErr) + ' <button type="button" class="cp__inline" data-act="retry">Try again</button></span>';
    return '<p class="cp__save' + (s === 'saved' ? ' is-ok' : '') + '" data-save aria-live="polite">' + t + '</p>';
  }
  function paintSave() {
    var a = root.querySelector('[data-streak]'), b = root.querySelector('[data-save]');
    if (a) a.outerHTML = streakCell();
    if (b) b.outerHTML = saveLine();
  }
  function applySave(res) {
    state.saved = res.status; state.save = res.data || null; state.saveErr = res.message || ''; state.saveGuest = !!res.guest;
    paintSave();
  }
  function save() {
    var A = window.PlanigoAccount;
    if (!A) { state.saved = null; return; }
    var P = profile(), slug = CASE.slug, mine = state;
    state.saved = 'saving';
    A.saveResult({
      slug: slug,
      picks: state.picks.slice(0, D),
      reasons: CASE.decisions.map(function (_, i) { return state.reasons[i] || ''; }),
      reflection: state.reflection,
      matched: matched(),
      xp: state.xp,
      profileName: P.name,
      dims: P.v
    }).then(function (res) { if (state === mine) applySave(res); });
  }
  // A guest who finished, then logged in: auth.js saves the waiting result and tells us.
  document.addEventListener('planigo:saved', function (e) { if (state.saved === 'guest') applySave(e.detail); });

  // Case text and lesson videos also live in Supabase (get_case + the "media" bucket).
  // The copy in cases.js is the backup for when Supabase can't be reached.
  var loaded = {};
  function loadFromSupabase(slug) {
    var A = window.PlanigoAccount;
    if (!A || !A.client || loaded[slug]) return;
    loaded[slug] = true;
    A.client.rpc('get_case', { p_slug: slug }).then(function (r) {
      var c = r.data && r.data.content, mine = bySlug(slug);
      if (r.error || !c || !c.decisions || !c.lessons || c.decisions.length !== mine.decisions.length) return;
      var media = A.client.storage.from('media');
      var url = function (p) { return media.getPublicUrl(p).data.publicUrl; };
      // Use an uploaded video only once it is really in the bucket.
      Promise.all(c.lessons.map(function (L) {
        if (!L.file) return null;
        var path = L.media || 'lessons/' + L.file, mp4 = url(path + '.mp4');
        return fetch(mp4, { method: 'HEAD' }).then(function (h) { if (h.ok) bucket[L.file] = { mp4: mp4, jpg: url(path + '.jpg') }; }, function () {});
      })).then(function () {
        // A database copy saved before the onboarding fields existed keeps this file's ones.
        ['sector', 'forYou', 'gut'].forEach(function (k) { if (c[k] == null && mine[k] != null) c[k] = mine[k]; });
        if (c.gd && !c.gd.askFor && mine.gd && mine.gd.askFor) c.gd.askFor = mine.gd.askFor;
        CASES[CASES.indexOf(mine)] = c;
        if (CASE === mine) { CASE = c; if (state.at === 0) render(false); }
      });
    });
  }

  /* the case picker and the panel's header */
  var picker = document.getElementById('case-picker');
  function drawPicker() {
    if (!picker) return;
    picker.innerHTML = ranked().map(function (c) {
      var on = c.slug === CASE.slug;
      return '<button type="button" class="cpick__b' + (on ? ' on' : '') + '" data-case="' + c.slug + '" aria-pressed="' + on + '">' +
        '<span class="cp-rail__logo" style="background:' + c.logo.color + '">' + esc(c.logo.letter) + '</span>' +
        '<span><b>' + esc(c.company) + '</b><small>' + c.year + ' · ' + esc(c.title) + '</small></span></button>';
    }).join('');
  }
  function drawHead() {
    var h = document.getElementById('play-h'), lead = document.getElementById('play-lead'), rh = document.getElementById('case-rail-h'), say = document.getElementById('case-say');
    if (h) h.innerHTML = esc(CASE.company) + ', ' + CASE.year + '. <em>' + esc(CASE.title) + '.</em>';
    if (lead) lead.textContent = CASE.lead + ' This is the full case, free to play right here.';
    if (rh) rh.innerHTML = '<span class="cp-rail__logo" style="background:' + CASE.logo.color + '">' + esc(CASE.logo.letter) + '</span><span><b>' + esc(CASE.company) + '</b><small>' + CASE.year + ' · about ' + CASE.minutes + ' min</small></span>';
    if (say) say.textContent = 'Nothing is marked wrong. Go another way and I\'ll show you what ' + who() + ' weighed.';
    if (panel && isOpen()) panel.setAttribute('aria-label', CASE.company + ' case');
  }
  function pick(slug, fromHistory) {
    var c = bySlug(slug);
    if (!c) return;
    if (c !== CASE) {
      CASE = c; buildFlow(); reset();
      try { sessionStorage.setItem('planigo-case', slug); } catch (e) {}
      drawPicker(); drawHead();
      loadFromSupabase(slug);
    }
    if (isOpen() && !fromHistory) history.replaceState(history.state, '', '#case/' + slug);
    render(isOpen());
  }

  var rail = document.getElementById('case-rail');
  function label(id) {
    if (id.indexOf('dec') === 0) { var n = Number(id.slice(3)); return 'Decision ' + (n + 1) + ': ' + CASE.decisions[n].title; }
    if (id === 'lesson' && CASE.lessons.length > 1) return CASE.lessons.length + ' lessons';
    return { cover: 'Start', ctx: 'Context', lesson: 'Lesson', data: 'Data', outcome: 'What happened', takeaway: 'Takeaway', profile: 'Your profile', gd: 'GD card' }[id];
  }
  function drawRail() {
    if (!rail) return;
    rail.innerHTML = FLOW.map(function (id, i) {
      var cls = i < state.at ? 'is-done' : i === state.at ? 'is-now' : '';
      return '<li class="' + cls + '"' + (i === state.at ? ' aria-current="step"' : '') + '><i>' + (i < state.at ? ic('check') : '') + '</i>' + esc(label(id)) + '</li>';
    }).join('');
  }
  function smooth() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }

  function render(focus) {
    var id = FLOW[state.at];
    root.innerHTML = bar() + (id.indexOf('dec') === 0 ? decision(Number(id.slice(3))) : S[id]());
    var sel = focus ? '.cp__foot, .cp__h, .cp__k, .cp__cover, .cp__card, .cp__opts, .cp__bubble, .cp__chart' : '.cp__verdict, .cp__verdict ~ .cp__card, .cp__verdict ~ .cp__meta';
    root.querySelectorAll(sel).forEach(function (el, i) {
      el.classList.add('cp-enter'); el.style.animationDelay = Math.min(i * 50, 320) + 'ms';
    });
    drawRail();
    if (window.PlanigoSound) window.PlanigoSound.paint();
    if (focus) {
      if (isOpen()) root.scrollTo({ top: 0 });
      else { var top = root.getBoundingClientRect().top; if (top < 80) window.scrollTo({ top: window.scrollY + top - 90, behavior: smooth() }); }
      var f = root.querySelector('.cp__h');
      if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }
  }

  function burst() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var b = document.createElement('div'); b.className = 'cp__burst';
    var colors = ['#ffb21e', '#ffd76a', '#ff8a1f', '#7ee0b5', '#fff'];
    for (var i = 0; i < 26; i++) {
      var p = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 120;
      p.style.setProperty('--dx', Math.cos(a) * r + 'px'); p.style.setProperty('--dy', Math.sin(a) * r + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg'); p.style.background = colors[i % colors.length];
      b.appendChild(p);
    }
    root.parentElement.appendChild(b);
    setTimeout(function () { b.remove(); }, 1000);
  }

  function go() { state.at = Math.min(state.at + 1, FLOW.length - 1); render(true); }

  root.addEventListener('input', function (e) {
    if (e.target.id === 'cp-reason') state.reasons[state.at - FLOW.indexOf('dec0')] = e.target.value;
    if (e.target.id === 'cp-reflect') state.reflection = e.target.value;
  });

  if (picker) picker.addEventListener('click', function (e) {
    var b = e.target.closest('[data-case]');
    if (!b) return;
    snd('tick');
    pick(b.dataset.case);
  });

  root.addEventListener('click', function (e) {
    var id = FLOW[state.at];
    // Playing happens full screen: any move in the inline panel opens it first.
    if (!isOpen() && e.target.closest('[data-act="next"], [data-act="next-lesson"], [data-act="lock"], [data-opt], [data-pt], [data-lesson]')) openCase();
    var pt = e.target.closest('[data-pt]');
    if (pt && id === 'data') { state.chart = Number(pt.dataset.pt); snd('tick'); render(false); return; }

    var ls = e.target.closest('[data-lesson]');
    if (ls && id === 'lesson') { state.lesson = Number(ls.dataset.lesson); snd('tick'); render(true); return; }

    var cs = e.target.closest('[data-case]');
    if (cs) { snd('hello'); pick(cs.dataset.case); return; }

    var opt = e.target.closest('[data-opt]');
    if (opt && id.indexOf('dec') === 0) {
      var n = Number(id.slice(3));
      if (state.locked[n]) return;
      state.picks[n] = Number(opt.dataset.opt);
      snd('tick');
      render(false);
      var lockBtn = root.querySelector('[data-act="lock"]'); if (lockBtn) lockBtn.focus({ preventScroll: true });
      return;
    }

    var act = e.target.closest('[data-act]');
    if (!act) return;
    var a = act.dataset.act;
    if (a === 'restart') { reset(); snd('pop'); render(true); return; }
    if (a === 'login') { if (window.PlanigoAccount) window.PlanigoAccount.open('signup'); return; }
    if (a === 'retry') { save(); paintSave(); return; }
    if (a === 'next-lesson') { state.lesson++; state.xp += 2; snd('pop'); render(true); return; }
    if (a === 'watch') {
      var w = Number(id.slice(3));
      state.watch[w] = true; render(false);
      var v = root.querySelector('.cp__video--inline video');
      if (v) { v.scrollIntoView({ block: 'center', behavior: smooth() }); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      return;
    }
    if (a === 'lock') {
      var d = Number(id.slice(3));
      if (state.picks[d] === undefined) return;
      state.locked[d] = true;
      var hit = state.picks[d] === CASE.decisions[d].real;
      state.xp += hit ? 15 : 10;
      render(false);
      var vd = root.querySelector('.cp__verdict');
      if (vd) { var vt = vd.getBoundingClientRect().top; if (vt > innerHeight * 0.55) (isOpen() ? root : window).scrollBy({ top: vt - 160, behavior: smooth() }); }
      if (hit) burst();
      snd(hit ? 'cheer' : 'oops');
      return;
    }
    if (a === 'exit') { closeCase(); return; }
    if (a === 'reason') {
      state.reasonOpen[Number(id.slice(3))] = true; render(false);
      var ta = root.querySelector('#cp-reason'); if (ta) ta.focus();
      return;
    }
    if (a === 'next') {
      if (id === 'ctx' && state.ctx < CASE.context.length - 1) { state.ctx++; render(true); return; }
      if (id === 'cover' || id === 'lesson' || id === 'data') state.xp += 5;
      if (id === 'takeaway') { state.xp += 10; if (!state.saved) save(); }
      if (id === 'profile') burst();
      snd(id === 'takeaway' ? 'done' : 'pop');
      go(); return;
    }
    if (a === 'copy') {
      var line = 'I made the same call as ' + CASE.company + ' ' + matched() + ' of ' + D + ' times on Planigo. My profile: ' + profile().name + '. Can you beat it? ' +
        location.origin + location.pathname + '#case/' + CASE.slug;
      var note = root.querySelector('[data-copied]');
      var done = function () { if (note) note.textContent = 'Copied. Paste it in WhatsApp.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(done, function () { if (note) note.textContent = line; });
      else if (note) note.textContent = line;
    }
  });

  /* full-screen mode: the case takes the whole screen, with nothing else to look at.
     The page underneath stays where it was. Back (phones) and Esc close it. */
  var panel = document.getElementById('case-panel');
  function isCaseHash() { return location.hash === '#case' || location.hash.indexOf('#case/') === 0; }
  function isOpen() { return document.body.classList.contains('case-open'); }
  function openCase(fromHistory) {
    if (isOpen() || !panel) return;
    // First play on this browser: Gogo's questions come first (shared #case links skip them).
    if (!fromHistory && window.PlanigoAbout && !window.PlanigoAbout.seen()) {
      window.PlanigoAbout.open({ onDone: function (slug) { if (slug) pick(slug, true); drawPicker(); openCase(); } });
      return;
    }
    if (!fromHistory) snd('hello');
    lastFocus = document.activeElement;
    document.body.classList.add('case-open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', CASE.company + ' case');
    var h = '#case/' + CASE.slug;
    if (!fromHistory && location.hash !== h) history.pushState({ planigoCase: true }, '', h);
    render(true);
  }
  function shut() {
    if (!isOpen()) return;
    document.body.classList.remove('case-open');
    ['role', 'aria-modal', 'aria-label'].forEach(function (k) { panel.removeAttribute(k); });
    render(false);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  var lastFocus = null;
  function closeCase() {
    if (history.state && history.state.planigoCase) history.back(); // popstate does the closing
    else { shut(); if (isCaseHash()) history.replaceState(null, '', location.pathname + location.search); }
  }
  window.addEventListener('popstate', function () {
    if (isCaseHash()) { var s = hashSlug(); if (s && s !== CASE.slug) pick(s, true); openCase(true); }
    else shut();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen() && !document.querySelector('dialog[open]')) closeCase();
  });
  // Every "Play" link on the page opens the case instead of scrolling to it.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#play"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openCase();
  });

  window.PlanigoCase = { pick: function (slug) { pick(slug); drawPicker(); }, open: function () { openCase(); } };

  drawPicker();
  drawHead();
  loadFromSupabase(CASE.slug);
  render(false);
  if (isCaseHash()) openCase(true); // a shared link: closing it stays on this page
})();
