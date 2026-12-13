// Planigo page behaviour: the nav bar and the mobile menu.
(function () {
  var nav = document.getElementById('nav');
  var toggle = nav.querySelector('.nav__toggle'), sheet = document.getElementById('mobile-menu');
  function paint() { nav.classList.toggle('is-scrolled', window.scrollY > 12 || !sheet.hidden); }
  paint();
  window.addEventListener('scroll', paint, { passive: true });

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.hidden = !open;
    paint();
  }
  toggle.addEventListener('click', function () { setMenu(sheet.hidden); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); toggle.focus(); } });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
})();

// Phones: a bottom bar with the main action, shown once the hero's button has scrolled away
// and hidden again when the closing call to action is on screen.
(function () {
  var dock = document.getElementById('dock');
  var heroCta = document.querySelector('.hero .btn--primary'), endCta = document.querySelector('.get');
  if (!dock || !heroCta || !('IntersectionObserver' in window)) return;
  var heroSeen = true, endSeen = false;
  function paint() { dock.classList.toggle('is-on', !heroSeen && !endSeen); }
  new IntersectionObserver(function (e) { heroSeen = e[0].isIntersecting; paint(); }).observe(heroCta);
  if (endCta) new IntersectionObserver(function (e) { endSeen = e[0].isIntersecting; paint(); }).observe(endCta);
})();
