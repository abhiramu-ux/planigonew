// Light / dark theme. Dark is the default; the user's choice is remembered on this device.
// Loaded in <head> (not deferred) so the saved theme applies before the first paint, with no flash.
(function () {
  var KEY = 'planigo.theme', root = document.documentElement;
  var COLORS = { dark: '#0b0a08', light: '#fbf7f0' };

  function saved() { try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
  function apply(t) {
    if (t === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', COLORS[t]); // phone status bar follows the theme
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(t === 'light'));
      b.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    });
  }

  apply(saved());

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!b) return;
    var next = saved() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, next); } catch (err) {}
    apply(next);
  });
  document.addEventListener('DOMContentLoaded', function () { apply(saved()); });
})();
