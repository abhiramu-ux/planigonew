// Planigo lesson: removing the access barrier, told through the JioPhone (2017).
// Facts match decision 4 of the Jio case in site/cases.js. Pictures stay above y ≈ 830.
const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });
const brand = (s, at) =>
  s.text("planigo", { font: "display", size: 56, color: "accent", x: s.safe.right, y: s.safe.top + 20, align: "right", at, camera: false });

export default {
  hook(s) {
    s.icon('phone', { id: 'fp', x: 640, y: 440, size: 170, color: 'muted', bg: 'circle', bgScale: 1.5, label: '2G feature phones', labelSize: 44, at: -1 });
    s.icon('radio-tower', { id: 'net', x: 1280, y: 440, size: 170, color: 'accent', bg: 'circle', bgScale: 1.5, label: 'Jio 4G network', labelSize: 44, at: 'feature' });
    s.annotate('fp', { type: 'cross', color: 'red', at: '#locked', dur: 0.4 });
  },

  concept(s) {
    gogo(s, 'think', { x: 330, y: 470, at: 0.2 });
    s.text('What one thing stops them?', { font: 'display', size: 86, x: 1110, y: 320, maxWidth: 1200, at: '#barrier' });
    s.box('The phone', { id: 'ph', icon: 'smartphone', color: 'accent', x: 1110, y: 560, size: 72, at: '#phone' });
    s.annotate('ph', { type: 'circle', color: 'accent', at: s.mark('phone') + 0.6 });
  },

  jiophone(s) {
    s.text('JioPhone · 2017', { font: 'display', size: 96, y: 220, at: 0.3 });
    s.number(1500, { prefix: '₹', suffix: ' deposit', y: 440, size: 110, font: 'display', at: '#deposit', dur: 1.2 });
    s.box('Returned after 3 years', { icon: 'rotate-ccw', color: 'green', y: 640, size: 56, at: '#refund' });
  },

  why(s) {
    s.text('A deposit is not a price', { size: 64, y: 280, color: 'muted', at: 0.3 });
    s.text('Real cost: *₹0*', { font: 'display', size: 150, y: 500, at: '#zero' });
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('You pay for the hardware', { icon: 'package', color: 'red', x: 1050, y: 360, w: 820, size: 56, at: 'hardware' });
    s.box('New users spend the least', { icon: 'wallet', color: 'red', x: 1050, y: 600, w: 820, size: 56, at: '#low' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 300, h: 260, at: 0.2 });
    s.text('Find the one barrier, *take it away.*', { font: 'display', size: 92, y: 560, maxWidth: 1500, at: 'barrier' });
    brand(s, '#remove');
  },
};
