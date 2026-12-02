// The building, drawn tap by tap (spec/features/building_builder.md). No library, no network: one canvas and SVG.
// The drawings are in builder_art.js (joined to this file by builder.py).
// The resident only shows what they see. Sizes are never asked; the drawing is not to scale.
const FLOOR_M = 3;  // drawing only
const MAX_FLOORS = 30, MAX_UNDER = 6;

// the app's own font and colours (theme.py): the --gh- values follow the page, so light and dark both fit
const CSS = `
.bb{--fg:var(--gh-fg,#eef1f5);--mut:var(--gh-muted,#9aa3af);--bd:var(--gh-border-strong,rgba(255,255,255,.2));--ac:var(--gh-accent,#22d3ee);--on:#04222a;--tile:#1f242c;--pic:#161d26;
font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;color:var(--fg);background:var(--gh-canvas,rgba(24,28,34,.84));border:1px solid rgba(255,255,255,.08);border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.3);-webkit-user-select:none;user-select:none}
.bb.lite{--on:#fff;--tile:#fff;--pic:#eaf1f6;border-color:rgba(255,255,255,.75)}
.bb *{box-sizing:border-box}
.bb .stage{display:grid;grid-template-columns:1.25fr 1fr;border-bottom:1px solid var(--bd);background:var(--pic)}
.bb .pane{position:relative;height:250px}
.bb .pane+.pane{border-left:1px solid var(--bd)}
.bb .pane canvas{width:100%;height:100%;display:block;touch-action:none}
.bb .tag{position:absolute;left:10px;top:7px;font-size:13px;font-weight:600;color:var(--mut);pointer-events:none}
.bb .chap{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:14px 18px 0}
.bb .chap span{font-size:12px;font-weight:600;color:var(--mut);text-align:center}
.bb .chap i{display:block;height:6px;border-radius:4px;background:var(--bd);overflow:hidden;margin-bottom:4px}
.bb .chap i b{display:block;height:100%;background:var(--ac)}
.bb .chap .now{color:var(--ac)}
.bb .q{padding:14px 18px 18px}
.bb .head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.bb h2{font-family:inherit;font-size:25px;line-height:1.2;letter-spacing:-.015em;margin:0;flex:1;font-weight:600;color:var(--fg);padding:0}
.bb .say,.bb .back{width:48px;height:48px;flex:none;border-radius:50%;border:1px solid var(--bd);background:var(--tile);color:var(--fg);cursor:pointer;display:grid;place-items:center}
.bb .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bb .pic{border-radius:16px;border:2px solid var(--bd);background:var(--tile);color:var(--fg);font-family:inherit;font-size:16px;line-height:1.2;font-weight:600;cursor:pointer;padding:0 0 10px;display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;overflow:hidden}
.bb .pic:active,.bb .pic.on{border-color:var(--ac)}
.bb .pic svg{width:100%;height:auto;display:block}
.bb .pic span{padding:0 7px}
.bb .pic.on{position:relative}
.bb .pic.on::after{content:"✓";position:absolute;right:8px;top:8px;width:34px;height:34px;border-radius:50%;background:var(--ac);color:var(--on);font-size:22px;line-height:34px}
.bb .go{width:100%;min-height:58px;border-radius:999px;border:0;background:var(--ac);color:var(--on);font-family:inherit;font-size:18px;font-weight:700;cursor:pointer;margin-top:12px}
.bb .go:disabled{opacity:.3}
.bb .plain{width:100%;min-height:52px;border-radius:999px;border:1px solid var(--bd);background:var(--tile);color:var(--fg);font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;margin-top:10px}
.bb .skip{width:100%;min-height:48px;border:0;background:none;color:var(--ac);font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;margin-top:6px}
.bb .chips{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}
.bb .chips button{min-height:56px;border:3px solid transparent;border-radius:14px;font-family:inherit;font-size:14px;font-weight:700;color:#14181d;cursor:pointer;padding:4px}
.bb .chips .on{border-color:var(--fg);box-shadow:0 0 0 2px var(--ac)}
.bb .small{font-size:13px;line-height:1.45;color:var(--mut);margin:12px 0 0}
.bb input{width:100%;height:54px;border-radius:12px;border:1px solid var(--bd);background:var(--tile);color:var(--fg);font-family:inherit;font-size:17px;padding:0 14px;margin-top:10px}
.bb .draw{display:block;width:100%;border-radius:16px;background:var(--pic);touch-action:manipulation;border:1px solid var(--bd)}
.bb canvas.draw{height:330px;touch-action:none}
.bb .num{font-size:18px;font-weight:600;text-align:center;margin:0 0 8px}
.bb .num b{font-size:34px;color:var(--ac);margin:0 4px 0 12px}
.bb .chain{display:grid;gap:10px}
.bb .card{display:grid;gap:8px;border:1px solid var(--bd);background:var(--tile);border-radius:16px;padding:10px}
.bb .card canvas,.bb .card svg{width:100%;height:190px;border-radius:10px;background:var(--pic)}
.bb .card b{display:block;font-size:18px;font-weight:600;margin-bottom:3px}.bb .card span{display:block;font-size:15px;color:var(--fg);line-height:1.45}
.bb .card i{font-style:normal;color:var(--mut);font-size:13px;display:inline-block;min-width:78px}
.bb .one{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center;margin-bottom:10px;font-size:18px}.bb .one svg{width:100%;border-radius:12px;border:1px solid var(--bd)}
.bb .card em{font-style:normal;color:var(--ac);font-size:13px}
.bb .msg{color:var(--gh-attention,#ffb224);font-size:16px;font-weight:600;margin-top:10px;min-height:20px}
.bb button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
@media (max-width:360px){.bb .pane{height:210px}.bb h2{font-size:21px}}
`;
const I = {
  here: pic0(rc(0, 0, 160, 120, '#e6f0ff', 'stroke="none"') + `<path d="M80 12c-20 0-34 15-34 33 0 25 34 63 34 63s34-38 34-63c0-18-14-33-34-33z" fill="${C.red}"/><circle cx="80" cy="46" r="13" fill="#fff"/>`),
  type: pic0(rc(0, 0, 160, 120, '#e6f0ff', 'stroke="none"') + rc(14, 34, 132, 52, '#fff', 'rx="9"') + [30, 48, 66, 84, 102, 120].map((x) => rc(x, 44, 10, 10, K.d) + rc(x, 58, 10, 10, K.d)).join('') + rc(48, 72, 64, 8, K.d)),
};
const FORMS = {
  block: [[[-6, -5], [6, -5], [6, 5], [-6, 5]]],
  long: [[[-12, -4], [12, -4], [12, 4], [-12, 4]]],
  ell: [[[-8, -7], [8, -7], [8, 0], [0, 0], [0, 7], [-8, 7]]],
  tee: [[[-9, -7], [9, -7], [9, -1], [3, -1], [3, 8], [-3, 8], [-3, -1], [-9, -1]]],
  you: [[[-9, -7], [9, -7], [9, 7], [4, 7], [4, -1], [-4, -1], [-4, 7], [-9, 7]]],
  court: [[[-9, -8], [9, -8], [9, 8], [-9, 8]], [[-4, -3.5], [4, -3.5], [4, 3.5], [-4, 3.5]]],
  wedge: [[[-8, -7], [8, -7], [8, 1], [-1, 7], [-8, 7]]],
  round: [Array.from({length: 16}, (_, i) => [8 * Math.cos(i * Math.PI / 8 + .2), 8 * Math.sin(i * Math.PI / 8 + .2)])],
};
const FORM_WORDS = {block: 'Block', long: 'Long', ell: 'L', tee: 'T', you: 'U', court: 'With a yard in the middle', wedge: 'Cut corner', round: 'Round'};
const ON_SIDE = Object.keys(NEAR_TONE);
// the order of the questions; a second entry says when one is asked
const FLOW = [['City', [['where'], ['pick']]],
  ['Around', [['street'], ['near'], ['nearside', (S) => S.near.some((k) => ON_SIDE.includes(k))], ['touch'], ['nexts', (S) => S.touch.length > 0], ['ground'], ['soil']]],
  ['Building', [['use'], ['blocks'], ['age'], ['floors'], ['uses'], ['tall', (S) => S.floors + S.under > 1], ['added', (S) => S.floors > 1], ['base'], ['upper', (S) => S.floors > 1], ['roof'], ['frame'], ['stairs'], ['has'], ['past'], ['state']]],
  ['Floor', [['level'], ['room'], ['posts', (S) => typeof S.level === 'number'], ['spot', (S) => typeof S.level === 'number']]],
  ['Photo', [['end']]]];
