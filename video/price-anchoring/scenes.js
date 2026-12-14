// Planigo lesson: commitment and price anchoring, told through Jio Prime (2017).
// Facts match decision 3 of the Jio case in site/cases.js. Pictures stay above y ≈ 830.
const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });
const brand = (s, at) =>
  s.text("planigo", { font: "display", size: 56, color: "accent", x: s.safe.right, y: s.safe.top + 20, align: "right", at, camera: false });

export default {
  hook(s) {
    s.number(100, { suffix: ' million free users', y: 360, size: 110, font: 'display', at: -1, dur: 1.4 });
    s.box('Time to pay?', { icon: 'indian-rupee', color: 'accent', y: 600, size: 64, at: '#pay' });
  },

  commit(s) {
    gogo(s, 'happy', { x: 1500, y: 470, at: 0.2 });
    s.box('Jio Prime', { id: 'prime', icon: 'badge-check', color: 'accent', x: 700, y: 280, size: 66, at: 'small' });
    s.number(99, { prefix: '₹', suffix: ' to join', x: 700, y: 470, size: 110, font: 'display', at: '#fee', dur: 1 });
    s.text('“I am a member now”', { size: 56, x: 700, y: 650, color: 'muted', at: '#member' });
  },

  anchor(s) {
    s.text('Then each month', { size: 56, y: 200, color: 'muted', at: 0.2 });
    s.box('Jio Prime: ₹303', { id: 'jio', icon: 'badge-check', color: 'accent', x: 560, y: 450, w: 680, size: 62, at: 'then' });
    s.box('Rivals: more money, less data', { id: 'riv', icon: 'trending-up', color: 'red', x: 1360, y: 450, w: 680, size: 50, at: '#rivals' });
    s.annotate('jio', { type: 'circle', color: 'accent', at: 'cheap' });
  },

  concept(s) {
    s.camera([]);
    gogo(s, 'think', { x: 330, y: 470, at: 0.2 });
    s.text('Price anchoring', { font: 'display', size: 100, x: 620, y: 300, align: 'left', color: 'accent', at: 'anchoring' });
    s.text('We judge a price by what sits next to it.', { size: 56, x: 620, y: 470, align: 'left', maxWidth: 1150, at: '#compare' });
  },

  result(s) {
    s.number(72, { suffix: ' million signed up', y: 440, size: 110, font: 'display', at: 0.3, dur: 1.4 });
    s.burst({ x: 960, y: 440, at: s.cue('signed') + 0.3, count: 30, colors: ['#ffb21e', '#ffd76a', '#ff8a1f', '#7ee0b5'] });
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('Rivals cut their prices', { icon: 'trending-down', color: 'red', x: 1050, y: 360, w: 800, size: 56, at: 'cut' });
    s.box('Your anchor moves', { icon: 'anchor', color: 'red', x: 1050, y: 600, w: 800, size: 56, at: '#move' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 300, h: 260, at: 0.2 });
    s.text('Small commitment first, *then a price that looks small.*', { font: 'display', size: 84, y: 560, maxWidth: 1600, at: 'commitment' });
    brand(s, '#best');
  },
};
