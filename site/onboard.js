// Planigo onboarding: Gogo asks a few questions and reacts to every answer, then hands over the
// first case. Questions, reactions and the fitting rules live in about-fit.js (window.PlanigoFit).
// Exposes window.PlanigoAbout: get(), set(about), seen(), open({ onDone(slug|null), edit }).
// Answers are kept in this browser first; auth.js copies them to the Planigo account.
(function () {
  var F = window.PlanigoFit, KEY = 'planigo.about';
  var dlg = document.getElementById('ob'), body = document.getElementById('ob-body');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return F.esc(s); }
  function ic(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function snd(n) { if (window.PlanigoSound) window.PlanigoSound.play(n); }
  function cases() { return window.PLANIGO_CASES || []; }

  function get() {
    try { return F.clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; }
  }
  function set(about) {
    var a = F.clean(about);
    if (!a) return;
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
    if (window.PlanigoAccount && window.PlanigoAccount.saveAbout) window.PlanigoAccount.saveAbout(a);
  }
  // seenHere also covers browsers that refuse to store anything: the questions then come once per visit, not forever.
  var seenHere = false;
  function seen() { var a = get(); return seenHere || !!(a && (a.skipped || a.stage || a.name)); }

  var api = { get: get, set: set, seen: seen, open: function () {} };
  window.PlanigoAbout = api;
  if (!dlg || !F) return;

  /* ── state ───────────────────────────────────────────── */
  var A, at, steps, say, done, edit, timer = 0;

  function firstCase() { return F.rank(cases(), A, [])[0] || null; }
  function buildSteps() {
    steps = ['name', 'age', 'stage', 'goals'];
    if (F.needsDate(A)) steps.push('exam');
    steps.push('sectors');
    var c = firstCase();
    if (c && c.gut) steps.push('gut');
    steps.push('plan');
  }
  function save() { A.at = Date.now(); set(A); }
  function today() { return F.todayISO(); }
  function addDays(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }

  // Is the current step answered well enough to move on?
  function ready(id) {
    if (id === 'name') return !!A.name.trim();
    if (id === 'age') return !!A.age;
    if (id === 'stage') return !!A.stage;
    if (id === 'goals') return A.goals.length > 0;
    if (id === 'exam') return A.examDate === null ? A.noDate === true : dateOk(A.examDate);
    if (id === 'gut') { var c = firstCase(); return !!(A.gut && A.gut.pick && c && A.gut.slug === c.slug); }
    return true;
  }
  function dateOk(v) { var p = F.isoOk(v) && F.pace(v, today(), 1, 0); return !!(p && p.days <= 365); }

  /* ── drawing ─────────────────────────────────────────── */
  function gogoHTML(mood) { return window.Gogo ? window.Gogo.svg(mood) : ''; }

  function optionRow(o, on, multi) {
    return '<button type="button" class="ob__opt' + (on ? ' on' : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-v="' + esc(o.v) + '">' +
      '<span class="ob__ic">' + ic(o.icon) + '</span><span class="ob__lb">' + esc(o.label) + '</span>' +
      (multi ? '<span class="ob__tick" aria-hidden="true">' + ic('check') + '</span>' : '') + '</button>';
  }

  function stepHTML(id) {
    var Q = F.question(id), h = '';
    if (id === 'name') {
      return '<h2 id="ob-q" class="ob__q">' + esc(Q.ask) + '</h2>' +
        '<label class="ob__field"><span class="sr-only">Your name</span><input id="ob-name" type="text" maxlength="40" autocomplete="given-name" autocapitalize="words" spellcheck="false" placeholder="Your name" value="' + esc(A.name) + '"></label>' +
        '<p class="ob__hint">It shows on your GD cards and in your batch\'s league.</p>';
    }
    if (id === 'exam') {
      return '<h2 id="ob-q" class="ob__q">' + esc(Q.ask) + '</h2>' +
        '<label class="ob__field ob__field--date">' + ic('calendar') + '<span class="sr-only">Date</span><input id="ob-date" type="date" min="' + today() + '" max="' + addDays(today(), 365) + '" value="' + esc(A.examDate || '') + '"></label>' +
        '<button type="button" class="ob__opt ob__opt--sm' + (A.noDate ? ' on' : '') + '" aria-pressed="' + !!A.noDate + '" data-act="nodate"><span class="ob__ic">' + ic('help') + '</span><span class="ob__lb">No date yet</span></button>' +
        '<p class="ob__hint">I\'ll plan your cases so you\'re ready by then.</p>';
    }
    if (id === 'gut') {
      var c = firstCase(), g = c.gut;
      return '<p class="ob__k">' + esc(c.company) + ', ' + esc(c.year) + ' · your first case</p>' +
        '<h2 id="ob-q" class="ob__q">' + esc(g.ask) + '</h2>' +
        '<div class="ob__opts" role="radiogroup" aria-labelledby="ob-q">' + g.options.map(function (o, i) {
          var on = !!(A.gut && A.gut.slug === c.slug && A.gut.pick === o.v);
          return '<button type="button" class="ob__opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-v="' + esc(o.v) + '"><span class="ob__ic ob__ic--l">' + 'ABC'[i] + '</span><span class="ob__lb">' + esc(o.label) + '</span></button>';
        }).join('') + '</div>';
    }
    if (id === 'plan') return planHTML();
    var multi = Q.kind === 'many', val = A[id];
    h = '<h2 id="ob-q" class="ob__q">' + esc(Q.ask) + '</h2>' + (Q.hint ? '<p class="ob__hint">' + esc(Q.hint) + '</p>' : '');
    h += '<div class="ob__opts" role="' + (multi ? 'group' : 'radiogroup') + '" aria-labelledby="ob-q">' +
      Q.options.map(function (o) { return optionRow(o, multi ? val.indexOf(o.v) >= 0 : val === o.v, multi); }).join('') + '</div>';
    return h;
  }

  function planHTML() {
    var c = firstCase(), total = cases().length, p = F.pace(A.examDate, today(), total, 0);
    var why = c && A.sectors.indexOf(c.sector) >= 0 ? 'It\'s in an industry you picked' + (c.free ? ', and it\'s free.' : '.') : (c && c.free ? 'It\'s free to play today.' : 'It\'s a good place to start.');
    var weeks = p ? Math.min(12, Math.max(1, Math.ceil(p.days / 7))) : 0;
    var dots = '';
    for (var i = 0; i < weeks; i++) dots += '<i class="' + (i === 0 ? 'on' : '') + '"></i>';
    var paceLine = !p ? 'One case a day keeps your streak going.' :
      p.days === 0 ? 'Today\'s the day. Play one case to warm up.' :
      'About ' + Math.max(1, p.perWeek) + (p.perWeek === 1 ? ' case' : ' cases') + ' a week gets you through all ' + total + ' by then.';
    return '<h2 id="ob-q" class="ob__q">Your plan, ' + esc(F.firstName(A.name)) + '</h2>' +
      '<p class="ob__hint">' + esc(F.stageShort(A.stage)) + (p ? ' · ' + esc(p.label) : '') + '</p>' +
      (c ? '<div class="ob__card"><span class="ob__k">Your first case</span>' +
        '<div class="ob__case"><span class="cp-rail__logo" style="background:' + esc(c.logo.color) + '">' + esc(c.logo.letter) + '</span>' +
        '<span><b>' + esc(c.company) + ', ' + esc(c.year) + '</b><small>' + esc(c.title) + '</small></span></div>' +
        '<p>' + esc(why) + '</p></div>' : '') +
      '<div class="ob__card"><span class="ob__k">Your pace</span>' +
        (weeks ? '<div class="ob__weeks" aria-hidden="true">' + dots + '</div>' : '') +
        '<p>' + esc(paceLine) + '</p></div>' +
      '<button type="button" class="ob__again" data-act="again">Change my answers</button>';
  }

  function draw() {
    var id = steps[at], last = id === 'plan';
    var pct = Math.round((at / (steps.length - 1)) * 100);
    body.innerHTML =
      '<div class="ob__top">' +
        '<button type="button" class="ob__icon" data-act="back" aria-label="Back"' + (at === 0 ? ' hidden' : '') + '>' + ic('back') + '</button>' +
        '<div class="ob__bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
        '<button type="button" class="ob__skip" data-act="skip">' + (edit || last ? 'Close' : 'Skip, just play') + '</button>' +
      '</div>' +
      '<div class="ob__main">' +
        '<div class="ob__gogo gogo" id="ob-gogo">' + gogoHTML(say.mood) + '</div>' +
        '<p class="ob__say" id="ob-say" aria-live="polite">' + say.line + '</p>' +
        '<div class="ob__step">' + stepHTML(id) + '</div>' +
      '</div>' +
      '<div class="ob__foot"><button type="button" class="cp__btn ob__next" data-act="' + (last ? 'start' : 'next') + '"' + (ready(id) ? '' : ' disabled') + '>' +
        (last ? 'Start my first case' : 'Next') + '</button></div>';
    var f = body.querySelector('#ob-name') || body.querySelector('#ob-q');
    if (f) { if (f.id === 'ob-q') f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
  }

  // Gogo answers: new mood, a small hop, a new line. Only these parts of the screen change.
  function react(r) {
    say = r;
    var g = document.getElementById('ob-gogo'), s = document.getElementById('ob-say');
    if (g) {
      g.innerHTML = gogoHTML(r.mood);
      if (!reduce) { g.classList.remove('is-hop'); void g.offsetWidth; g.classList.add('is-hop'); }
    }
    if (s) s.innerHTML = r.line;
    refreshNext();
  }
  function refreshNext() {
    var n = body.querySelector('.ob__next');
    if (n && n.dataset.act === 'next') n.disabled = !ready(steps[at]);
  }

  function go(to) {
    clearTimeout(timer);
    if (to < 0) return;
    if (steps[at] === 'name') save();
    buildSteps(); // answers can add or drop the date and gut-call steps
    at = Math.min(to, steps.length - 1);
    var id = steps[at];
    if (id === 'plan') { say = { mood: 'cheer', line: 'All set, ' + esc(F.firstName(A.name)) + '. Here\'s how we\'ll do it.' }; snd('hello'); }
    else if (id === 'gut') say = { mood: 'think', line: 'Quick one before we start. Don\'t overthink it.' };
    else if (id === 'name') say = F.react('name', A.name, A);
    else say = { mood: say.mood === 'oops' ? 'happy' : say.mood, line: say.line };
    draw();
  }
  function next() { if (!ready(steps[at])) return; save(); snd('pop'); go(at + 1); }

  function finish(slug) {
    clearTimeout(timer);
    seenHere = true;
    if (dlg.open) dlg.close();
    var cb = done; done = null;
    if (cb) cb(slug);
  }
  function skip() {
    var onPlan = steps[at] === 'plan', c = onPlan ? firstCase() : null;
    if (!edit && !onPlan) A.skipped = true;
    save();
    finish(c && !edit ? c.slug : null); // closing the plan still opens the case it showed
  }

  /* ── events ──────────────────────────────────────────── */
  body.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]');
    if (a) {
      var act = a.dataset.act;
      if (act === 'back') { snd('tick'); go(at - 1); }
      else if (act === 'skip') skip();
      else if (act === 'next') next();
      else if (act === 'again') { snd('tick'); go(0); }
      else if (act === 'start') { A.skipped = false; save(); var c = firstCase(); finish(c ? c.slug : null); }
      else if (act === 'nodate') {
        A.noDate = !A.noDate;
        if (A.noDate) { A.examDate = null; var d = document.getElementById('ob-date'); if (d) d.value = ''; }
        a.classList.toggle('on', A.noDate); a.setAttribute('aria-pressed', A.noDate);
        snd('tick');
        react(F.react('exam', null, A));
      }
      return;
    }
    var opt = e.target.closest('.ob__opt[data-v]');
    if (!opt) return;
    var id = steps[at], v = opt.dataset.v, Q = F.question(id);
    snd('tick');
    if (id === 'gut') {
      var c = firstCase(), o = c.gut.options.filter(function (x) { return x.v === v; })[0];
      A.gut = { slug: c.slug, pick: v };
      mark(opt);
      react({ mood: o.mood, line: esc(o.line) });
      return;
    }
    if (Q.kind === 'many') {
      var list = A[id], i = list.indexOf(v);
      if (i >= 0) list.splice(i, 1);
      else { list.push(v); if (Q.max && list.length > Q.max) list.shift(); }
      body.querySelectorAll('.ob__opt[data-v]').forEach(function (b) {
        var on = list.indexOf(b.dataset.v) >= 0;
        b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
      });
      react(F.react(id, list.slice(), A));
      return;
    }
    A[id] = v;
    mark(opt);
    react(F.react(id, v, A));
    // A single answer moves on by itself once Gogo has had his say.
    if (!reduce) { var here = at; timer = setTimeout(function () { if (at === here && dlg.open) next(); }, 900); }
  });
  function mark(opt) {
    body.querySelectorAll('.ob__opt[data-v]').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); });
    opt.classList.add('on'); opt.setAttribute('aria-checked', 'true');
  }

  body.addEventListener('input', function (e) {
    if (e.target.id === 'ob-name') {
      A.name = e.target.value.slice(0, 40);
      var r = F.react('name', A.name, A);
      if (r.line !== say.line) react(r); else refreshNext();
    }
    if (e.target.id === 'ob-date') {
      var v = e.target.value || null;
      A.examDate = v;
      if (v) {
        A.noDate = false;
        var nd = body.querySelector('[data-act="nodate"]');
        if (nd) { nd.classList.remove('on'); nd.setAttribute('aria-pressed', 'false'); }
      }
      react(v ? (dateOk(v) ? F.react('exam', v, A) : { mood: 'oops', line: 'Pick a date in the next year.' }) : F.react('exam', null, A));
    }
  });
  body.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next(); }
  });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); skip(); }); // Esc

  api.open = function (opts) {
    opts = opts || {};
    done = opts.onDone || null;
    edit = !!opts.edit;
    var prev = get() || F.clean({});
    A = { name: prev.name, age: prev.age, stage: prev.stage, goals: prev.goals.slice(), examDate: prev.examDate,
          sectors: prev.sectors.slice(), gut: prev.gut, skipped: false, noDate: edit && !prev.examDate };
    // A name from the account fills the first answer.
    var me = window.PlanigoAccount && window.PlanigoAccount.me && window.PlanigoAccount.me();
    if (!A.name && me && me.display_name && me.display_name !== 'Guest') A.name = me.display_name;
    at = 0;
    buildSteps();
    say = F.react('name', A.name, A);
    if (!dlg.open) dlg.showModal();
    snd('hello');
    draw();
  };
})();