const STEPS = FLOW.flatMap(([, st]) => st);
const chapterOf = (step) => FLOW.findIndex(([, st]) => st.some(([k]) => k === step));
function after(S, step) { for (let i = STEPS.findIndex(([k]) => k === step) + 1; i < STEPS.length; i++) if (!STEPS[i][1] || STEPS[i][1](S)) return STEPS[i][0]; return 'end'; }
const PLACED = () => ({street: null, near: [], nearSaid: false, nearAt: {}, touch: [], touchSaid: false, nexts: null, stairs: null, level: null, posts: [], postsSaid: false, spot: null});
const fresh = () => ({step: 'where', trail: [], outline: null, hole: null, around: [], lat: null, lon: null, from: null, mapFloors: null, mapYear: null, formFrom: null, ground: null, soil: null,
  use: null, blocks: null, age: null, floors: 1, floorsSaid: false, under: 0, floorUse: {}, tall: [], tallSaid: false, added: [], addedSaid: null, base: null, upper: null, roof: null, frame: null,
  has: [], hasSaid: false, past: [], pastSaid: false, state: [], stateSaid: false, room: null, ...PLACED()});

function centre(poly) {
  let a = 0, x = 0, y = 0;
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], k = p[0] * q[1] - q[0] * p[1]; a += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; });
  if (Math.abs(a) < 1e-6) { poly.forEach((p) => { x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; }
  return [x / (3 * a), y / (3 * a)];
}
const radius = (poly) => Math.max(...poly.map((p) => Math.hypot(p[0], p[1])), 1);
function within(x, y, poly) {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i], [c, d] = poly[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r;
  }
  return r;
}
function nearEdge(x, y, poly) {
  let best = null;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / L)), X = p[0] + t * dx, Y = p[1] + t * dy, d = Math.hypot(x - X, y - Y);
    if (!best || d < best.d) best = {d, x: X, y: Y, i, t};
  });
  return best;
}
// fewer corners, so that one tap takes a whole side: drop a corner that lies nearly on the line of its neighbours
function simple(poly) {
  let p = poly.slice(); const tol = Math.max(.5, radius(poly) * .07);
  for (;;) {
    if (p.length <= 4) return p;
    let best = -1, d = tol;
    p.forEach((c, i) => {
      const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9;
      const s = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L)), e = Math.hypot(c[0] - a[0] - s * dx, c[1] - a[1] - s * dy);
      if (e < d) { d = e; best = i; }
    });
    if (best < 0) return p;
    p.splice(best, 1);
  }
}
// the angle that turns the plan so that the street side is at the bottom of the picture (north up until it is known)
function turn(S) {
  if (S.street === null || !S.outline) return 0;
  const p = S.outline[S.street], q = S.outline[(S.street + 1) % S.outline.length];
  const dx = q[0] - p[0], dy = q[1] - p[1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(dx, dy) || 1;
  let n = [dy / L, -dx / L];
  if (within(m[0] + n[0] * 0.3, m[1] + n[1] * 0.3, S.outline)) n = [-n[0], -n[1]];
  return -Math.PI / 2 - Math.atan2(n[1], n[0]);
}
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

const FONT = '-apple-system, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif';
// the canvas in the colours of the page
const pen = (g) => (isDark() ? new Proxy(g, {get: (o, k) => (typeof o[k] === 'function' ? o[k].bind(o) : o[k]), set: (o, k, v) => { o[k] = k === 'fillStyle' || k === 'strokeStyle' ? tint(v) : v; return true; }}) : g);
function ctxOf(cv) {
  const r = window.devicePixelRatio || 1, w = cv.clientWidth || 100, h = cv.clientHeight || 100;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); return [pen(g), w, h];
}
const path = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };

// how big a floor is, next to the outline of the ground floor, and how far it is moved (the upper form: a sign, not a size)
function sizeOf(S, i) {
  const n = S.floors || 1;
  if (i < 0 || !S.upper || S.upper === 'same' || S.upper === 'unknown') return [1, 0];
  if (S.upper === 'less') return [n > 1 && i >= Math.ceil(n / 2) ? .72 : 1, 0];
  if (S.upper === 'out') return [1, i >= 1 ? .14 : 0];
  if (S.upper === 'tower') return [i >= Math.min(2, n - 1) && i > 0 ? .5 : 1, 0];
  if (S.upper === 'steps') return [1 - .5 * i / Math.max(n - 1, 1), -.3 * i / Math.max(n - 1, 1)];
  return [1, 0];
}
// the direction of the street (unit), or south on the drawing while it is not known
function streetDir(S) { return rot([0, -1], -turn(S)); }
function floorPoly(S, i, poly) {
  const [s, m] = sizeOf(S, i), R = radius(S.outline), d = streetDir(S);
  return poly.map((p) => [p[0] * s + d[0] * m * R, p[1] * s + d[1] * m * R]);
}

