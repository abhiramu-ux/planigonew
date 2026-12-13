// Planigo lesson: penetration pricing, told through Reliance Jio (2016).
// Facts match the Jio case in site/case.js. Captions sit at the bottom, so
// pictures stay above y ≈ 830.

const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });

export default {
  hook(s) {
    s.text('Reliance Jio, *2016*', { font: 'display', size: 104, y: 210, at: 0.4 });
    s.icon('radio-tower', { id: 'net', x: 700, y: 540, size: 170, color: 'accent', bg: 'circle', bgScale: 1.5, label: 'New 4G network', labelSize: 44, at: -1 });
    s.icon('users', { id: 'users', x: 1220, y: 540, size: 170, color: 'muted', bg: 'circle', bgScale: 1.5, label: 'Almost no users', labelSize: 44, at: '#users' });
    s.annotate('users', { type: 'cross', color: 'red', at: 'users', dur: 0.4 });
  },

  concept(s) {
    s.camera([]); // hold the whole picture so Gogo is never cropped
    gogo(s, 'think', { x: 330, y: 470, at: 0.2 });
    s.text('Penetration pricing', { font: 'display', size: 96, x: 600, y: 250, align: 'left', color: 'accent', at: 'penetration' });
    s.list(
      [
        { text: 'Price near ₹0', at: '#low' },
        { text: 'Users pour in', at: 'fast' },
        { text: 'Price goes up later', at: '#raise' },
      ],
      { x: 600, y: 380, size: 50, width: 1020, bullet: 'number' },
    );
  },

  cost(s) {
    s.text('Cost of one more user', { size: 60, y: 260, color: 'muted', at: 0.2 });
    s.text('almost *₹0*', { font: 'display', size: 150, y: 420, at: 'nothing' });
    s.box('Network already built', { id: 'built', icon: 'radio-tower', color: 'accent', y: 680, size: 50, at: '#built' });
    s.annotate('built', { type: 'underline', color: 'accent', at: 'built' });
  },

  launch(s) {
    s.box('FREE', { x: 960, y: 220, size: 90, fill: s.color('accent'), textColor: '#241300', border: false, rotate: -4, at: 'free', enter: 'pop' });
    s.number(100, { suffix: ' million users', y: 480, size: 120, font: 'display', at: '#count', dur: 1.6 });
    s.text('in *170 days*', { size: 72, y: 640, at: '170days' });
    s.burst({ x: 960, y: 480, at: s.cue('170days') + 0.3, count: 30, colors: ['#ffb21e', '#ffd76a', '#ff8a1f', '#7ee0b5'] });
  },

  crash(s) {
    s.text('Price of 1 GB of mobile data', { size: 56, y: 170, color: 'muted', at: 'data' });
    s.bars(
      [
        { label: '2014', value: 269, color: 'red', at: '#then' },
        { label: '2018', value: 12, color: 'accent', at: '#now' },
      ],
      { x: 960, y: 500, w: 900, h: 460, prefix: '₹', valueSize: 64, labelSize: 44 },
    );
    s.note('TRAI data, rounded', { x: 1560, y: 790, size: 34, at: s.mark('now') + 1.2 });
  },

  charge(s) {
    gogo(s, 'happy', { x: 1500, y: 480, at: 0.2 });
    s.box('Jio Prime', { id: 'prime', icon: 'indian-rupee', color: 'accent', x: 720, y: 300, size: 60, at: 'charging' });
    s.text('₹99 to join, then ₹303 a month', { size: 52, x: 720, y: 470, at: s.cue('charging') + 0.5 });
    s.icon('circle-check', { x: 720, y: 640, size: 90, color: 'green', label: 'Still cheaper than rivals', labelSize: 44, at: '#prime' });
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('Years of losses', { id: 'cash', icon: 'flame', color: 'red', x: 1050, y: 360, w: 760, size: 58, at: '#cash' });
    s.box('Rivals call it “predatory”', { id: 'law', icon: 'scale', color: 'red', x: 1050, y: 600, w: 760, size: 58, at: '#unfair' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 300, h: 260, at: 0.2 });
    s.text('Win the habit first, *charge later.*', { font: 'display', size: 92, y: 560, maxWidth: 1500, at: 'habit' });
    s.note('Best when one more user costs ≈ ₹0', { y: 700, size: 44, at: '#best' });
    s.text('planigo', { font: 'display', size: 56, color: 'accent', x: s.safe.right, y: s.safe.top + 20, align: 'right', at: '#best', camera: false });
  },
};
