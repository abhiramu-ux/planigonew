// Planigo lesson: cost leadership, told through IndiGo (2005 onwards).
// Facts match the IndiGo case in site/cases.js. Pictures stay above y ≈ 830.
const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });
const brand = (s, at) =>
  s.text("planigo", { font: "display", size: 56, color: "accent", x: s.safe.right, y: s.safe.top + 20, align: "right", at, camera: false });

export default {
  hook(s) {
    s.text('India, *2005*', { font: 'display', size: 104, y: 210, at: -1 });
    s.box('Most airlines: losing money', { icon: 'trending-down', color: 'red', y: 410, size: 58, maxWidth: 1400, at: 'losing' });
    s.box('IndiGo: cheap seats, and a profit', { icon: 'plane', color: 'accent', y: 630, size: 58, maxWidth: 1400, at: '#indigo' });
  },

  concept(s) {
    s.camera([]);
    gogo(s, 'think', { x: 330, y: 470, at: 0.2 });
    s.text('Cost leadership', { font: 'display', size: 100, x: 620, y: 300, align: 'left', color: 'accent', at: 'leadership' });
    s.text('Be the cheapest to *run*, not just the cheapest to fly.', { size: 56, x: 620, y: 470, align: 'left', maxWidth: 1150, at: '#run' });
  },

  fleet(s) {
    s.box('One plane type: Airbus A320', { icon: 'plane', color: 'accent', y: 260, size: 62, maxWidth: 1400, at: 'plane' });
    s.list(
      [
        { text: 'One kind of pilot', at: '#one' },
        { text: 'One set of spare parts', at: 'spare' },
      ],
      { x: 620, y: 420, size: 54, width: 700, bullet: 'check' },
    );
  },

  order(s) {
    s.number(100, { suffix: ' planes, one order', y: 300, size: 110, font: 'display', at: 0.3, dur: 1.2 });
    s.box('Big discount', { icon: 'tag', color: 'green', x: 640, y: 560, w: 600, size: 56, at: '#discount' });
    s.box('Young fleet', { icon: 'sparkles', color: 'blue', x: 1280, y: 560, w: 600, size: 56, at: '#young' });
  },

  time(s) {
    s.list(
      [
        { text: 'No free meals', at: 'meals', icon: 'x' },
        { text: 'No business class', at: 'business', icon: 'x' },
      ],
      { x: 300, y: 300, size: 54, width: 700 },
    );
    s.box('On time', { id: 'ot', icon: 'clock', color: 'accent', x: 1400, y: 420, size: 80, at: '#ontime' });
    s.annotate('ot', { type: 'circle', color: 'accent', at: 'time' });
  },

  result(s) {
    s.text('2012: India\'s *largest* domestic airline', { size: 64, y: 230, at: 0.3 });
    s.number(6, { suffix: ' in 10 domestic flyers today', y: 470, size: 100, font: 'display', at: '#share', dur: 1 });
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('Rivals copy your fares', { icon: 'copy', color: 'red', x: 1050, y: 360, w: 820, size: 56, at: 'copy' });
    s.box('Costs must stay low for years', { icon: 'calendar', color: 'red', x: 1050, y: 600, w: 820, size: 56, at: '#years' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 300, h: 260, at: 0.2 });
    s.text('Low prices last only with *the lowest costs.*', { font: 'display', size: 90, y: 560, maxWidth: 1500, at: 'prices' });
    brand(s, '#best');
  },
};
