// Planigo demo: the full Reliance Jio case, played in the web case panel.
// Flow: cover → context (3 cards) → lesson → data → 4 decisions (pick, reason, reveal) → what happened → takeaway → profile → GD card.
(function () {
  var root = document.getElementById('case-player');
  if (!root) return;

  var CASE = {
    company: 'Reliance Jio',
    year: '2016',
    role: 'Head of Strategy',
    minutes: 12,
    context: [
      { k: 'September 2016', h: 'You run strategy at Reliance Jio.', p: 'Reliance has spent about <b>₹1.5 lakh crore</b> building a 4G-only network that reaches most of India. Launch is days away.', mood: 'wave' },
      { k: 'The market', h: 'Three big rivals already own the customer.', p: '<b>Airtel, Vodafone and Idea</b> hold most of India\'s mobile users. Data is expensive, so most people use very little of it and stick to voice calls.', mood: 'think' },
      { k: 'The catch', h: 'A great network with zero users.', p: 'Most Indians already have a SIM they trust, and many phones still run on 2G. Your job: <b>get India onto Jio</b> and, in time, get it to pay.', mood: 'happy' }
    ],
    lesson: {
      concept: 'Penetration pricing',
      video: 'assets/video/penetration-pricing-v2', // .mp4 and .jpg poster; made in video/penetration-pricing
      line:'Price very low, even free, to win users fast. Raise prices once they have made you a habit.',
      works: 'It works when serving one more user costs almost nothing and users are hard to win back once they settle in.',
      risks: 'Risks: burning cash for years, and regulators calling it predatory pricing.'
    },
    data: {
      title: 'How fast did Jio grow?',
      series: [
        { t: 'Oct 2016', v: 16, note: 'About 16 million users in the first month.' },
        { t: 'Dec 2016', v: 72, note: 'About 72 million by the end of the free Welcome Offer.' },
        { t: 'Feb 2017', v: 100, note: '100 million users in 170 days.' },
        { t: 'Dec 2017', v: 160, note: 'About 160 million, a year after charging began.' },
        { t: 'Dec 2018', v: 280, note: 'About 280 million users.' },
        { t: 'Dec 2019', v: 370, note: 'About 370 million: India\'s largest operator by users.' }
      ],
      price: [{ y: '2014', v: '₹269', s: 'per GB of mobile data' }, { y: '2018', v: '₹12', s: 'per GB of mobile data' }],
      src: 'Company announcements and TRAI data, rounded. You will see the later numbers again at the end.'
    },
    decisions: [
      {
        title: 'Launch pricing',
        when: 'Sep 2016',
        q: 'How should Jio price its launch?',
        context: 'The network has spare capacity and almost no cost for each extra user. Rivals will cut prices the moment you launch.',
        options: [
          { t: 'Match Airtel\'s prices and win on network quality', dims: { risk: 25, horizon: 40, money: 30, reach: 40 } },
          { t: 'Give data and calls free for the first months', dims: { risk: 95, horizon: 85, money: 95, reach: 90 } },
          { t: 'Price 20% under rivals from day one', dims: { risk: 55, horizon: 55, money: 55, reach: 60 } }
        ],
        real: 1,
        what: 'Jio launched on 5 September 2016 with data and calls free under a Welcome Offer, and voice calls free for life.',
        why: 'With no users, the network sat idle anyway. Free removed every reason not to try Jio, and made millions of people use mobile data for the first time.',
        concept: 'Penetration pricing',
        factors: [
          { k: ['cost', 'spare', 'capacity', 'marginal', 'idle', 'empty', 'unused'], label: 'the near-zero cost of each extra user' },
          { k: ['habit', 'try', 'trial', 'adopt', 'first', 'switch', 'users', 'acquire', 'scale', 'grow'], label: 'getting people to try Jio and mobile data' },
          { k: ['rival', 'airtel', 'vodafone', 'idea', 'compet', 'incumbent'], label: 'how the rivals would react' }
        ]
      },
      {
        title: 'When the free period ends',
        when: 'Dec 2016',
        q: 'The Welcome Offer ends on 31 December. What now?',
        context: 'Jio has about 72 million users, but has earned ₹0 from them. Many keep their old SIM as the main one and use Jio only for data.',
        options: [
          { t: 'Start charging full price from 1 January', dims: { risk: 30, horizon: 20, money: 10, reach: 40 } },
          { t: 'Extend free service for three more months, with a daily data limit', dims: { risk: 80, horizon: 90, money: 85, reach: 80 } },
          { t: 'Charge only the heaviest data users', dims: { risk: 50, horizon: 55, money: 50, reach: 60 } }
        ],
        real: 1,
        what: 'Jio extended free service to 31 March 2017 as the Happy New Year Offer, with a fair-use limit of 1 GB a day.',
        why: 'Charging early would have pushed users back to their old SIM before the habit set in. The daily limit kept network costs under control.',
        concept: 'Habit before revenue',
        factors: [
          { k: ['habit', 'sticky', 'switch', 'sim', 'dual', 'loyal', 'leave', 'churn', 'back'], label: 'the risk of users going back to their old SIM' },
          { k: ['cost', 'limit', 'cap', 'fair', 'usage', 'congest', 'load'], label: 'the cost of unlimited free usage' },
          { k: ['revenue', 'money', 'cash', 'pay', 'profit', 'earn', 'investor'], label: 'pressure to start earning' }
        ]
      },
      {
        title: 'Turning users into payers',
        when: 'Feb 2017',
        q: 'How do you get 100 million free users to pay?',
        context: 'Jio passed 100 million users in 170 days. Rivals are now cutting their own prices to stop the bleeding.',
        options: [
          { t: 'Raise prices to match the market', dims: { risk: 30, horizon: 25, money: 15, reach: 30 } },
          { t: 'Keep a free tier paid for by advertising', dims: { risk: 85, horizon: 70, money: 90, reach: 85 } },
          { t: 'A ₹99 membership, then ₹303 a month', dims: { risk: 60, horizon: 75, money: 60, reach: 75 } }
        ],
        real: 2,
        what: 'Jio launched Jio Prime: ₹99 to join, then ₹303 a month for roughly the benefits users had been getting free. About 72 million signed up by the deadline.',
        why: 'A small one-time fee filtered serious users and made them feel they had joined something. ₹303 was still well under what rivals charged for similar data.',
        concept: 'Commitment and price anchoring',
        factors: [
          { k: ['member', 'fee', 'commit', 'join', 'club', 'small', 'one-time', 'filter', 'serious'], label: 'a small commitment that filters serious users' },
          { k: ['cheap', 'lower', 'under', 'less', 'rival', 'compar', 'anchor', 'value'], label: 'staying cheaper than rivals' },
          { k: ['loyal', 'keep', 'retain', 'churn', 'stay'], label: 'keeping users from leaving' }
        ]
      },
      {
        title: 'The phones that can\'t run Jio',
        when: 'Jul 2017',
        q: 'Hundreds of millions still use 2G feature phones. How do you reach them?',
        context: 'Jio is 4G only. A large share of India, especially outside big cities, cannot afford a smartphone and so cannot use Jio at all.',
        options: [
          { t: 'Subsidise ₹2,000 smartphones with handset makers', dims: { risk: 60, horizon: 60, money: 50, reach: 70 } },
          { t: 'A 4G feature phone for a ₹1,500 refundable deposit', dims: { risk: 85, horizon: 90, money: 80, reach: 95 } },
          { t: 'Focus on smartphone users and wait for 2G to fade', dims: { risk: 15, horizon: 30, money: 30, reach: 15 } }
        ],
        real: 1,
        what: 'At its July 2017 AGM, Reliance announced the JioPhone: a 4G feature phone at an effective price of ₹0, with a ₹1,500 deposit refundable after three years.',
        why: 'Feature-phone users wanted voice and a few apps, not a smartphone. A deposit, not a price, removed the cost barrier and pulled them straight onto Jio\'s 4G network.',
        concept: 'Removing the access barrier',
        factors: [
          { k: ['2g', 'feature', 'rural', 'village', 'bharat', 'poor', 'income', 'small town'], label: 'the users still on 2G phones' },
          { k: ['afford', 'cost', 'price', 'cheap', 'subsid', 'deposit', 'free', 'barrier'], label: 'the cost of the device itself' },
          { k: ['network', 'data', '4g', 'ecosystem', 'apps', 'lock'], label: 'getting them onto Jio\'s 4G network' }
        ]
      }
    ],
    outcome: [
      { t: 'Sep 2016', p: 'Jio launches free. It becomes one of the fastest product launches India has seen.' },
      { t: 'Feb 2017', p: '<b>100 million users in 170 days.</b>' },
      { t: 'Apr 2017', p: 'Jio Prime begins. About 72 million users had paid ₹99 to join.' },
      { t: '2017 to 2018', p: 'Rivals cut prices hard. <b>Vodafone and Idea merge</b>; several smaller operators shut down or sell.' },
      { t: '2018', p: 'Mobile data in India falls to about <b>₹12 per GB</b>, from about ₹269 in 2014.' },
      { t: '2019', p: 'Jio becomes <b>India\'s largest operator</b> by users.' },
      { t: '2020', p: 'Facebook and Google invest over <b>₹77,000 crore</b> together in Jio Platforms.' }
    ],
    takeaway: {
      concept: 'Penetration pricing',
      principle: 'When each extra user costs almost nothing and users stay once they settle in, win the habit first and charge later.',
      reflection: 'Would this work for a company without Reliance\'s balance sheet? Where would you have drawn the line?'
    },
    dims: [
      { id: 'risk', name: 'Risk appetite', lo: 'Careful', hi: 'Bold' },
      { id: 'horizon', name: 'Time horizon', lo: 'This quarter', hi: 'Next decade' },
      { id: 'money', name: 'Monetisation', lo: 'Cash first', hi: 'Habit first' },
      { id: 'reach', name: 'Market reach', lo: 'Premium', hi: 'Mass market' }
    ],
    gd: {
      pro: ['100 million users in 170 days', 'Made cheap mobile data normal across India', 'Brought feature-phone users onto 4G'],
      con: ['Rivals called it predatory pricing', 'The market shrank to three private players'],
      ask: 'Is giving a product away free a fair way to compete?'
    }
  };

  var D = CASE.decisions.length;
  // screen ids in order
  var FLOW = ['cover', 'ctx', 'lesson', 'data'];
  for (var i = 0; i < D; i++) FLOW.push('dec' + i);
  FLOW.push('outcome', 'takeaway', 'profile', 'gd');

  var state;
  function reset() {
    state = { at: 0, ctx: 0, picks: [], reasons: [], locked: [], xp: 0, chart: 2, reflection: '', reasonOpen: [], saved: null, save: null, saveErr: '' };
  }
  reset();

  function ic(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function snd(name) { if (window.PlanigoSound) window.PlanigoSound.play(name); }
  function gogo(mood, cls) { return '<span class="gogo ' + (cls || '') + '">' + window.Gogo.svg(mood) + '</span>'; }
  function matched() { var m = 0; CASE.decisions.forEach(function (d, i) { if (state.picks[i] === d.real) m++; }); return m; }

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

  /* screens */
  var S = {};

  S.cover = function () {
    return '<div class="cp__cover">' +
      gogo('wave', 'cp__gogo') +
      '<p class="cp__k">Today\'s case · Free</p>' +
      '<h3 class="cp__h cp__h--xl">' + esc(CASE.company) + ', ' + CASE.year + '</h3>' +
      '<p class="cp__p">Price a 4G network nobody uses yet.</p>' +
      '<div class="cp__meta"><span class="cp__chip cp__chip--amber">' + CASE.minutes + ' min</span><span class="cp__chip">' + D + ' decisions</span><span class="cp__chip">You: ' + esc(CASE.role) + '</span></div>' +
      '</div>' +
      '<p class="cp__p">Hi, I\'m Gogo. I\'ll sit with you through this one. Ready to make Jio\'s calls?</p>' +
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
    var L = CASE.lesson;
    return '<p class="cp__k">1-minute lesson</p>' +
      '<h3 class="cp__h">' + esc(L.concept) + '</h3>' +
      '<div class="cp__video"><video controls playsinline preload="metadata" poster="' + (L.posterSrc || L.video + '.jpg') + '" aria-label="One-minute video lesson: ' + esc(L.concept) + ', with Gogo">' +
        (L.videoSrc ? '<source src="' + L.videoSrc + '" type="video/mp4">' : '') + '<source src="' + L.video + '.mp4" type="video/mp4"></video></div>' +
      '<p class="cp__p">' + esc(L.line) + '</p>' +
      '<div class="cp__card"><p class="cp__p">' + esc(L.works) + '</p></div>' +
      '<div class="cp__card cp__card--amber"><p class="cp__p">' + esc(L.risks) + '</p></div>' +
      foot(next('See the data'));
  };

  function chart() {
    var s = CASE.data.series, W = 600, H = 250, padL = 40, padB = 26, padT = 14, max = 400;
    var x = function (i) { return padL + i * ((W - padL - 8) / (s.length - 1)); };
    var y = function (v) { return padT + (H - padT - padB) * (1 - v / max); };
    var line = s.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
    var area = line + ' L' + x(s.length - 1) + ' ' + (H - padB) + ' L' + x(0) + ' ' + (H - padB) + 'Z';
    var grid = [0, 100, 200, 300, 400].map(function (v) { return '<line class="grid-l" x1="' + padL + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="ax" x="0" y="' + (y(v) + 3) + '">' + v + 'M</text>'; }).join('');
    var pts = s.map(function (p, i) {
      return '<circle class="pt' + (i === state.chart ? ' on' : '') + '" cx="' + x(i) + '" cy="' + y(p.v) + '" r="' + (i === state.chart ? 7 : 5) + '"/>' +
        '<circle class="hit" data-pt="' + i + '" cx="' + x(i) + '" cy="' + y(p.v) + '" r="16"><title>' + esc(p.t) + '</title></circle>';
    }).join('');
    var labels = s.map(function (p, i) { return (i % 2 === 0 || i === s.length - 1) ? '<text class="ax" text-anchor="middle" x="' + x(i) + '" y="' + (H - 4) + '">' + esc(p.t.replace(/ 20(\d\d)$/, ' ’$1')) + '</text>' : ''; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Jio users in millions, rising from 16 million in October 2016 to about 370 million in December 2019">' +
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
      '<div class="cp__card cp__readout" aria-live="polite"><b>' + p.v + 'M users</b><p class="cp__p">' + esc(p.t) + ': ' + esc(p.note) + '</p></div>' +
      '<div class="cp__price">' + CASE.data.price.map(function (q) { return '<div><span>' + q.y + '</span><b>' + q.v + '</b><span>' + q.s + '</span></div>'; }).join('') + '</div>' +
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
    var d = CASE.decisions[n], locked = state.locked[n], pick = state.picks[n];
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
            '<textarea id="cp-reason" class="cp__input" rows="2" maxlength="200" enterkeyhint="done" placeholder="e.g. The network is idle anyway, so…">' + esc(state.reasons[n] || '') + '</textarea>'
          : '<button type="button" class="cp__more" data-act="reason">' + ic('plus') + 'Add your reason (optional)</button>') +
        foot('<button type="button" class="cp__btn" data-act="lock"' + (pick === undefined ? ' disabled' : '') + '>Lock in my call</button>');
      return html;
    }

    var ok = pick === d.real;
    html += '<div class="cp__verdict ' + (ok ? 'cp__verdict--ok' : 'cp__verdict--no') + '">' + gogo(ok ? 'cheer' : 'oops') +
      '<div><b>' + (ok ? 'Same call as Jio!' : 'Jio went with ' + 'ABC'[d.real] + '.') + '</b><span>' + (ok ? '+15 XP · you read the situation the way they did.' : '+10 XP · your call can still be defended. Here is what Jio weighed.') + '</span></div></div>';
    html += '<div class="cp__card cp__story"><p class="cp__k">What Jio did</p><p class="cp__p">' + esc(d.what) + '</p>' +
      '<p class="cp__k">Why</p><p class="cp__p">' + esc(d.why) + '</p></div>';
    var rc = reasonCheck(d, state.reasons[n]);
    if (rc) {
      html += '<div class="cp__card"><p class="cp__k" style="margin-bottom:8px">Your reason</p><p class="cp__p" style="margin-bottom:10px">“' + esc(state.reasons[n]) + '”</p><ul class="cp__fb">';
      rc.hit.forEach(function (h) { html += '<li><i>' + ic('check') + '</i><span>You named <b>' + esc(h) + '</b></span></li>'; });
      rc.miss.slice(0, rc.hit.length ? 1 : 2).forEach(function (m) { html += '<li><i class="w">' + ic('alert') + '</i><span>Jio also weighed <b>' + esc(m) + '</b></span></li>'; });
      html += '</ul></div>';
    }
    html += '<div class="cp__meta"><span class="cp__chip cp__chip--amber">Concept: ' + esc(d.concept) + '</span></div>';
    html += foot(next(n < D - 1 ? 'Next decision' : 'See what happened'));
    return html;
  }
  for (var k = 0; k < D; k++) (function (n) { S['dec' + n] = function () { return decision(n); }; })(k);

  S.outcome = function () {
    return '<p class="cp__k">What happened next</p>' +
      '<h3 class="cp__h">Free broke the market open.</h3>' +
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
      return '<div class="dim"><div class="dim__l"><span>' + dm.lo + '</span><b>' + dm.name + '</b><span>' + dm.hi + '</span></div><div class="dim__bar"><i style="--v:' + P.v[dm.id] + '%"></i></div></div>';
    }).join('');
    return '<div class="cp__cover">' + gogo('cool', 'cp__gogo') +
      '<p class="cp__k">Your decision profile</p><h3 class="cp__h cp__h--xl">' + P.name + '</h3><p class="cp__p">' + P.blurb + '</p></div>' +
      '<div class="cp__score"><div><b>' + m + '/' + D + '</b><span>Calls matched</span></div><div><b>' + state.xp + '</b><span>XP earned</span></div>' + streakCell() + '</div>' +
      '<div class="cp__card cp__dims">' + dims + '</div>' +
      foot(next('Get my GD card'));
  };

  S.gd = function () {
    var P = profile(), m = matched(), g = CASE.gd;
    var li = g.pro.map(function (p) { return '<li><i>' + ic('plus') + '</i><span>' + esc(p) + '</span></li>'; }).join('') +
      g.con.map(function (p) { return '<li><i class="r">' + ic('minus') + '</i><span>' + esc(p) + '</span></li>'; }).join('') +
      '<li><i class="q">' + ic('help') + '</i><span>Panel may ask: <b>' + esc(g.ask) + '</b></span></li>';
    return '<p class="cp__k">Case complete</p>' +
      '<h3 class="cp__h">Your GD card is ready.</h3>' +
      '<div class="cp__gd"><div class="cp__gd__h"><b>GD card · Reliance Jio</b><span class="cp__chip cp__chip--amber">Penetration pricing</span></div><ul class="cp__fb">' + li + '</ul></div>' +
      '<div class="cp__share"><small>Planigo · Reliance Jio, 2016</small><b>I made Jio\'s call ' + m + ' of ' + D + ' times.</b><span>Profile: ' + P.name + '</span></div>' +
      saveLine() +
      '<p class="cp__src">Sources: Reliance Industries announcements and AGMs (2016 to 2017), TRAI subscriber data, news reports.</p>' +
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
    var P = profile();
    state.saved = 'saving';
    A.saveResult({
      slug: 'jio-2016',
      picks: state.picks.slice(0, D),
      reasons: CASE.decisions.map(function (_, i) { return state.reasons[i] || ''; }),
      reflection: state.reflection,
      matched: matched(),
      xp: state.xp,
      profileName: P.name,
      dims: P.v
    }).then(applySave);
  }
  // A guest who finished, then logged in: auth.js saves the waiting result and tells us.
  document.addEventListener('planigo:saved', function (e) { if (state.saved === 'guest') applySave(e.detail); });

  // The case and its lesson video come from Supabase (get_case + the "media" bucket).
  // The copy above is the backup for when Supabase can't be reached.
  function loadFromSupabase() {
    var A = window.PlanigoAccount;
    if (!A || !A.client) return;
    A.client.rpc('get_case', { p_slug: 'jio-2016' }).then(function (r) {
      var c = r.data && r.data.content;
      if (r.error || !c || !c.decisions || c.decisions.length !== D) return;
      var media = A.client.storage.from('media');
      var video = r.data.lesson_video && media.getPublicUrl(r.data.lesson_video).data.publicUrl;
      var poster = r.data.lesson_poster && media.getPublicUrl(r.data.lesson_poster).data.publicUrl;
      // Use the uploaded video only once it is really in the bucket.
      (video ? fetch(video, { method: 'HEAD' }).then(function (h) { return h.ok; }, function () { return false; }) : Promise.resolve(false)).then(function (has) {
        if (has) { c.lesson.videoSrc = video; c.lesson.posterSrc = poster; }
        c.lesson.video = CASE.lesson.video; // the site's own copy always comes from the code, never an old saved path
        CASE = c;
        if (state.at === 0) render(false);
      });
    });
  }
  loadFromSupabase();

  var rail = document.getElementById('case-rail');
  function label(id) {
    if (id.indexOf('dec') === 0) { var n = Number(id.slice(3)); return 'Decision ' + (n + 1) + ': ' + CASE.decisions[n].title; }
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
    root.innerHTML = bar() + S[id]();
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

  root.addEventListener('click', function (e) {
    var id = FLOW[state.at];
    // Playing happens full screen: any move in the inline panel opens it first.
    if (!isOpen() && e.target.closest('[data-act="next"], [data-act="lock"], [data-opt], [data-pt]')) openCase();
    var pt = e.target.closest('[data-pt]');
    if (pt && id === 'data') { state.chart = Number(pt.dataset.pt); snd('tick'); render(false); return; }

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
    if (a === 'lock') {
      var d = Number(id.slice(3));
      if (state.picks[d] === undefined) return;
      state.locked[d] = true;
      var hit = state.picks[d] === CASE.decisions[d].real;
      state.xp += hit ? 15 : 10;
      render(false);
      var v = root.querySelector('.cp__verdict');
      if (v) { var vt = v.getBoundingClientRect().top; if (vt > innerHeight * 0.55) (isOpen() ? root : window).scrollBy({ top: vt - 160, behavior: smooth() }); }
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
      var line = 'I made the same call as Reliance Jio ' + matched() + ' of ' + D + ' times on Planigo. My profile: ' + profile().name + '. Can you beat it?';
      var note = root.querySelector('[data-copied]');
      var done = function () { if (note) note.textContent = 'Copied. Paste it in WhatsApp.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(done, function () { if (note) note.textContent = line; });
      else if (note) note.textContent = line;
    }
  });

  /* full-screen mode: the case takes the whole screen, with nothing else to look at.
     The page underneath stays where it was. Back (phones) and Esc close it. */
  var panel = document.getElementById('case-panel');
  var HASH = '#case';
  function isOpen() { return document.body.classList.contains('case-open'); }
  function openCase(fromHistory) {
    if (isOpen() || !panel) return;
    if (!fromHistory) snd('hello');
    lastFocus = document.activeElement;
    document.body.classList.add('case-open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', CASE.company + ' case');
    if (!fromHistory && location.hash !== HASH) history.pushState({ planigoCase: true }, '', HASH);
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
    else { shut(); if (location.hash === HASH) history.replaceState(null, '', location.pathname + location.search); }
  }
  window.addEventListener('popstate', function () { if (location.hash === HASH) openCase(true); else shut(); });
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

  render(false);
  if (location.hash === HASH) openCase(true); // a shared link: closing it stays on this page
})();
