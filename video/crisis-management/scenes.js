// Planigo lesson: crisis management, told through Maggi (Nestlé India, 2015).
// Facts match the Maggi case in site/cases.js. Pictures stay above y ≈ 830.
const gogo = (s, mood, o) =>
  s.image(`assets/gogo/gogo-${mood}.png`, { h: 300, shadow: false, radius: 0, border: false, float: 6, ...o });
const brand = (s, at) =>
  s.text("planigo", { font: "display", size: 56, color: "accent", x: s.safe.right, y: s.safe.top + 20, align: "right", at, camera: false });

export default {
  hook(s) {
    s.text('Maggi, *2015*', { font: 'display', size: 104, y: 200, at: -1 });
    s.number(80, { prefix: '~', suffix: '% of instant noodles', y: 400, size: 96, font: 'display', at: 'nearly', dur: 1.2 });
    s.box('Lab report: too much lead', { id: 'lab', icon: 'flask-conical', color: 'red', y: 620, size: 58, at: '#report' });
  },

  choice(s) {
    gogo(s, 'think', { x: 960, y: 260, h: 240, at: 0.2 });
    s.box('Fight each state', { id: 'fight', icon: 'swords', color: 'muted', x: 560, y: 560, w: 640, size: 54, at: '#fight' });
    s.box('Pull every pack', { id: 'pull', icon: 'package-x', color: 'accent', x: 1360, y: 560, w: 640, size: 54, at: '#recall' });
  },

  recall(s) {
    s.text('Every pack, all of India', { size: 64, y: 240, at: 0.3 });
    s.number(320, { prefix: '₹', suffix: ' crore destroyed', y: 470, size: 110, font: 'display', at: '#destroyed', dur: 1.4 });
  },

  proof(s) {
    s.box('Court orders fresh tests', { id: 'court', icon: 'gavel', color: 'blue', x: 960, y: 300, size: 60, at: 'court' });
    s.icon('flask-conical', { x: 660, y: 540, size: 110, color: 'muted', label: 'Lab 1', labelSize: 40, at: 'independent' });
    s.icon('flask-conical', { x: 960, y: 540, size: 110, color: 'muted', label: 'Lab 2', labelSize: 40, at: s.cue('independent') + 0.3 });
    s.icon('flask-conical', { x: 1260, y: 540, size: 110, color: 'muted', label: 'Lab 3', labelSize: 40, at: s.cue('independent') + 0.6 });
    s.box('Every sample passed', { icon: 'circle-check', color: 'green', y: 760, size: 52, at: '#pass' });
  },

  comeback(s) {
    s.box('WE MISS YOU TOO', { x: 960, y: 230, size: 80, fill: s.color('accent'), textColor: '#241300', border: false, rotate: -3, at: 0.3, enter: 'pop' });
    s.number(60000, { suffix: ' welcome kits', y: 460, size: 110, font: 'display', at: '#kits', dur: 1.4 });
    s.text('sold out in *about 5 minutes*', { size: 64, y: 620, at: 'sold' });
    s.burst({ x: 960, y: 460, at: s.cue('minutes') + 0.2, count: 30, colors: ['#ffb21e', '#ffd76a', '#ff8a1f', '#7ee0b5'] });
  },

  concept(s) {
    s.camera([]);
    gogo(s, 'think', { x: 330, y: 470, at: 0.2 });
    s.text('Crisis management', { font: 'display', size: 100, x: 620, y: 260, align: 'left', color: 'accent', at: 'crisis' });
    s.list(
      [
        { text: 'Protect trust first', at: '#trust' },
        { text: 'Argue the facts second', at: '#facts' },
      ],
      { x: 620, y: 400, size: 54, width: 1050, bullet: 'number' },
    );
  },

  risks(s) {
    gogo(s, 'oops', { x: 300, y: 470, at: 0.2 });
    s.box('A recall costs crores', { icon: 'flame', color: 'red', x: 1050, y: 360, w: 820, size: 56, at: 'crores' });
    s.box('It can look like guilt', { icon: 'scale', color: 'red', x: 1050, y: 600, w: 820, size: 56, at: '#admit' });
  },

  takeaway(s) {
    gogo(s, 'cool', { x: 960, y: 270, h: 240, at: 0.2 });
    s.list(
      [
        { text: 'Act fast', at: 'act' },
        { text: 'Let outside proof speak', at: 'proof' },
        { text: 'Come back loud', at: '#best' },
      ],
      { x: 640, y: 450, size: 54, width: 700, bullet: 'check' },
    );
    brand(s, '#best');
  },
};
