// Gogo's sounds. Synthesised with Web Audio, so there are no files to download.
// Every sound is one short, soft "bubble" voice, so they feel like one character, not a slot machine.
// Rules: only ever in reply to a tap, quiet, under half a second, and one switch turns them all off
// (remembered on this device).
(function () {
  var KEY = 'planigo.sound';
  var ctx = null, master = null, lastAt = -1;

  function on() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function audio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22; // quiet: a phone at full volume should still feel polite
    var comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    return ctx;
  }

  // One note of Gogo's voice: a rounded sine that slides a little in pitch, with a fast attack.
  function bubble(t, from, to, dur, vol, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // A soft, bell-like sparkle for good moments.
  function chime(t, f, dur, vol) {
    bubble(t, f, f, dur, vol, 'sine');
    bubble(t, f * 2.01, f * 2.01, dur * 0.6, vol * 0.25, 'sine');
  }

  var N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568, A4: 440, F4: 349.23, D4: 293.66 };

  var SOUNDS = {
    // picking an option: a tiny tick, barely there
    tick: function (t) { bubble(t, 720, 820, 0.06, 0.35); },
    // locking in / moving on: a soft pop
    pop: function (t) { bubble(t, 320, 640, 0.09, 0.55); },
    // the case opens: Gogo says hi ("hel-lo", up then down)
    hello: function (t) { bubble(t, N.E5, N.A5, 0.11, 0.5); bubble(t + 0.12, N.A5, N.E5 * 1.05, 0.16, 0.45); },
    // same call as Jio: a happy chirp and a little sparkle
    cheer: function (t) {
      bubble(t, N.C5, N.G5, 0.09, 0.55); bubble(t + 0.09, N.G5, N.C6, 0.12, 0.55);
      chime(t + 0.2, N.E6, 0.28, 0.18); chime(t + 0.27, N.G6, 0.3, 0.14);
    },
    // a different call: a gentle, curious "hm-mm", never a buzzer
    oops: function (t) { bubble(t, N.A4, N.A4 * 0.97, 0.14, 0.42, 'triangle'); bubble(t + 0.15, N.F4 * 1.02, N.D4 * 1.1, 0.22, 0.38, 'triangle'); },
    // case finished: a short rising arpeggio
    done: function (t) {
      [N.C5, N.E5, N.G5, N.C6].forEach(function (f, i) { chime(t + i * 0.085, f, 0.32, 0.3); });
    },
    // tapping Gogo: a random little giggle, never the same twice
    poke: function (t) {
      var base = 600 + Math.random() * 250, n = 2 + Math.floor(Math.random() * 2);
      for (var i = 0; i < n; i++) { var f = base * (1 + i * 0.18 + Math.random() * 0.06); bubble(t + i * 0.075, f * 0.8, f * 1.25, 0.08, 0.45); }
    }
  };

  function play(name) {
    if (!on() || !SOUNDS[name] || document.hidden) return;
    var c = audio(); if (!c) return;
    var now = c.currentTime;
    if (name === 'tick' && now - lastAt < 0.05) return; // no machine-gun ticks
    lastAt = now;
    try { SOUNDS[name](now + 0.01); } catch (e) {}
  }

  function paint() {
    var o = on();
    document.querySelectorAll('[data-sound-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!o));
      b.setAttribute('aria-label', o ? 'Mute sounds' : 'Turn sounds on');
      b.classList.toggle('is-muted', !o);
    });
  }
  function toggle() {
    var next = on() ? 'off' : 'on';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    paint();
    if (next === 'on') play('pop');
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-sound-toggle]')) { toggle(); return; }
    // tap any Gogo (outside buttons): a giggle and a squish
    var g = e.target.closest('.gogo');
    if (g && !e.target.closest('button, a')) {
      play('poke');
      g.classList.remove('is-poked'); void g.offsetWidth; g.classList.add('is-poked');
      g.addEventListener('animationend', function done(ev) { if (ev.target !== g) return; g.classList.remove('is-poked'); g.removeEventListener('animationend', done); });
    }
  });

  window.PlanigoSound = { play: play, paint: paint, on: on };
})();
