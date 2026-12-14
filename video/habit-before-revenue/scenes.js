// Planigo lesson: habit before revenue, told through Jio's free extension (Dec 2016).
// Facts match decision 2 of the Jio case in site/cases.js. Pictures stay above y ≈ 830.
const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });
const brand = (s, at) =>
  s.text("planigo", { font: "display", size: 56, color: "accent", x: s.safe.right, y: s.safe.top + 20, align: "right", at, camera: false });

export default {
  hook(s) {
    s.number(72, { suffix: ' million users', y: 330, size: 120, font: 'display', at: -1, dur: 1.4 });
    s.text('Money earned: *₹0*', { size: 80, y: 560, at: '#zero' });
  },

  problem(s) {
    gogo(s, 'think', { x: 300, y: 470, at: 0.2 });
    s.icon('smartphone', { id: 'old', x: 900, y: 440, size: 170, color: 'muted', bg: 'circle', bgScale: 1.5, label: 'Old SIM: calls, the main one', labelSize: 42, at: '#old' });
    s.icon('smartphone', { id: 'jio', x: 1450, y: 440, size: 170, color: 'accent', bg: 'circle', bgScale: 1.5, label: 'Jio: data only', labelSize: 42, at: '#jio' });
  },

  concept(s) {
    s.camera([]);
    s.text('Habit before revenue', { font: 'display', size: 100, y: 240, color: 'accent', at: 'habit' });
    s.box('1. Become part of daily life', { id: 'h', icon: 'repeat', color: 'accent', x: 960, y: 420, w: 1000, size: 54, at: '#habit' });
    s.box('2. Then ask people to pay', { id: 'c', icon: 'indian-rupee', color: 'green', x: 960, y: 660, w: 1000, size: 54, at: '#charge' });
  },

  extend(s) {
    s.box('FREE for 3 more months', { x: 960, y: 300, size: 86, fill: s.color('accent'), textColor: '#241300', border: false, rotate: -3, at: 'free', enter: 'pop' });
    s.text('Jan to Mar 2017 · Happy New Year Offer', { size: 50, y: 470, color: 'muted', at: 'three' });
    s.box('Limit: 1 GB a day', { id: 'lim', icon: 'gauge', color: 'blue', y: 640, size: 56, at: '#limit' });
  },

  why(s) {
    s.box('Charge early', { id: 'early', icon: 'undo-2', color: 'red', x: 560, y: 380, w: 660, size: 56, at: 'early' });
    s.text('people switch back', { size: 48, x: 560, y: 540, color: 'muted', at: 'back#1' });
    s.box('Charge later', { id: 'late', icon: 'lock', color: 'green', x: 1360, y: 380, w: 660, size: 56, at: '#later' });
    s.text('leaving feels like a loss', { size: 48, x: 1360, y: 540, color: 'muted', at: 'losing' });
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('Every free month costs money', { icon: 'flame', color: 'red', x: 1050, y: 360, w: 820, size: 54, at: 'costs' });
    s.box('Some came only for free', { icon: 'user-x', color: 'red', x: 1050, y: 600, w: 820, size: 54, at: '#only' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 300, h: 260, at: 0.2 });
    s.text('Win the habit first, *charge later.*', { font: 'display', size: 92, y: 560, maxWidth: 1500, at: 'habit' });
    s.note('Charge once leaving feels harder than paying', { y: 700, size: 44, at: '#best' });
    brand(s, '#best');
  },
};
