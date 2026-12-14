// Planigo accounts: log in, sign up, password reset and the account panel, on Supabase.
// Exposes window.PlanigoAccount for case.js. If Supabase can't load, the site still works
// and the case simply isn't saved.
(function () {
  var cfg = window.PLANIGO_SUPABASE, lib = window.supabase;
  var dlg = document.getElementById('acct'), body = document.getElementById('acct-body');
  var navBtns = document.querySelectorAll('[data-account]');
  if (!cfg || !lib || !lib.createClient || !dlg) {
    navBtns.forEach(function (b) { b.hidden = true; });
    return;
  }

  var sb = lib.createClient(cfg.url, cfg.anonKey);
  var PENDING = 'planigo.pending', SETPASS = 'planigo.setpass';
  var session = null, me = null, view = 'signin', note = '', checkText = '';
  var here = location.origin + location.pathname;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function gogo(mood) { return window.Gogo ? '<span class="gogo acct__gogo">' + window.Gogo.svg(mood) + '</span>' : ''; }
  function initials(name) { return (String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('') || '?').toUpperCase(); }
  function firstName() { return me && me.display_name ? me.display_name.trim().split(/\s+/)[0] : 'Account'; }
  function fire(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }

  // Supabase's English errors, said the way the rest of the site talks.
  function friendly(m) {
    m = String(m || 'Something went wrong. Try again.');
    if (/invalid login credentials/i.test(m)) return 'That email and password don\'t match.';
    if (/email not confirmed/i.test(m)) return 'Confirm your email first: the link is in your inbox.';
    if (/already registered|already been registered/i.test(m)) return 'There\'s already an account with this email. Log in instead.';
    if (/password should be at least/i.test(m)) return 'Use at least 8 characters for your password.';
    if (/rate limit|too many/i.test(m)) return 'Too many tries. Wait a minute and try again.';
    if (/failed to fetch|network/i.test(m)) return 'Can\'t reach Planigo. Check your connection.';
    return m;
  }

  /* ── nav ─────────────────────────────────────────────── */
  function guest() { return !!(session && session.user && session.user.is_anonymous); }
  function paintNav() {
    navBtns.forEach(function (b) {
      if (guest()) {
        b.innerHTML = '<span class="acct-av" aria-hidden="true">G</span><span>Guest</span>';
        b.setAttribute('aria-label', 'Playing as a guest: save your progress');
        b.classList.add('is-in');
      } else if (session) {
        b.innerHTML = av(me && me.avatar_path, me && me.display_name) + '<span>' + esc(firstName()) + '</span>';
        b.setAttribute('aria-label', 'Your account');
        b.classList.add('is-in');
      } else {
        b.textContent = 'Log in';
        b.removeAttribute('aria-label');
        b.classList.remove('is-in');
      }
    });
  }

  /* ── views ───────────────────────────────────────────── */
  function head(title, sub, mood) {
    return '<div class="acct__head">' + gogo(mood) + '<div><h2 id="acct-h">' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>';
  }
  function field(name, label, type, auto, extra) {
    return '<label class="acct__f"><span>' + label + '</span><input name="' + name + '" type="' + type + '" autocomplete="' + auto + '" required' + (extra || '') + '></label>';
  }
  function msg() { return '<p class="acct__msg" role="alert">' + esc(note) + '</p>'; }
  function swap(viewName, text) { return '<button type="button" class="acct__swap" data-view="' + viewName + '">' + text + '</button>'; }

  var V = {};
  V.signin = function () {
    return head('Welcome back', 'Log in to keep your streak and GD cards.', 'wave') +
      '<form data-form="signin" novalidate>' +
        field('email', 'Email', 'email', 'email') +
        field('password', 'Password', 'password', 'current-password') +
        msg() + '<button class="cp__btn acct__go" type="submit">Log in</button></form>' +
      '<p class="acct__alt">' + swap('forgot', 'Forgot password?') + swap('signup', 'New here? Create an account') + '</p>' +
      (guest() ? '<p class="acct__small">Logging in to another account leaves this guest\'s progress behind. To keep it, create an account instead.</p>' : '');
  };
  V.signup = function () {
    // A guest already has an account in the database; adding an email and password keeps all of it.
    // With "Confirm email" off in Supabase this finishes at once; with it on, a link comes first.
    if (guest()) return head('Keep your progress', 'Add your email and your guest XP, streak and GD cards become your account.', 'happy') +
      '<form data-form="upgrade" novalidate>' +
        field('name', 'Your name', 'text', 'name', ' maxlength="40"') +
        field('email', 'Email', 'email', 'email') +
        field('password', 'Password (8 or more characters)', 'password', 'new-password', ' minlength="8"') +
        msg() + '<button class="cp__btn acct__go" type="submit">Create account</button></form>' +
      '<p class="acct__small">By continuing you agree to the <a class="acct__lnk" href="terms.html" target="_blank">Terms</a> and <a class="acct__lnk" href="privacy.html" target="_blank">Privacy policy</a>.</p>' +
      '<p class="acct__alt">' + swap('signin', 'Already have an account? Log in') + '</p>';
    return head('Save your progress', 'Free. Your streak, XP and GD cards stay with you on any device.', 'happy') +
      '<form data-form="signup" novalidate>' +
        field('name', 'Your name', 'text', 'name', ' maxlength="40"') +
        field('email', 'Email', 'email', 'email') +
        field('password', 'Password (8 or more characters)', 'password', 'new-password', ' minlength="8"') +
        msg() + '<button class="cp__btn acct__go" type="submit">Create account</button></form>' +
      '<p class="acct__small">By continuing you agree to the <a class="acct__lnk" href="terms.html" target="_blank">Terms</a> and <a class="acct__lnk" href="privacy.html" target="_blank">Privacy policy</a>.</p>' +
      '<p class="acct__alt">' + swap('signin', 'Already have an account? Log in') + '</p>';
  };
  V.forgot = function () {
    return head('Reset your password', 'We\'ll email you a link to set a new one.', 'think') +
      '<form data-form="forgot" novalidate>' + field('email', 'Email', 'email', 'email') +
        msg() + '<button class="cp__btn acct__go" type="submit">Send reset link</button></form>' +
      '<p class="acct__alt">' + swap('signin', 'Back to log in') + '</p>';
  };
  V.check = function () {
    return head('Check your email', esc(checkText), 'cheer') +
      '<p class="acct__small">No email after a few minutes? Look in spam, or ' + swap('signup', 'try again') + '.</p>';
  };
  V.newpass = function () {
    var fresh = localStorage.getItem(SETPASS);
    return head(fresh ? 'Email confirmed' : 'Set a new password', fresh ? 'Your guest progress is now your account. Choose a password to log in next time.' : 'You\'re in. Choose a password for next time.', fresh ? 'cheer' : 'think') +
      '<form data-form="newpass" novalidate>' + field('password', 'New password (8 or more characters)', 'password', 'new-password', ' minlength="8"') +
        msg() + '<button class="cp__btn acct__go" type="submit">Save password</button></form>';
  };

  var league = null, cards = null;

  /* ── profile photos (private "avatars" bucket; photo.js does the image work) ── */
  var urls = {};            // storage path → signed link (good for an hour)
  var crop = null;          // the photo being cropped: { img, src, w, h, p }
  var CROP = 260;           // the crop frame, in CSS px
  function av(path, name, cls) {
    var u = path && urls[path];
    return '<span class="acct-av' + (cls ? ' ' + cls : '') + (u ? ' acct-av--img' : '') + '" aria-hidden="true">' +
      (u ? '<img src="' + esc(u) + '" alt="" loading="lazy" decoding="async">' : esc(initials(name))) + '</span>';
  }
  // Ask Supabase for links to the photos we may see. The bucket's rules decide which those are.
  function sign(paths) {
    var need = paths.filter(function (p, i) { return p && !urls[p] && paths.indexOf(p) === i; });
    if (!need.length) return;
    sb.storage.from('avatars').createSignedUrls(need, 3600).then(function (r) {
      (r.data || []).forEach(function (x) { if (x.signedUrl && x.path) urls[x.path] = x.signedUrl; });
      paintNav();
      if (dlg.open && view === 'account') draw(false);
    });
  }
  function photoRow() {
    if (guest()) return '<p class="acct__small acct__photo-note">Create a free account to add a profile photo.</p>';
    var has = !!me.avatar_path;
    return '<div class="acct__photo">' + av(me.avatar_path, me.display_name, 'acct-av--lg') +
      '<div class="acct__photo-b"><label class="acct__swap acct__file">' + (has ? 'Change photo' : 'Add a photo') +
        '<input type="file" accept="image/*" data-act="pick-photo" class="sr-only"></label>' +
        (has ? '<button type="button" class="acct__swap acct__swap--dim" data-act="remove-photo">Remove</button>' : '') +
        '<span class="acct__small">Only you and your league friends see it.</span></div></div>';
  }
  V.photo = function () {
    if (!crop) return V.account();
    var p = crop.p, z = p.scale / (CROP / Math.min(crop.w, crop.h));
    return head('Fit your photo', 'Drag to move it, zoom to fill the circle.', 'cool') +
      '<div class="acct__crop" style="--crop:' + CROP + 'px" data-crop tabindex="0" aria-label="Photo. Arrow keys move it, plus and minus zoom.">' +
        '<img src="' + esc(crop.src) + '" alt="" draggable="false" style="width:' + (crop.w * p.scale) + 'px;height:' + (crop.h * p.scale) + 'px;transform:translate(' + p.ox + 'px,' + p.oy + 'px)">' +
      '</div>' +
      '<div class="acct__zoom"><button type="button" class="ob__icon" data-act="zoom-out" aria-label="Zoom out">' + ic('minus') + '</button>' +
        '<input type="range" min="1" max="' + window.PlanigoPhoto.MAX_ZOOM + '" step="0.01" value="' + z.toFixed(2) + '" data-act="zoom" aria-label="Zoom">' +
        '<button type="button" class="ob__icon" data-act="zoom-in" aria-label="Zoom in">' + ic('plus') + '</button></div>' +
      msg() +
      '<div class="acct__row acct__row--end"><button type="button" class="cp__btn cp__btn--ghost" data-act="crop-cancel">Cancel</button>' +
        '<button type="button" class="cp__btn" data-act="crop-save">Save photo</button></div>';
  };
  // Move the picture without redrawing the whole view (drag and zoom fire many times a second).
  function placeCrop() {
    var img = body.querySelector('[data-crop] img'), p = crop.p;
    if (!img) return;
    img.style.width = crop.w * p.scale + 'px'; img.style.height = crop.h * p.scale + 'px';
    img.style.transform = 'translate(' + p.ox + 'px,' + p.oy + 'px)';
    var r = body.querySelector('[data-act="zoom"]');
    if (r) r.value = zoomNow().toFixed(2);
  }
  function zoomNow() { return crop.p.scale / (CROP / Math.min(crop.w, crop.h)); }
  function zoomTo(z) { crop.p = window.PlanigoPhoto.zoomAt(crop.w, crop.h, CROP, crop.p, z); placeCrop(); }
  function endCrop() { if (crop && crop.src) URL.revokeObjectURL(crop.src); crop = null; }
  function pickPhoto(file) {
    var P = window.PlanigoPhoto, bad = P.checkFile(file);
    if (bad) { note = bad; return draw(false); }
    P.load(file).then(function (img) {
      endCrop();
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      crop = { img: img, src: URL.createObjectURL(file), w: w, h: h, p: P.place(w, h, CROP, 1) };
      show('photo');
    }, function (e) { note = e.message; draw(false); });
  }
  function savePhoto(btn) {
    var P = window.PlanigoPhoto, uid = session.user.id, old = me.avatar_path;
    btn.disabled = true; btn.textContent = 'Saving…';
    P.render(crop.img, P.source(CROP, crop.p)).then(function (out) {
      var path = P.pathFor(uid, Date.now(), out.type);
      return sb.storage.from('avatars').upload(path, out.blob, { contentType: out.type, cacheControl: '3600', upsert: false }).then(function (u) {
        if (u.error) throw u.error;
        return sb.rpc('set_avatar', { p_path: path }).then(function (r) {
          if (r.error) { sb.storage.from('avatars').remove([path]); throw r.error; }
          if (old && old !== path) sb.storage.from('avatars').remove([old]);
          urls[path] = URL.createObjectURL(out.blob); // show it at once; a signed link replaces it next visit
          me.avatar_path = path;
          endCrop(); paintNav(); show('account');
        });
      });
    }).catch(function (e) {
      btn.disabled = false; btn.textContent = 'Save photo';
      note = friendly(e && e.message);
      var m = body.querySelector('.acct__msg'); if (m) m.textContent = note;
    });
  }
  function removePhoto() {
    var old = me.avatar_path;
    sb.rpc('set_avatar', { p_path: null }).then(function (r) {
      if (r.error) { note = friendly(r.error.message); return draw(false); }
      if (old) sb.storage.from('avatars').remove([old]);
      me.avatar_path = null; paintNav(); draw(false);
    });
  }
  // "Your profile": the onboarding answers (onboard.js), with a way back into the questions.
  function aboutSection() {
    var A = window.PlanigoAbout && window.PlanigoAbout.get(), F = window.PlanigoFit;
    if (!F || !window.PlanigoAbout) return '';
    var btn = '<button type="button" class="acct__swap" data-act="about">' + (A && A.stage ? 'Change my answers' : 'Tell Gogo about you (1 min)') + '</button>';
    if (!A || !A.stage) return '<div class="acct__guest"><p>Answer a few quick questions and Gogo picks and frames cases for you.</p>' + btn + '</div>';
    var p = F.pace(A.examDate, F.todayISO(), (window.PLANIGO_CASES || []).length, 0);
    return '<section class="acct__sec" aria-labelledby="acct-ab"><h3 id="acct-ab">Your profile</h3>' +
      '<p class="acct__small">' + esc(A.name || 'No name yet') + ' · ' + esc(F.stageShort(A.stage)) + (p ? ' · ' + esc(p.label) : '') + '</p>' + btn + '</section>';
  }
  V.account = function () {
    if (!me) return head('Your account', 'Loading…', 'happy');
    var plan = me.plan === 'free' ? 'Free plan' :
      (me.plan === 'pro' ? 'Pro' : 'Season pass') + (me.plan_expires_at ? ' until ' + new Date(me.plan_expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
    var g = guest();
    var html = head(g ? 'Playing as a guest' : esc(me.display_name || 'Your account'),
        g ? 'Your progress is saved on this browser\'s guest account.' : esc(plan) + ' · ' + esc(session.user.email), me.streak ? 'cool' : 'happy') +
      photoRow() +
      '<div class="cp__score acct__stats">' +
        '<div><b>' + me.streak + '</b><span>Day streak' + (me.played_today ? ', today done' : '') + '</span></div>' +
        '<div><b>' + me.xp + '</b><span>Total XP</span></div>' +
        '<div><b>' + me.freezes + '</b><span>Streak ' + (me.freezes === 1 ? 'freeze' : 'freezes') + '</span></div>' +
      '</div>';

    html += aboutSection();

    if (g) html += '<div class="acct__guest"><p>Create a free account to keep this on any device and join your batch\'s league. Nothing you\'ve done is lost.</p>' +
      '<button type="button" class="cp__btn acct__go" data-view="signup">Create a free account</button></div>';

    if (!g) {
    html += '<section class="acct__sec" aria-labelledby="acct-lg"><h3 id="acct-lg">This week\'s league</h3>';
    if (!league) html += '<p class="acct__small">Loading…</p>';
    else {
      html += '<ol class="acct__lg">' + league.map(function (r, i) {
        return '<li class="' + (r.is_me ? 'is-me' : '') + '"><span class="acct__rank">' + (i + 1) + '</span>' + av(r.avatar_path, r.display_name) + '<span class="acct__nm">' + esc(r.display_name || 'Player') + (r.is_me ? ' (you)' : '') + '</span><b>' + r.weekly_xp + ' XP</b></li>';
      }).join('') + '</ol>';
      if (league.length < 2) html += '<p class="acct__small">Just you so far. Send your code to your batch; the table resets every Monday.</p>';
    }
    html += '<div class="acct__code"><span>Your friend code</span><b>' + esc(me.friend_code) + '</b><button type="button" class="acct__swap" data-act="copy-code">Copy</button></div>' +
      '<form data-form="friend" class="acct__row" novalidate><label class="acct__f acct__f--grow"><span>Add a friend by their code</span><input name="code" type="text" autocomplete="off" maxlength="8" spellcheck="false" required placeholder="e.g. 4F9A21C3"></label><button class="cp__btn cp__btn--ghost" type="submit">Add</button></form>' +
      (view === 'account' && note ? msg() : '') + '</section>';
    }

    html += '<section class="acct__sec" aria-labelledby="acct-gd"><h3 id="acct-gd">Your GD cards</h3>';
    if (!cards) html += '<p class="acct__small">Loading…</p>';
    else if (!cards.length) html += '<p class="acct__small">Finish a case and its GD card is saved here to revise.</p>';
    else html += '<ul class="acct__cards">' + cards.map(function (c) {
      var cs = c.cases || {};
      return '<li><div><b>' + esc(cs.company) + ', ' + esc(cs.year) + '</b><span>' + c.matched + ' of ' + esc(cs.decisions) + ' calls matched' + (c.profile_name ? ' · ' + esc(c.profile_name) : '') + '</span>' +
        (c.reflection ? '<p>“' + esc(c.reflection) + '”</p>' : '') + '</div><small>' + new Date(c.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</small></li>';
    }).join('') + '</ul>';
    html += '</section>';

    if (me.plan === 'free') html += '<section class="acct__sec"><h3>Pro</h3><p class="acct__small">Pro opens all 30 cases and your full decision profile. Checkout opens soon; today\'s case stays free.</p></section>';

    if (!g) html += '<section class="acct__sec"><form data-form="name" class="acct__row" novalidate><label class="acct__f acct__f--grow"><span>Name shown in the league</span><input name="name" type="text" maxlength="40" autocomplete="name" required value="' + esc(me.display_name) + '"></label><button class="cp__btn cp__btn--ghost" type="submit">Save</button></form></section>' +
      '<button type="button" class="cp__btn cp__btn--ghost acct__out" data-act="logout">Log out</button>';
    return html;
  };

  function draw(focus) {
    body.innerHTML = '<button type="button" class="acct__x" data-act="close" aria-label="Close">' + ic('x') + '</button>' + V[view]();
    if (focus) { var f = body.querySelector('input'); if (f && view !== 'account') f.focus(); }
  }
  function show(v, keepNote) {
    view = v; if (!keepNote) note = '';
    draw(true);
    if (v === 'account') loadAccount();
  }
  function open(v) {
    if (!dlg.open) dlg.showModal(); // open first, or the dialog moves focus to the close button
    show(v || (session ? 'account' : 'signin'));
  }

  /* ── data ────────────────────────────────────────────── */
  function loadMe() {
    return sb.rpc('me').then(function (r) {
      if (r.error) return;
      me = r.data; paintNav(); fire('planigo:me', me);
      if (me && me.avatar_path) sign([me.avatar_path]);
      syncAbout();
      if (dlg.open && view === 'account') draw(false);
    });
  }
  // The newer of this browser's answers and the account's wins; the other side is brought up to date.
  var aboutTimer = 0;
  function saveAbout(a) {
    if (!session || !a) return Promise.resolve();
    clearTimeout(aboutTimer); // one save per pause, not one per tap
    return new Promise(function (done) {
      aboutTimer = setTimeout(function () { sb.rpc('save_about', { p: a }).then(function () { done(); }, function () { done(); }); }, 600);
    });
  }
  function syncAbout() {
    var P = window.PlanigoAbout, F = window.PlanigoFit;
    if (!P || !F || !me) return;
    var local = P.get(), remote = F.clean(me.about), way = F.syncWay(local, remote);
    if (way === 'push') saveAbout(local);
    if (way === 'pull') { try { localStorage.setItem('planigo.about', JSON.stringify(remote)); } catch (e) {} }
  }

  function loadAccount() {
    league = null; cards = null;
    sb.rpc('league').then(function (r) { league = r.data || []; sign(league.map(function (x) { return x.avatar_path; })); if (view === 'account' && dlg.open) draw(false); });
    sb.from('case_plays').select('case_slug, matched, profile_name, reflection, completed_at, cases(company, year, decisions)')
      .order('completed_at', { ascending: false }).limit(50)
      .then(function (r) {
        var seen = {};
        cards = (r.data || []).filter(function (c) { if (seen[c.case_slug]) return false; seen[c.case_slug] = 1; return true; });
        if (view === 'account' && dlg.open) draw(false);
      });
    loadMe();
  }

  function rpcSave(r) {
    return sb.rpc('complete_case', {
      p_case: r.slug, p_picks: r.picks, p_reasons: r.reasons, p_reflection: r.reflection || '',
      p_matched: r.matched, p_xp: r.xp, p_profile_name: r.profileName, p_dims: r.dims
    }).then(function (res) {
      if (res.error) return { status: 'error', message: friendly(res.error.message) };
      loadMe();
      return { status: 'saved', data: res.data, guest: guest() };
    }, function (e) { return { status: 'error', message: friendly(e && e.message) }; });
  }

  // A guest's finished case waits here until they log in (kept for two days at most).
  var flushing = null;
  function flushPending() {
    if (flushing) return flushing;
    var raw = localStorage.getItem(PENDING);
    if (!raw) return Promise.resolve(false);
    var p; try { p = JSON.parse(raw); } catch (e) { p = null; }
    if (!p || Date.now() - p.at > 2 * 864e5) { localStorage.removeItem(PENDING); return Promise.resolve(false); }
    flushing = rpcSave(p.result).then(function (res) {
      if (res.status === 'saved') localStorage.removeItem(PENDING);
      flushing = null;
      fire('planigo:saved', res);
      return true;
    });
    return flushing;
  }

  /* ── events ──────────────────────────────────────────── */
  function busy(form, on) {
    var b = form.querySelector('[type="submit"]');
    if (!b) return;
    if (on) { b.dataset.label = b.textContent; b.textContent = 'One moment…'; b.disabled = true; }
    else { b.textContent = b.dataset.label || b.textContent; b.disabled = false; }
  }
  function fail(form, m) { busy(form, false); note = friendly(m); var el = form.querySelector('.acct__msg') || body.querySelector('.acct__msg'); if (el) el.textContent = note; else draw(false); }

  body.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, kind = f.dataset.form, val = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
    var email = val('email'), pass = f.elements.password ? f.elements.password.value : '';
    if (f.elements.email && !/^\S+@\S+\.\S+$/.test(email)) return fail(f, 'Enter a valid email address.');
    if ((kind === 'signup' || kind === 'upgrade' || kind === 'newpass') && pass.length < 8) return fail(f, 'Use at least 8 characters for your password.');
    if (kind === 'signin' && !pass) return fail(f, 'Enter your password.');
    if ((kind === 'signup' || kind === 'upgrade') && !val('name')) return fail(f, 'Tell us your name; it shows in the league.');
    busy(f, true);

    if (kind === 'signin') {
      sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
        if (r.error) return fail(f, r.error.message);
        afterLogin();
      });
    } else if (kind === 'signup') {
      sb.auth.signUp({ email: email, password: pass, options: { data: { display_name: val('name') }, emailRedirectTo: here } }).then(function (r) {
        if (r.error) return fail(f, r.error.message);
        if (r.data.session) return afterLogin();
        checkText = 'We sent a link to ' + email + '. Open it on this device to finish signing up' + (localStorage.getItem(PENDING) ? ' and save the case you just played.' : '.');
        show('check');
      });
    } else if (kind === 'upgrade') {
      var name = val('name');
      sb.auth.updateUser({ email: email, data: { display_name: name } }, { emailRedirectTo: here }).then(function (r) {
        if (r.error) return fail(f, r.error.message);
        sb.from('profiles').update({ display_name: name }).eq('id', session.user.id).then(function () { loadMe(); });
        var u = r.data && r.data.user;
        if (u && u.email && u.email.toLowerCase() === email.toLowerCase()) {
          // No confirmation needed: the email is already on the account, so set the password now.
          return sb.auth.updateUser({ password: pass }).then(function (p) {
            if (p.error) return fail(f, p.error.message);
            show('account');
          });
        }
        localStorage.setItem(SETPASS, '1');
        checkText = 'We sent a link to ' + email + '. Open it on this device, then choose a password. Your guest progress stays with you.';
        show('check');
      });
    } else if (kind === 'forgot') {
      sb.auth.resetPasswordForEmail(email, { redirectTo: here }).then(function (r) {
        if (r.error) return fail(f, r.error.message);
        checkText = 'If there\'s an account for ' + email + ', a reset link is on its way.';
        show('check');
      });
    } else if (kind === 'newpass') {
      sb.auth.updateUser({ password: pass }).then(function (r) {
        if (r.error) return fail(f, r.error.message);
        localStorage.removeItem(SETPASS);
        show('account');
      });
    } else if (kind === 'friend') {
      sb.rpc('add_friend', { p_code: val('code') }).then(function (r) {
        if (r.error) { busy(f, false); note = friendly(r.error.message); return draw(false); }
        note = (r.data || 'Your friend') + ' is in your league now.';
        loadAccount(); draw(false);
      });
    } else if (kind === 'name') {
      var name = val('name');
      if (!name) return fail(f, 'Your name can\'t be empty.');
      sb.from('profiles').update({ display_name: name }).eq('id', session.user.id).then(function (r) {
        busy(f, false);
        if (r.error) { note = friendly(r.error.message); return draw(false); }
        loadAccount();
      });
    }
  });

  // The auth listener saves any waiting case; here we only decide what the person sees next.
  function afterLogin() {
    if (localStorage.getItem(PENDING)) dlg.close(); else show('account');
  }

  body.addEventListener('change', function (e) {
    if (e.target.dataset.act === 'pick-photo' && e.target.files && e.target.files[0]) pickPhoto(e.target.files[0]);
  });
  body.addEventListener('input', function (e) {
    if (e.target.dataset.act === 'zoom' && crop) zoomTo(Number(e.target.value));
  });
  // Drag to move; two fingers to pinch; the mouse wheel zooms; arrow keys and +/- for keyboards.
  var pts = {}, pinch = 0;
  function nPts() { return Object.keys(pts).length; }
  function gap() { var k = Object.keys(pts); return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); }
  body.addEventListener('pointerdown', function (e) {
    var f = crop && e.target.closest('[data-crop]');
    if (!f) return;
    f.setPointerCapture(e.pointerId);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (nPts() === 2) pinch = gap();
  });
  body.addEventListener('pointermove', function (e) {
    if (!crop || !pts[e.pointerId]) return;
    var last = pts[e.pointerId];
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (nPts() === 1) {
      crop.p = window.PlanigoPhoto.clamp(crop.w, crop.h, CROP, zoomNow(), crop.p.ox + e.clientX - last.x, crop.p.oy + e.clientY - last.y);
      placeCrop();
    } else {
      var g = gap();
      if (pinch) zoomTo(zoomNow() * g / pinch);
      pinch = g;
    }
  });
  function lift(e) { delete pts[e.pointerId]; if (nPts() < 2) pinch = 0; }
  body.addEventListener('pointerup', lift);
  body.addEventListener('pointercancel', lift);
  body.addEventListener('wheel', function (e) {
    if (!crop || !e.target.closest('[data-crop]')) return;
    e.preventDefault();
    zoomTo(zoomNow() * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  }, { passive: false });
  body.addEventListener('keydown', function (e) {
    if (!crop || !e.target.closest('[data-crop]')) return;
    var d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (d) { e.preventDefault(); crop.p = window.PlanigoPhoto.clamp(crop.w, crop.h, CROP, zoomNow(), crop.p.ox + d[0], crop.p.oy + d[1]); placeCrop(); }
    if (e.key === '+' || e.key === '=') zoomTo(zoomNow() + 0.25);
    if (e.key === '-') zoomTo(zoomNow() - 0.25);
  });

  body.addEventListener('click', function (e) {
    var v = e.target.closest('[data-view]');
    if (v) { show(v.dataset.view); return; }
    var a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'close') dlg.close();
    if (a.dataset.act === 'remove-photo') removePhoto();
    if (a.dataset.act === 'crop-cancel') { endCrop(); show('account'); }
    if (a.dataset.act === 'crop-save' && crop) savePhoto(a);
    if (a.dataset.act === 'zoom-in' && crop) zoomTo(zoomNow() + 0.25);
    if (a.dataset.act === 'zoom-out' && crop) zoomTo(zoomNow() - 0.25);
    if (a.dataset.act === 'about' && window.PlanigoAbout) {
      dlg.close();
      window.PlanigoAbout.open({ edit: true, onDone: function (slug) { if (slug && window.PlanigoCase) { window.PlanigoCase.pick(slug); window.PlanigoCase.open(); } } });
    }
    if (a.dataset.act === 'logout') sb.auth.signOut().then(function () { dlg.close(); });
    if (a.dataset.act === 'copy-code' && me) {
      var line = 'Add me on Planigo: my friend code is ' + me.friend_code + '. ' + here;
      if (navigator.clipboard) navigator.clipboard.writeText(line).then(function () { a.textContent = 'Copied'; });
    }
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // backdrop
  dlg.addEventListener('close', function () { endCrop(); });
  navBtns.forEach(function (b) { b.addEventListener('click', function () { open(); }); });

  sb.auth.onAuthStateChange(function (event, s) {
    session = s;
    paintNav();
    fire('planigo:auth', { signedIn: !!s });
    // Supabase asks that no other Supabase call runs inside this callback, so defer.
    setTimeout(function () {
      if (event === 'PASSWORD_RECOVERY') { open('newpass'); return; }
      if (s && !s.user.is_anonymous && localStorage.getItem(SETPASS)) { open('newpass'); }
      if (event === 'SIGNED_OUT') { try { localStorage.removeItem('planigo.about'); } catch (e) {} } // the next person on this computer starts fresh
      if (!s) { me = null; paintNav(); return; }
      loadMe();
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') flushPending();
    }, 0);
  });

  window.PlanigoAccount = {
    open: open,
    signedIn: function () { return !!session; },
    me: function () { return me; },
    // result: { slug, picks, reasons, reflection, matched, xp, profileName, dims }
    saveResult: function (result) {
      if (session) return rpcSave(result);
      // Not logged in: start a guest session (Supabase anonymous sign-in) so the result is
      // saved in the database now. If guests are turned off in Supabase, keep it in this
      // browser until they sign up, as before.
      return sb.auth.signInAnonymously().then(function (r) {
        if (r.error || !r.data.session) {
          localStorage.setItem(PENDING, JSON.stringify({ at: Date.now(), result: result }));
          return { status: 'guest' };
        }
        session = r.data.session;
        return rpcSave(result);
      }, function () {
        localStorage.setItem(PENDING, JSON.stringify({ at: Date.now(), result: result }));
        return { status: 'guest' };
      });
    },
    isGuest: guest,
    saveAbout: saveAbout,
    client: sb
  };
})();