// the height of a floor's bottom on the drawing; a floor told higher than the others is drawn higher
function zOf(S, i) { const f = (j) => FLOOR_M * (S.tall.includes(j) ? 1.6 : 1); let z = 0; for (let j = 0; j < i; j++) z += f(j); for (let j = -1; j >= i; j--) z -= f(j); return z; }
// the way out of a side
function outOf(poly, j) {
  const p = poly[j], q = poly[(j + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let n = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L]; if (within(m[0] + n[0] * .3, m[1] + n[1] * .3, poly)) n = [-n[0], -n[1]];
  return {m, n};
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(',');

function draw3d(cv, S, view) {
  const [g, w, h] = ctxOf(cv);
  if (!S.outline) {
    g.strokeStyle = '#9aa4ad'; g.lineWidth = 2; g.setLineDash([6, 6]); const x = w / 2, y = h / 2 + 18;
    path(g, [[x - 46, y + 10], [x - 46, y - 44], [x, y - 66], [x + 46, y - 44], [x + 46, y + 10], [x, y + 32]]); g.stroke();
    g.beginPath(); g.moveTo(x - 46, y - 44); g.lineTo(x, y - 22); g.lineTo(x + 46, y - 44); g.moveTo(x, y - 22); g.lineTo(x, y + 32); g.stroke(); g.setLineDash([]);
    return [];
  }
  const n = S.floors, u = S.under, ZT = zOf(S, n), H = (S.nexts === 'taller' ? ZT * 1.4 : ZT) + 2.5, B = zOf(S, -u), R = radius(S.outline) * 1.14, a0 = turn(S) + view.yaw, sp = Math.sin(view.pitch), cp = Math.cos(view.pitch);
  const tall = (H - B) * cp + 2 * R * sp, k = Math.min((w - 26) / (2 * R), (h - 46) / Math.max(tall, 1)), mid = (H + B) / 2, d = streetDir(S);
  const P = (x, y, z) => { const [X, Y] = rot([x, y], a0); return [w / 2 + X * k, h / 2 + 8 - (Y * sp + (z - mid) * cp) * k, Y]; };
  const line = (p, q, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  const hits = [];
  const label = (t, p) => { g.font = '700 13px ' + FONT; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#fffffe'; const x = Math.max(24, Math.min(w - 24, p[0])); g.strokeText(t, x, p[1] + 4); g.fillStyle = '#23282d'; g.fillText(t, x, p[1] + 4); };
  const ground = () => {
    const r = R * 1.5, sl = S.ground === 'slope' || S.ground === 'cut' ? .14 : 0, zg = (x, y) => -sl * (x * d[0] + y * d[1]);
    const c = [[-r, -r], [r, -r], [r, r], [-r, r]].map((p) => P(p[0], p[1], zg(p[0], p[1])));
    path(g, c); g.fillStyle = S.base === 'stilts' ? 'rgba(91,147,184,.35)' : 'rgba(127,174,90,.26)'; g.fill();
    const back = (s0, s1, tone) => { const q = [-d[1], d[0]], f = (s, t) => P(-d[0] * R * s + q[0] * R * t, -d[1] * R * s + q[1] * R * t, 0); path(g, [f(s0, -1.4), f(s1, -1.4), f(s1, 1.4), f(s0, 1.4)]); g.fillStyle = tone; g.fill(); };
    if (S.near.includes('river')) back(1.2, 1.5, 'rgba(91,147,184,.8)');
    if (S.street !== null) {  // the street: a grey band in front
      const q = [-d[1], d[0]], f = (s, t) => { const x = d[0] * R * s + q[0] * R * t, y = d[1] * R * s + q[1] * R * t; return P(x, y, zg(x, y)); };
      path(g, [f(1.12, -1.4), f(1.5, -1.4), f(1.5, 1.4), f(1.12, 1.4)]); g.fillStyle = 'rgba(89,99,107,.75)'; g.fill();
      const t = f(1.31, 0); label('street', t);
    }
    const stack = {};
    S.near.forEach((key) => {  // what is around, on the side where it was shown
      const j = S.nearAt[key]; if (typeof j !== 'number' || !S.outline[j]) return;
      const o = outOf(S.outline, j).n, q = [-o[1], o[0]], s0 = (j === S.street ? 1.56 : 1.16) + .4 * (stack[j] || 0); stack[j] = (stack[j] || 0) + 1;
      const f = (s, t) => P(o[0] * R * s + q[0] * R * t, o[1] * R * s + q[1] * R * t, 0);
      path(g, [f(s0, -1), f(s0 + .34, -1), f(s0 + .34, 1), f(s0, 1)]); g.fillStyle = `rgba(${NEAR_TONE[key]},.75)`; g.fill(); label(NEAR_SHORT[key], f(s0 + .17, 0));
    });
    (S.around || []).filter((o) => o.some((p) => Math.hypot(p[0], p[1]) < r * 1.2)).forEach((o) => { path(g, o.map((p) => P(p[0], p[1], 0))); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); g.strokeStyle = 'rgba(35,40,45,.18)'; g.lineWidth = 1; g.stroke(); });
  };
  const solid = (poly, z0, z1, tone, aF, aS, opt = {}) => {
    const b = poly.map((p) => P(p[0], p[1], z0)), t = poly.map((p) => P(p[0], p[1], z1));
    const faces = poly.map((_, j) => { const q = (j + 1) % poly.length; return {pts: [b[j], b[q], t[q], t[j]], d: b[j][2] + b[q][2], j}; }).sort((x, y) => y.d - x.d);
    path(g, b); g.fillStyle = `rgba(${tone},${aF})`; g.fill();
    faces.forEach((f) => {
      path(g, f.pts); if (!opt.open) { g.fillStyle = `rgba(${opt.face && opt.face(f.j) || tone},${opt.face && opt.face(f.j) ? .5 : aF})`; g.fill(); }
      g.setLineDash(opt.dash || []); g.strokeStyle = `rgba(${opt.edge || '35,40,45'},${aS})`; g.lineWidth = opt.lw || 1.2; if (!opt.open) g.stroke();
      if (opt.windows && !opt.open) {
        const [p0, p1, p2, p3] = f.pts, L = Math.hypot(poly[f.j][0] - poly[(f.j + 1) % poly.length][0], poly[f.j][1] - poly[(f.j + 1) % poly.length][1]), m = Math.min(5, Math.round(L / (R * .42)));
        const at = (s, v) => [p0[0] + (p1[0] - p0[0]) * s + ((p3[0] - p0[0]) * (1 - s) + (p2[0] - p1[0]) * s) * v, p0[1] + (p1[1] - p0[1]) * s + ((p3[1] - p0[1]) * (1 - s) + (p2[1] - p1[1]) * s) * v];
        g.setLineDash([]); g.fillStyle = 'rgba(74,140,190,.38)';
        for (let i = 0; i < m; i++) { const a = (i + .28) / m, c = (i + .72) / m; path(g, [at(a, .3), at(c, .3), at(c, .75), at(a, .75)]); g.fill(); }
      }
    });
    g.setLineDash([]);
    if (opt.open) { path(g, t); g.strokeStyle = `rgba(35,40,45,${aS})`; g.lineWidth = 2.4; g.stroke(); poly.forEach((_, j) => line(b[j], t[j], 'rgba(35,40,45,.9)', 4)); }
    return faces.map((f) => f.pts).concat([t]);
  };
  const order = []; for (let i = -u; i < n; i++) order.push(i);
  if (u === 0) ground();
  order.forEach((i) => {
    const me = S.level === i, add = S.added.includes(i), z0 = zOf(S, i), z1 = zOf(S, i + 1), open = i === 0 && ['open', 'cars', 'stilts'].includes(S.base);
    const poly = floorPoly(S, i, S.outline), tone = me ? '224,17,43' : add ? '240,138,0' : FUSES[S.floorUse[i]] ? hex(FUSES[S.floorUse[i]][1]) : i < 0 ? '142,107,67' : '130,150,165';
    const polys = solid(poly, z0, z1, tone, me ? .32 : FUSES[S.floorUse[i]] ? .34 : i < 0 ? .26 : .17, me ? 1 : .62, {open, dash: add ? [5, 4] : i < 0 ? [3, 3] : [], lw: me ? 2 : 1.2, windows: i >= 0 && !(i === 0 && S.base === 'shop'),
      face: i === 0 && S.base === 'shop' ? (j) => (S.street === null || j === S.street ? '10,108,255' : null) : null});
    if (S.hole) solid(floorPoly(S, i, S.hole), z0, z1, '255,255,255', .35, .45);
    hits.push({i, polys});
    if (i >= 0) (S.touch || []).forEach((j) => {  // the side that touches another building
      const p = poly[j], q = poly[(j + 1) % poly.length]; if (!p || !q) return;
      path(g, [P(p[0], p[1], z0), P(q[0], q[1], z0), P(q[0], q[1], z1), P(p[0], p[1], z1)]); g.fillStyle = 'rgba(142,107,67,.6)'; g.fill();
    });
    if (S.has.includes('balconies') && i >= 1) {
      const e = S.street ?? 0, p = poly[e], q = poly[(e + 1) % poly.length]; if (p && q) {
        const o = .16 * R, a = [p[0] * .7 + q[0] * .3, p[1] * .7 + q[1] * .3], c = [p[0] * .3 + q[0] * .7, p[1] * .3 + q[1] * .7], z = z0 + .1;
        path(g, [P(a[0], a[1], z), P(c[0], c[1], z), P(c[0] + d[0] * o, c[1] + d[1] * o, z), P(a[0] + d[0] * o, a[1] + d[1] * o, z)]); g.fillStyle = 'rgba(89,99,107,.65)'; g.fill();
      }
    }
    if (i === -1) ground();
    if (me) S.posts.forEach((p) => line(P(p.x, p.y, z0), P(p.x, p.y, z1), '#23282d', 5));
  });
  if (S.nexts && S.nexts !== 'unknown') S.touch.forEach((j) => {  // the building next door, as a ghost
    const p = S.outline[j], q = S.outline[(j + 1) % S.outline.length]; if (!p || !q) return; const o = outOf(S.outline, j).n, e = R * .32;
    solid([p, q, [q[0] + o[0] * e, q[1] + o[1] * e], [p[0] + o[0] * e, p[1] + o[1] * e]], 0, ZT * (S.nexts === 'lower' ? .5 : S.nexts === 'taller' ? 1.4 : 1), '142,107,67', .1, .4);
  });
  if (S.stairs) {  // the stairs, through all the floors
    const s = .13 * R, x = S.stairs.x, y = S.stairs.y; solid([[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]], B, ZT, '10,108,255', .14, .7, {edge: '10,108,255'});
  }
  const top = floorPoly(S, n - 1, S.outline), tc = centre(top), zt = ZT, box = (dx, dy, s, z, tone) => solid([[tc[0] + dx - s, tc[1] + dy - s], [tc[0] + dx + s, tc[1] + dy - s], [tc[0] + dx + s, tc[1] + dy + s], [tc[0] + dx - s, tc[1] + dy + s]], zt, zt + z, tone, .6, .9);
  const rs = R * .13 * sizeOf(S, n - 1)[0];
  if (S.roof === 'pitched' || S.roof === 'dome') top.forEach((p, j) => { const c = top[(j + 1) % top.length]; path(g, [P(p[0], p[1], zt), P(c[0], c[1], zt), P(tc[0], tc[1], zt + 2.6)]); g.fillStyle = 'rgba(130,150,165,.4)'; g.fill(); g.strokeStyle = '#23282d'; g.lineWidth = 1; g.stroke(); });
  if (S.roof === 'bars') top.forEach((p) => line(P(p[0], p[1], zt), P(p[0], p[1], zt + 1.6), K.steel, 3));
  if (S.has.includes('tank')) box(-rs * 1.7, rs, rs, 1.8, '91,147,184');
  if (S.has.includes('shed')) box(rs * 1.7, rs, rs * 1.3, 2, '197,154,99');
  if (S.has.includes('garden')) { path(g, top.map((p) => P(tc[0] + (p[0] - tc[0]) * .8, tc[1] + (p[1] - tc[1]) * .8, zt))); g.fillStyle = 'rgba(127,174,90,.6)'; g.fill(); }
  if (S.has.includes('mast')) { const c = [tc[0], tc[1] - rs * 1.6]; line(P(c[0], c[1], zt), P(c[0], c[1], zt + 3), '#23282d', 2.5); }
  if (typeof S.level === 'number' && S.spot) {
    const z0 = zOf(S, S.level), z1 = zOf(S, S.level + 1);
    const x = S.spot.x, y = S.spot.y, a = P(x, y, z0), b = P(x, y, z1);
    line(a, b, '#fff', 9); line(a, b, C.red, 5);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.fillStyle = '#fff'; g.strokeStyle = C.red; g.lineWidth = 3; g.beginPath(); g.arc(m[0], m[1], 6, 0, 7); g.fill(); g.stroke();
  }
  return hits;
}

function drawPlan(cv, S, opt = {}) {
  const [g, w, h] = ctxOf(cv);
  if (!S.outline) return null;
  const a = turn(S), lv = opt.level !== undefined ? opt.level : typeof S.level === 'number' ? S.level : 0, poly = floorPoly(S, lv, S.outline), R = radius(S.outline) * 1.05, pad = opt.pad || 30, k = (Math.min(w, h) / 2 - pad) / R, big = !!opt.big;
  const P = (p) => { const r = rot(p, a); return [w / 2 + r[0] * k, h / 2 - 6 - r[1] * k]; }, M = (x, y) => rot([(x - w / 2) / k, (h / 2 - 6 - y) / k], -a);
  (S.around || []).forEach((o) => { path(g, o.map(P)); g.fillStyle = '#f0f1f2'; g.fill(); g.strokeStyle = '#b6bec4'; g.lineWidth = 1; g.stroke(); });
  if (S.street !== null) { g.fillStyle = '#7f8a92'; const y = h - (big ? 30 : 20); g.fillRect(0, y, w, h); g.fillStyle = '#fff'; g.font = (big ? '700 17px' : '700 12px') + ' ' + FONT; g.textAlign = 'center'; g.fillText('street', w / 2, h - (big ? 9 : 6)); }
  path(g, poly.map(P)); g.fillStyle = lv < 0 ? '#eadfce' : '#fff6e3'; g.fill(); g.lineJoin = 'round'; g.lineWidth = big ? 9 : 6; g.strokeStyle = '#23282d'; g.stroke();
  if (S.hole) { path(g, floorPoly(S, lv, S.hole).map(P)); g.fillStyle = '#dcead0'; g.fill(); g.lineWidth = big ? 6 : 4; g.stroke(); }
  const side = (j, c) => { const p = P(poly[j]), q = P(poly[(j + 1) % poly.length]); g.strokeStyle = c; g.lineWidth = big ? 11 : 7; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  (S.touch || []).forEach((j) => poly[j] && side(j, '#8e6b43'));
  if (S.street !== null && poly[S.street]) side(S.street, C.pick);
  S.near.forEach((key) => {
    const j = S.nearAt[key]; if (typeof j !== 'number' || !poly[j]) return; const o = outOf(poly, j), d = (big ? 26 : 13) / k, c = P([o.m[0] + o.n[0] * d, o.m[1] + o.n[1] * d]);
    if (j !== S.street && !S.touch.includes(j)) side(j, `rgb(${NEAR_TONE[key]})`);
    if (big && !opt.quiet) { g.font = '700 15px ' + FONT; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fffffe'; const x = Math.max(46, Math.min(w - 46, c[0])); g.strokeText(NEAR_SHORT[key], x, c[1] + 5); g.fillStyle = '#23282d'; g.fillText(NEAR_SHORT[key], x, c[1] + 5); }
  });
  if (typeof S.level === 'number' && lv === S.level) S.posts.forEach((p) => { const c = P([p.x, p.y]), z = big ? 8 : 4; g.fillStyle = '#23282d'; g.fillRect(c[0] - z, c[1] - z, 2 * z, 2 * z); });
  if (S.stairs) {
    const c = P([S.stairs.x, S.stairs.y]), s = big ? 17 : 9; g.fillStyle = '#fff'; g.strokeStyle = C.pick; g.lineWidth = big ? 3 : 2; g.fillRect(c[0] - s, c[1] - s, 2 * s, 2 * s); g.strokeRect(c[0] - s, c[1] - s, 2 * s, 2 * s);
    for (let i = 1; i < 4; i++) { const x = c[0] - s + i * s / 2; g.beginPath(); g.moveTo(x, c[1] - s); g.lineTo(x, c[1] + s); g.stroke(); }
  }
  if (opt.north && S.formFrom === 'map') {  // the map's north
    const r = rot([0, 1], a), x = w - 28, y = 34; g.strokeStyle = '#23282d'; g.fillStyle = '#23282d'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - r[0] * 13, y + r[1] * 13); g.lineTo(x + r[0] * 13, y - r[1] * 13); g.stroke();
    g.beginPath(); g.arc(x + r[0] * 13, y - r[1] * 13, 4, 0, 7); g.fill(); g.font = '700 13px ' + FONT; g.textAlign = 'center'; g.fillText('N', x + r[0] * 24, y - r[1] * 24 + 4);
  }
  if (S.spot && !opt.noSpot) { const c = P([S.spot.x, S.spot.y]); g.fillStyle = C.red; g.beginPath(); g.arc(c[0], c[1], big ? 13 : 8, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
  return M;
}
function drawMap(cv, S, list, chosen) {
  const [g, w, h] = ctxOf(cv), R = 48, k = Math.min(w, h) / 2 / R, P = (p) => [w / 2 + p[0] * k, h / 2 - p[1] * k];
  list.forEach((b, i) => {
    path(g, b.outline.map(P)); g.fillStyle = i === chosen ? 'rgba(10,108,255,.55)' : '#d5d9db'; g.fill();
    g.strokeStyle = i === chosen ? C.pick : '#23282d'; g.lineWidth = i === chosen ? 3 : 1.2; g.stroke();
  });
  g.fillStyle = C.red; g.beginPath(); g.arc(w / 2, h / 2, 7, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  return (x, y) => [(x - w / 2) / k, (h / 2 - y) / k];
}

const floorName = (i) => i < 0 ? String(i) : i === 0 ? 'G' : String(i);
// the front of the building as a drawing to tap: floors above, earth and floors below. Each floor is one big button.
function facade(S, mode) {
  const n = S.floors, u = S.under, plus = mode === 'floors', rowH = n + u > 12 ? 30 : 38, W = 320, X = 70, BW = 190, pad = 8;
  const rows = n + u + (plus ? 2 : 0), gy = pad + (n + (plus ? 1 : 0)) * rowH, Hh = pad + rows * rowH + 10;
  let o = `<rect x="0" y="0" width="${W}" height="${gy}" fill="${K.sky}"/><rect x="0" y="${gy}" width="${W}" height="${Hh - gy}" fill="${K.soil}"/><path d="M0 ${gy}H${W}" stroke="${K.grass}" stroke-width="6"/>`;
  const add = (y, key) => `<g data-f="${key}" style="cursor:pointer"><rect x="${X}" y="${y + 2}" width="${BW}" height="${rowH - 5}" rx="6" fill="#fff" stroke="${C.pick}" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${X + BW / 2}" cy="${y + rowH / 2}" r="11" fill="${C.pick}"/><path d="M${X + BW / 2 - 6} ${y + rowH / 2}h12M${X + BW / 2} ${y + rowH / 2 - 6}v12" stroke="#fff" stroke-width="3.5"/></g>`;
  if (plus) o += add(pad, '+');
  for (let i = n - 1; i >= -u; i--) {
    const y = gy - (i + 1) * rowH, cs = mode === 'case', on = mode === 'level' ? S.level === i : mode === 'added' ? S.added.includes(i) : mode === 'tall' && S.tall.includes(i), dead = mode === 'added' && i < 1, fu = FUSES[S.floorUse[i]];
    const fill = on ? (mode === 'level' ? C.red : C.amb) : (mode === 'uses' || cs) && fu ? fu[1] : i < 0 ? '#e5d5bd' : '#f4f5f6', ink = on ? '#fff' : C.ink, sc = on ? '#fff' : C.ink;
    let in_ = '';
    if (i < 0) in_ = [0, 1, 2].map((j) => `<rect x="${X + 22 + j * 64}" y="${y}" width="9" height="${rowH}" fill="${on ? '#fff' : '#b7a183'}" stroke="none"/>`).join('');
    else if (i === 0) in_ = `<rect x="${X + 84}" y="${y + rowH * .25}" width="22" height="${rowH * .75}" fill="#8e6b43" stroke="${sc}" stroke-width="1.5"/>` + [22, 140].map((x) => `<rect x="${X + x}" y="${y + rowH * .25}" width="28" height="${rowH * .45}" fill="${K.glass}" stroke="${sc}" stroke-width="1.5"/>`).join('');
    else in_ = [16, 62, 108, 154].map((x) => `<rect x="${X + x}" y="${y + rowH * .24}" width="20" height="${rowH * .5}" fill="${K.glass}" stroke="${sc}" stroke-width="1.5"/>`).join('');
    o += `<g ${dead ? '' : `data-f="${i}" style="cursor:pointer"`} opacity="${dead ? .45 : 1}"><rect x="${X}" y="${y}" width="${BW}" height="${rowH}" fill="${fill}" stroke="${C.ink}" stroke-width="2"/>${in_}<rect x="${X - 44}" y="${y}" width="44" height="${rowH}" fill="transparent"/><text x="${X - 12}" y="${y + rowH / 2 + 7}" text-anchor="end" font-size="20" font-weight="700" fill="${on ? (mode === 'level' ? C.red : '#b35f00') : C.ink}" stroke="none">${floorName(i)}</text></g>`;
    if (on) o += `<path d="M${X + BW + 14} ${y + rowH / 2}h26m-26 0l9-8m-9 8l9 8" stroke="${mode === 'level' ? C.red : C.amb}" stroke-width="5" fill="none"/>`;
  }
  if (plus) o += add(gy + u * rowH + 2, '-');
  if (mode === 'case') for (let i = n - 1; i >= -u; i--) {
    const y = gy - (i + 1) * rowH, t = [S.added.includes(i) ? 'later' : '', S.tall.includes(i) ? 'higher' : ''].filter(Boolean).join(', ');
    if (S.level === i) o += `<rect x="${X}" y="${y}" width="${BW}" height="${rowH}" fill="${C.red}" fill-opacity=".4" stroke="${C.red}" stroke-width="5"/>`;
    if (t || S.level === i) o += `<text x="${X + BW + 8}" y="${y + rowH / 2 + 5}" font-size="15" font-weight="700" stroke="none" fill="${S.level === i ? C.red : C.amb}">${S.level === i ? 'crack' : t}</text>`;
  }
  if (plus || mode === 'uses') o += man(280, gy, 1) + tree(304, gy);
  return `<svg class="draw" viewBox="0 0 ${W} ${Hh}" style="max-height:560px" fill="none" stroke="${C.ink}" stroke-width="2">${o}</svg>`;
}
const levelWords = (S) => typeof S.level !== 'number' ? 'Floor not known' : S.level < 0 ? 'Underground ' + S.level : S.level === 0 ? 'Ground floor' : 'Floor ' + S.level;
const word = (set, k) => (set[k] ? set[k][0] : 'not known');

const boot = new WeakMap();

export default function (component) {
  if (component.data && component.data.view) return showCase(component);  // the engineer's page (builder_case.js)
  const {parentElement: root, data, setTriggerValue, setStateValue} = component;
  let B = boot.get(root);
  if (!B) { B = make(root); boot.set(root, B); }
  B.send = (n, v) => setTriggerValue(n, v);
  B.keep = (n, v) => setStateValue(n, v);
  B.answer(data || {});
  return () => {};
}

function make(root) {
  const el = document.createElement('div'); el.className = 'bb';
  el.innerHTML = `<style>${CSS}</style><div class="stage"><div class="pane"><canvas class="v3" aria-label="The building in 3D, drag to turn"></canvas><span class="tag">turn me</span></div><div class="pane"><canvas class="vp" aria-label="The floor from above"></canvas><span class="tag t2">from above</span></div></div><div class="chap"></div><div class="q"></div>`;
  root.appendChild(el);
  const v3 = el.querySelector('.v3'), vp = el.querySelector('.vp'), q = el.querySelector('.q'), chap = el.querySelector('.chap');
  let S = fresh(), paintUse = 'home', list = [], chosen = -1, busy = false, msg = '', typing = false, hits = [], seen = null, finished = false;
  try { const k = sessionStorage.getItem('sl-builder-4'); if (k) S = Object.assign(fresh(), JSON.parse(k)); } catch (e) {}
  const view = {yaw: .6, pitch: .45, auto: true}, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = {send() {}, keep() {}, answer};

  function paint() { hits = draw3d(v3, S, view); drawPlan(vp, S); el.querySelector('.t2').textContent = typeof S.level === 'number' ? levelWords(S) : 'from above'; }
  let drag = null;
  v3.addEventListener('pointerdown', (e) => { drag = {x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, far: 0}; view.auto = false; v3.setPointerCapture(e.pointerId); });
  v3.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy));
    view.yaw = drag.yaw + dx * .012; view.pitch = Math.max(.1, Math.min(1.3, drag.pitch + dy * .008)); paint();
  });
  v3.addEventListener('pointerup', (e) => {
    const d = drag; drag = null;
    if (!d || d.far > 8 || S.step !== 'level') return;  // a tap on a floor of the model
    const r = v3.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (let i = hits.length - 1; i >= 0; i--) if (hits[i].polys.some((p) => within(x, y, p))) { setLevel(hits[i].i); show(); break; }
  });
  v3.addEventListener('pointercancel', () => { drag = null; });
  (function loop() { if (!el.isConnected && B.was) return; if (el.isConnected) B.was = true; if (view.auto && !calm && S.outline && !document.hidden) { view.yaw += .006; paint(); } requestAnimationFrame(loop); })();
  if (window.ResizeObserver) new ResizeObserver(paint).observe(el);
  new MutationObserver(() => { if (el.isConnected) show(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-sl-mode']});

  function setLevel(i) { if (S.level !== i) { S.spot = null; S.posts = []; S.postsSaid = false; } S.level = i; }
  function save() { try { sessionStorage.setItem('sl-builder-4', JSON.stringify(S)); } catch (e) {} }
  function next(step) { S.trail.push(S.step); S.step = step; msg = ''; save(); show(true); }
  const on_ = () => next(after(S, S.step));
  function undone() { if (finished) { finished = false; B.keep('building', null); } }
  function back() { if (S.trail.length) { S.step = S.trail.pop(); if (S.step === 'nearside' && S.trail.length) S.step = S.trail.pop(); undone(); msg = ''; save(); show(true); } }
  function say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en'; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }

  const pic = (key, art, words, on) => `<button class="pic${on ? ' on' : ''}" data-k="${key}" ${on !== undefined ? `aria-pressed="${!!on}"` : ''}>${art}<span>${words}</span></button>`;
  const set = (o, cur) => `<div class="grid">${Object.keys(o).map((k) => pic(k, pic0(o[k][1]), o[k][0], cur === undefined ? undefined : Array.isArray(cur) ? cur.includes(k) : cur === k)).join('')}</div>`;
  const unknown = (w = "I don't know") => `<button class="plain" data-k="unknown">${w}</button>`;
  function page(title, body) {
    const ch = chapterOf(S.step), skip = (ch === 1 || ch === 2) && S.step !== 'floors';
    el.classList.toggle('lite', !isDark());
    q.innerHTML = tint(`<div class="head">${S.trail.length ? '<button class="back" aria-label="Back"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 4l-8 8 8 8"/></svg></button>' : ''}<h2>${title}</h2><button class="say" aria-label="Read aloud"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l6 5V4L8 9z"/><path d="M18 8c2 2 2 6 0 8"/></svg></button></div>${body}<div class="msg" role="status">${msg}</div>${skip ? `<button class="skip">Skip to: ${FLOW[ch + 1][0].toLowerCase()} →</button>` : ''}`);
    const sk = q.querySelector('.skip'); if (sk) sk.onclick = () => next(ch === 2 && !S.floorsSaid ? 'floors' : FLOW[ch + 1][1][0][0]);
    const b = q.querySelector('.back'); if (b) b.onclick = back;
    q.querySelector('.say').onclick = () => say([title].concat([...q.querySelectorAll('.pic span')].map((s) => s.textContent)).join('. '));
  }
  const on = (f) => q.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => f(b.dataset.k); });
  const go = (f) => { const b = q.querySelector('.go'); if (b) b.onclick = f; };
  const taps = (f) => q.querySelectorAll('[data-f]').forEach((n) => { n.onclick = () => f(n.dataset.f); });
  // one question answered by one picture
  const choose = (title, o, key) => { page(title, set(o, S[key]) + unknown()); on((k) => { S[key] = k; on_(); }); };
  const several = (title, o, key, then) => {
    page(title, `${set(o, S[key])}<button class="go">${S[key].length ? 'Done' : 'None of these'}</button>${unknown()}`);
    on((k) => {
      if (k === 'unknown') { S[key] = []; S[key + 'Said'] = false; if (then) then(); on_(); return; }
      S[key] = S[key].includes(k) ? S[key].filter((a) => a !== k) : S[key].concat(k);
      const b = q.querySelector(`[data-k="${k}"]`); b.classList.toggle('on'); b.setAttribute('aria-pressed', S[key].includes(k)); q.querySelector('.go').textContent = S[key].length ? 'Done' : 'None of these'; paint();
    });
    go(() => { S[key + 'Said'] = true; if (then) then(); on_(); });
  };
  const planTap = (f, opt) => { const cv = q.querySelector('.plan'), M = drawPlan(cv, S, Object.assign({big: true, pad: 48}, opt)); cv.onclick = (e) => { const r = cv.getBoundingClientRect(), [x, y] = M(e.clientX - r.left, e.clientY - r.top); f(x, y); show(); }; };
  const planPage = '<canvas class="draw plan" aria-label="The floor from above"></canvas>';

  function ask(kind, extra) { busy = true; msg = kind === 'place' ? 'Looking for the place…' : 'Looking at the map…'; B.ticket = Date.now() + Math.random(); B.send('ask', Object.assign({kind, ticket: B.ticket}, extra)); show(); }
  function answer(d) {
    const c = d.crack || null;  // what the photo showed, after it was read (builder.crack_card)
    if (JSON.stringify(c) !== JSON.stringify(B.crack || null)) { B.crack = c; if (S.step === 'end') show(); }
    const r = d.reply;
    if (!r || r.ticket === undefined || r.ticket === seen || r.ticket !== B.ticket) return;
    seen = r.ticket; busy = false; msg = '';
    if (r.lat !== undefined && r.lat !== null) { S.lat = r.lat; S.lon = r.lon; }
    if (r.found && (r.buildings || []).length) { list = r.buildings; chosen = list.findIndex((b) => b.contains); if (S.step === 'where') next('pick'); else show(); }
    else if (r.reason === 'no_such_place') { msg = 'We did not find this place. Try again, or skip.'; show(); }
    else if (S.step === 'where') { list = []; next('pick'); if (r.reason === 'unavailable') { msg = 'The map does not answer now. Choose a shape.'; show(); } }
  }
  // a new outline: what was placed on the old one no longer means anything
  function outline(o) { Object.assign(S, {hole: null, around: [], mapFloors: null, mapYear: null, floors: 1, floorsSaid: false, under: 0, floorUse: {}, tall: [], tallSaid: false, added: [], addedSaid: null}, PLACED(), o); on_(); }

  const pages = {
    where() {
      page('Where is the building?', (typing
        ? `<input class="addr" type="text" aria-label="Street and city" placeholder="Street and city" maxlength="200"><button class="go" ${busy ? 'disabled' : ''}>Find</button>`
        : `<div class="grid">${pic('gps', I.here, 'I am there now')}${pic('type', I.type, 'Write the address')}</div>`)
        + `<button class="plain" data-k="skip">Skip</button><p class="small">Your place is sent to OpenStreetMap, a public map, to find your building. Engineers see it only if you share it.</p>`);
      on((k) => {
        if (busy && k !== 'skip') return;
        if (k === 'skip') { busy = false; B.ticket = null; list = []; next('pick'); }
        else if (k === 'type') { typing = true; show(); }
        else {
          if (!navigator.geolocation) { msg = 'This phone does not give its place here.'; show(); return; }
          busy = true; msg = 'Asking the phone…'; show();
          navigator.geolocation.getCurrentPosition((p) => { S.lat = p.coords.latitude; S.lon = p.coords.longitude; S.from = 'phone'; S.acc = Math.round(p.coords.accuracy); ask('near', {lat: S.lat, lon: S.lon}); },
            (e) => { busy = false; msg = e.code === 1 ? 'The phone did not allow it. Write the address, or skip.' : 'The phone did not find its place. Write the address, or skip.'; show(); }, {enableHighAccuracy: true, timeout: 15000});
        }
      });
      go(() => { const t = q.querySelector('.addr').value.trim(); if (t.length < 3) return; S.from = 'address'; ask('place', {text: t}); });
    },
    pick() {
      if (list.length) {
        page('Tap your building', `<canvas class="draw map" aria-label="Map of the buildings around you"></canvas><button class="go" ${chosen < 0 ? 'disabled' : ''}>This one</button><button class="plain" data-k="none">My building is not here</button><p class="small">The red dot is the place you gave. © OpenStreetMap contributors</p>`);
        const cv = q.querySelector('.map'), M = drawMap(cv, S, list, chosen);
        cv.onclick = (e) => {
          const r = cv.getBoundingClientRect(), [x, y] = M(e.clientX - r.left, e.clientY - r.top); let i = list.findIndex((b) => within(x, y, b.outline));
          if (i < 0) list.forEach((b, j) => { const d = nearEdge(x, y, b.outline).d; if (d < 5 && (i < 0 || d < nearEdge(x, y, list[i].outline).d)) i = j; });
          if (i >= 0) { chosen = i; show(); }
        };
        on(() => { list = []; show(); });
        go(() => {
          const b = list[chosen], c = centre(b.outline), move = (o) => o.map((p) => [p[0] - c[0], p[1] - c[1]]);
          outline({outline: simple(move(b.outline)), around: list.filter((_, j) => j !== chosen).map((o) => move(o.outline)), mapFloors: b.storeys, mapYear: b.year_built, formFrom: 'map', floors: Math.max(1, Math.min(MAX_FLOORS, b.storeys || 1))});
        });
      } else {
        const art = (k) => pic0(rc(0, 0, 160, 120, '#eaf1f6', 'stroke="none"') + `<path fill-rule="evenodd" d="${FORMS[k].map((o) => 'M' + o.map((a) => (80 + a[0] * 5.4).toFixed(1) + ' ' + (60 - a[1] * 5.4).toFixed(1)).join('L') + 'z').join('')}" fill="${K.hi}" stroke-width="4"/>`);
        page('Which shape, seen by a bird?', `<div class="grid">${Object.keys(FORMS).map((k) => pic(k, art(k), FORM_WORDS[k])).join('')}</div>${unknown()}`);
        on((k) => { const f = FORMS[k] || FORMS.block; outline({outline: f[0], hole: f[1] || null, formFrom: k === 'unknown' ? 'unknown' : 'you'}); });
      }
    },
    street() {
      page('Tap the side of the street', `${planPage}<button class="go" ${S.street === null ? 'disabled' : ''}>The street is here</button>${unknown()}`);
      planTap((x, y) => { S.street = nearEdge(x, y, S.outline).i; S.spot = null; S.touch = S.touch.filter((j) => j !== S.street); view.yaw = .5; }, {noSpot: true, level: 0});
      go(on_); on(() => { S.street = null; on_(); });
    },
    near() { several('What is around the building? Tap all', NEARS, 'near', () => { S.nearAt = {}; }); },
    nearside() {
      const key = S.near.find((k) => ON_SIDE.includes(k) && S.nearAt[k] === undefined);
      if (!key) { on_(); return; }
      page('On which side is this?', `<div class="one">${pic0(NEARS[key][1], NEARS[key][0])}<b>${NEARS[key][0]}</b></div>${planPage}${unknown()}`);
      planTap((x, y) => { S.nearAt[key] = nearEdge(x, y, S.outline).i; }, {noSpot: true, level: 0});
      on(() => { S.nearAt[key] = null; show(true); });
    },
    touch() {
      page('Tap the sides that touch another building', `${planPage}<button class="go" ${S.touch.length ? '' : 'disabled'}>These sides</button><button class="plain" data-k="none">It stands alone</button>${unknown()}`);
      planTap((x, y) => { const i = nearEdge(x, y, S.outline).i; if (i !== S.street) S.touch = S.touch.includes(i) ? S.touch.filter((j) => j !== i) : S.touch.concat(i); }, {noSpot: true, level: 0});
      go(() => { S.touchSaid = true; on_(); }); on((k) => { S.touch = []; S.nexts = null; S.touchSaid = k === 'none'; on_(); });
    },
    nexts() { choose('How high is the building that touches? Yours is orange', NEXTS, 'nexts'); },
    ground() { choose('How is the land?', GROUNDS, 'ground'); },
    soil() { choose('What is the ground made of?', SOILS, 'soil'); },
    use() { choose('What is this building?', USES, 'use'); },
    blocks() { choose('One building, or parts together? Yours is orange', BLOCKS, 'blocks'); },
    age() { choose('How old is it?', AGES, 'age'); },
    floors() {
      page('Tap + until it looks like your building', `<div class="num"><b>${S.floors}</b>above <b>${S.under}</b>underground</div>${facade(S, 'floors')}<button class="go">It looks right</button><p class="small">${S.mapFloors ? 'The map says ' + S.mapFloors + '. Change it if it is wrong. ' : ''}G is the ground floor. Tap a floor to take away the ones after it.</p>`);
      taps((f) => {
        if (f === '+') S.floors = Math.min(MAX_FLOORS, S.floors + 1); else if (f === '-') S.under = Math.min(MAX_UNDER, S.under + 1);
        else if (+f >= 0) S.floors = +f + 1; else S.under = S.under === -f ? -f - 1 : -f;  // the deepest one: take it away
        S.added = S.added.filter((a) => a < S.floors); S.tall = S.tall.filter((a) => a < S.floors && a >= -S.under); Object.keys(S.floorUse).forEach((a) => { if (+a >= S.floors || +a < -S.under) delete S.floorUse[a]; }); if (typeof S.level === 'number' && (S.level >= S.floors || S.level < -S.under)) { S.level = null; S.spot = null; }
        undone(); show();
      });
      go(() => { S.floorsSaid = true; on_(); });
    },
    uses() {
      page('What is on each floor?', `<div class="chips">${Object.keys(FUSES).map((k) => `<button data-c="${k}" class="${paintUse === k ? 'on' : ''}" style="background:${FUSES[k][1]}">${FUSES[k][0]}</button>`).join('')}</div>${facade(S, 'uses')}<button class="go">Done</button>${unknown()}<p class="small">Pick a colour, then tap the floors.</p>`);
      q.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { paintUse = b.dataset.c; show(); }; });
      taps((f) => { if (S.floorUse[f] === paintUse) delete S.floorUse[f]; else S.floorUse[f] = paintUse; show(); });
      go(on_); on(() => { S.floorUse = {}; on_(); });
    },
    tall() {
      page('Is a floor higher than the others?', `${facade(S, 'tall')}<button class="go" ${S.tall.length ? '' : 'disabled'}>This one is higher</button><button class="plain" data-k="no">No, all the same</button>${unknown()}`);
      taps((f) => { const i = +f; S.tall = S.tall.includes(i) ? S.tall.filter((a) => a !== i) : S.tall.concat(i); show(); });
      go(() => { S.tallSaid = true; on_(); }); on((k) => { S.tall = []; S.tallSaid = k === 'no'; on_(); });
    },
    added() {
      page('Was a floor built later, on top?', `${facade(S, 'added')}<button class="go" ${S.added.length ? '' : 'disabled'}>These were built later</button><button class="plain" data-k="no">No</button>${unknown()}`);
      taps((f) => { const i = +f; S.added = S.added.includes(i) ? S.added.filter((a) => a !== i) : S.added.concat(i); show(); });
      go(() => { S.addedSaid = 'yes'; on_(); });
      on((k) => { S.added = []; S.addedSaid = k; on_(); });
    },
    base() { choose('What is at the bottom?', BASES, 'base'); },
    upper() { choose('How does it go up?', UPPERS, 'upper'); },
    roof() { choose('What roof does it have?', ROOFS, 'roof'); },
    frame() { choose('What carries it?', FRAMES, 'frame'); },
    stairs() {
      page('Tap where the stairs are', `${planPage}<button class="go" ${S.stairs ? '' : 'disabled'}>Here</button><button class="plain" data-k="none">No stairs</button>${unknown()}`);
      planTap((x, y) => { const n = nearEdge(x, y, S.outline); S.stairs = within(x, y, S.outline) ? {x, y} : {x: n.x, y: n.y}; }, {noSpot: true, level: 0});
      go(on_); on(() => { S.stairs = null; on_(); });
    },
    has() { several('What does it have? Tap all', HAS, 'has'); },
    past() { several('What happened to it? Tap all', PAST, 'past'); },
    state() { several('How is it now? Tap all', STATES, 'state'); },
    level() {
      page('Which floor has the crack?', `${facade(S, 'level')}<button class="go" ${typeof S.level === 'number' ? '' : 'disabled'}>This floor</button>${unknown()}`);
      taps((f) => { setLevel(+f); show(); });
      go(on_); on(() => { setLevel(null); on_(); });
    },
    room() { choose('Where are you on this floor?', ROOMS, 'room'); },
    posts() {
      page('Tap each post you can see', `${planPage}<button class="go" ${S.posts.length ? '' : 'disabled'}>These posts</button><button class="plain" data-k="none">I see none</button>${unknown()}<p class="small">A post is thick, from the floor to the ceiling. Tap it again to take it away.</p>`);
      planTap((x, y) => {
        const poly = floorPoly(S, S.level, S.outline), R = radius(poly), i = S.posts.findIndex((p) => Math.hypot(p.x - x, p.y - y) < R * .1);
        if (i >= 0) S.posts.splice(i, 1); else if (within(x, y, poly)) S.posts.push({x, y}); else { const n = nearEdge(x, y, poly); if (n.d < R * .2) S.posts.push({x: n.x, y: n.y}); }
      }, {noSpot: true});
      go(() => { S.postsSaid = true; on_(); }); on((k) => { S.posts = []; S.postsSaid = k === 'none'; on_(); });
    },
    spot() {
      page('Tap where the crack is', `${planPage}<button class="go" ${S.spot ? '' : 'disabled'}>Here</button>${unknown()}<p class="small">Blue is the street side.${S.stairs ? ' The small box is the stairs.' : ''}${S.touch.length ? ' Brown sides touch another building.' : ''}</p>`);
      planTap((x, y) => {
        const poly = floorPoly(S, S.level, S.outline), n = nearEdge(x, y, poly), R = radius(poly);
        if (!within(x, y, poly) || n.d < R * .16) {
          const p = poly[n.i], z = poly[(n.i + 1) % poly.length], L = Math.hypot(z[0] - p[0], z[1] - p[1]), c = Math.min(n.t, 1 - n.t) * L < R * .16, v = n.t < .5 ? p : z;
          S.spot = {x: c ? v[0] : n.x, y: c ? v[1] : n.y, kind: c ? 'corner' : 'outer wall', street: n.i === S.street, touch: S.touch.includes(n.i)};
        } else S.spot = {x, y, kind: 'inside', street: false, touch: false};
      });
      go(on_); on(() => { S.spot = null; on_(); });
    },
    end() {
      const who = (a) => `<em>${a === 'map' ? 'from the map' : a === 'both' ? 'the map and you agree' : a === 'phone' ? "from the phone's place" : a === 'address' ? 'from the address' : a ? 'you said' : 'not known'}</em>`;
      const low = (t) => t.toLowerCase(), list_ = (o, ks) => ks.map((k) => low(o[k][0])).join('; '), c = B.crack, row = (t, v) => (v ? `<span><i>${t}</i> ${v}</span>` : ''), w1 = (o, k) => (o[k] ? low(o[k][0]) : '');
      const near = S.near.map((k) => low(NEARS[k][0]) + (typeof S.nearAt[k] === 'number' ? (S.nearAt[k] === S.street ? ' (street side)' : ' (side ' + (S.nearAt[k] + 1) + ')') : '')).join('; ');
      const spot = S.spot ? (S.spot.kind === 'inside' ? 'inside the building' : S.spot.kind + (S.spot.street ? ', street side' : '') + (S.spot.touch ? ', side that touches another building' : '')) : '';
      const uses = Object.keys(FUSES).map((k) => { const f = Object.keys(S.floorUse).filter((i) => S.floorUse[i] === k).map(Number).sort((a, b) => a - b); return f.length ? low(FUSES[k][0]) + ': ' + f.map(floorName).join(', ') : ''; }).filter(Boolean).join('; ');
      const above = typeof S.level === 'number' && S.floorsSaid ? S.floors - 1 - S.level : null;
      const card = (cls, title, body, w) => `<div class="card">${cls}<div><b>${title}</b>${body || '<span>Not known</span>'}${w}</div></div>`, cv_ = (n) => `<canvas class="${n}"></canvas>`;
      page('This is your building', `<div class="chain">
        ${card(cv_('c1'), 'City', row('Place', S.lat !== null ? S.lat.toFixed(4) + ', ' + S.lon.toFixed(4) : ''), who(S.lat !== null ? S.from : null))}
        ${card(cv_('c4'), 'Around', row('Near', near || (S.nearSaid ? 'nothing told' : '')) + row('Touches', S.touchSaid ? (S.touch.length ? S.touch.length + (S.touch.length > 1 ? ' sides' : ' side') + (NEXTS[S.nexts] ? ', ' + w1(NEXTS, S.nexts) : '') : 'stands alone') : '') + row('Land', w1(GROUNDS, S.ground)) + row('Ground', w1(SOILS, S.soil)), who(S.nearSaid || S.touchSaid || GROUNDS[S.ground] || SOILS[S.soil] ? 'you' : null))}
        ${card(cv_('c2'), USES[S.use] ? USES[S.use][0] : 'Building', row('Floors', S.floorsSaid ? S.floors + (S.under ? ' and ' + S.under + ' underground' : '') + (S.added.length ? ', built later: ' + S.added.map(floorName).join(', ') : '') + (S.tall.length ? ', higher: ' + S.tall.map(floorName).join(', ') : '') : '') + row('On them', uses) + row('Parts', w1(BLOCKS, S.blocks)) + row('Age', (w1(AGES, S.age)) + (S.mapYear ? ' (the map says ' + S.mapYear + ')' : '')) + row('Bottom', w1(BASES, S.base)) + row('Form', w1(UPPERS, S.upper)) + row('Roof', w1(ROOFS, S.roof)) + row('Carried by', w1(FRAMES, S.frame)) + row('Has', list_(HAS, S.has)) + row('Happened', list_(PAST, S.past)) + row('Now', list_(STATES, S.state)), who(S.floorsSaid ? (S.mapFloors === S.floors ? 'both' : 'you') : null))}
        ${card(cv_('c3'), levelWords(S), row('Room', w1(ROOMS, S.room)) + row('Crack', spot) + row('Above it', above !== null ? above + ' floor' + (above === 1 ? '' : 's') : '') + row('Posts shown', S.postsSaid ? String(S.posts.length) : ''), who(typeof S.level === 'number' ? 'you' : null))}
        ${card(c ? pic0((E[c.part] || E.unknown).b() + ((crackOf(c.part, c.key) || [])[3] || '')) : pic0(CAMERA), 'Element and crack', `<span>${c ? c.words : 'The photos will show them.'}</span>`, c ? '<em>from the photos</em>' : '')}</div>
        <button class="go">${finished ? 'Photo: see below ↓' : 'Now photograph the crack'}</button><button class="plain" data-k="again">Start again</button><p class="small">A drawing, not to scale. It shows what you told us; an engineer checks it.</p>`);
      const mini = (s, f) => { const cv = q.querySelector(s); if (cv) f(cv); };
      mini('.c1', (cv) => { const [g, w, h] = ctxOf(cv), k = Math.min(w, h) / 2 / 46, P = (p) => [w / 2 + p[0] * k, h / 2 - p[1] * k];
        (S.around || []).forEach((o) => { path(g, o.map(P)); g.fillStyle = '#c3c9cd'; g.fill(); }); path(g, S.outline.map(P)); g.fillStyle = C.pick; g.fill(); });
      mini('.c2', (cv) => draw3d(cv, S, {yaw: .6, pitch: .4})); mini('.c3', (cv) => drawPlan(cv, S, {pad: 26})); mini('.c4', (cv) => drawPlan(cv, S, {pad: 50, big: true, noSpot: true, level: 0}));
      go(() => { if (!finished) { finished = true; B.keep('building', exportS()); show(); } setTimeout(() => el.scrollIntoView({block: 'end', behavior: 'smooth'}), 900); });
      on(() => { S = fresh(); list = []; chosen = -1; typing = false; finished = false; view.auto = true; save(); B.keep('building', null); show(true); });
    },
  };
  function exportS() {
    const keys = 'lat lon from outline hole street ground soil use blocks age under base upper roof frame stairs level room spot nexts'.split(' '), o = {version: 4};
    keys.forEach((k) => { o[k] = S[k] ?? null; });
    ['has', 'past', 'state', 'near', 'touch', 'tall', 'posts'].forEach((k) => { o[k] = S[k + 'Said'] ? S[k] : null; });
    return Object.assign(o, {accuracy_m: S.acc ?? null, outline_from: S.formFrom, floors: S.floorsSaid ? S.floors : null, floors_map: S.mapFloors, year_map: S.mapYear ?? null, around: S.around, floor_use: S.floorUse, near_at: S.nearAt, added: S.added, added_said: S.addedSaid, to_scale: false, said_by: 'resident'});
  }
  function show(moved) {
    const ch = chapterOf(S.step);
    chap.innerHTML = FLOW.map(([name, st], c) => { const part = c < ch || S.step === 'end' ? 1 : c > ch ? 0 : (st.findIndex(([k]) => k === S.step) + .15) / st.length; return `<span class="${c === ch ? 'now' : ''}"><i><b style="width:${Math.round(part * 100)}%"></b></i>${name}</span>`; }).join('');
    (pages[S.step] || pages.where)(); paint(); save();
    if (moved && el.getBoundingClientRect().top < 0) el.scrollIntoView({block: 'start'});
  }
  if (!pages[S.step] || (S.step === 'pick' && !S.outline)) { S.step = 'where'; S.trail = []; }
  show();
  return B;
}
