// The drawings of the building builder (spec/features/building_builder.md). All ours, drawn in code, viewBox 160 x 120.
// Every crack type = the element's own drawing + the crack in red, so nothing is named by a technical word.
const C = {pick: '#0a6cff', red: '#e0112b', amb: '#f08a00', ink: '#23282d', mut: '#6b747d'};
const K = {f: '#d5d9db', t: '#eef0f1', d: '#aeb5ba', sky: '#dbeaf4', soil: '#b08a5e', soil2: '#8e6b43', wood: '#d8c4a4', glass: '#9fd0ea', grass: '#7fae5a', hi: '#ffb13d', hid: '#e08a10', room: '#f4f2ee', rust: '#b5561d', wet: '#5b93b8', steel: '#7b4a22'};
const pic0 = (inner, label) => `<svg viewBox="0 0 160 120" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
const rc = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const pl = (pts, f, o = '') => `<path d="M${pts}z" fill="${f}" ${o}/>`;
const ln = (d, c = C.ink, w = 2, o = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${o}/>`;
const cr = (d, w = 3.6) => `<path d="${d}" stroke="#fff" stroke-width="${w + 4}" opacity=".75"/><path d="${d}" stroke="${C.red}" stroke-width="${w}"/>`;
const rust = (d, w = 11) => `<path d="${d}" stroke="${K.rust}" stroke-width="${w}" opacity=".5"/>`;
const hole = (d) => `<path d="${d}" fill="#8b8378" stroke="${C.red}" stroke-width="3"/>`;
const bars = (d) => `<path d="${d}" stroke="${K.steel}" stroke-width="5"/>`;
const wet = (d) => `<path d="${d}" fill="${K.wet}" fill-opacity=".55" stroke="none"/>`;
const white = (d) => `<path d="${d}" stroke="#fff" stroke-width="9" opacity=".95"/>`;
const arrow = (d) => `<path d="${d}" stroke="${C.pick}" stroke-width="4"/>`;
const man = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.ink}" stroke-width="3.4"><circle cx="0" cy="-31" r="5.5" fill="${C.ink}"/><path d="M0-24V-11M0-11L-6 0M0-11L6 0M-8-19H8"/></g>`;
const tree = (x, y) => `<path d="M${x} ${y}v-12" stroke="${K.soil2}" stroke-width="3"/><circle cx="${x}" cy="${y - 18}" r="8" fill="${K.grass}" stroke="none"/>`;
const net = (x, y, w, h) => { const p = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * h).toFixed(1)}`;
  return `M${p(0, .3)}L${p(.22, .38)}L${p(.3, .05)}M${p(.22, .38)}L${p(.18, .72)}L${p(.02, .85)}M${p(.18, .72)}L${p(.42, .85)}L${p(.4, 1)}M${p(.42, .85)}L${p(.56, .55)}L${p(.22, .38)}M${p(.56, .55)}L${p(.62, .2)}L${p(.3, .05)}M${p(.62, .2)}L${p(.82, 0)}M${p(.56, .55)}L${p(.8, .7)}L${p(.76, 1)}M${p(.8, .7)}L${p(1, .6)}M${p(.62, .2)}L${p(.9, .32)}L${p(1, .28)}M${p(.9, .32)}L${p(.8, .7)}`; };

// ---------- the elements: base drawing, the box to tap (x0, y0, x1, y1), words ----------
const ROOM = rc(0, 0, 160, 120, K.room, 'stroke="none"');
const roomBack = (wall) => pl('0 0L14 16H146L160 0', K.t) + pl('0 120L14 104H146L160 120', K.wood) + pl('0 0L14 16V104L0 120', K.d) + pl('160 0L146 16V104L160 120', K.d) + rc(14, 16, 132, 88, wall);
const CEIL = (f = K.f) => rc(0, 0, 160, 120, K.room, 'stroke="none"') + pl('0 0H6L36 84V120H0', K.d) + pl('160 0H154L124 84V120H160', K.d) + rc(36, 84, 88, 36, '#e7e4de') + pl('6 4H154L124 84H36', f);
const FLOORB = (f, back) => back + pl('36 36H124L154 114H6', f);
const E = {
  wall: {w: 'Wall', box: [14, 16, 146, 104], b: (f = K.f) => ROOM + roomBack(f)},
  post: {w: 'Post (column)', box: [56, 12, 104, 108], b: (f = K.f) => ROOM + pl('0 0H160V12H0', K.t) + pl('0 108H160V120H0', K.wood) + rc(56, 12, 36, 96, f) + pl('92 12H104V108H92', f === K.f ? K.d : K.hid)},
  beam: {w: 'Beam (thick line above your head)', box: [6, 20, 154, 58], b: (f = K.f) => ROOM + pl('0 8H160V20H0', K.t) + rc(6, 58, 20, 58, K.d) + rc(134, 58, 20, 58, K.d) + pl('26 58H134L128 66H32', f === K.f ? '#8d959b' : K.hid) + rc(6, 20, 148, 38, f)},
  ceil: {w: 'Ceiling', box: [6, 4, 154, 84], b: (f = K.f) => CEIL(f)},
  stairs: {w: 'Stairs', box: [12, 24, 154, 110], b: (f = K.f) => ROOM + pl('0 110H160V120H0', K.wood) + `<path d="M12 110V94H36V77H60V60H84V43H108V26H154V44H120L34 110z" fill="${f}"/>` + (f === K.f ? '' : man(48, 76, .8))},
  balcony: {w: 'Balcony', box: [44, 60, 152, 78], b: (f = K.f) => rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(4, 2, 42, 116, K.t) + rc(14, 26, 22, 36, K.glass) + rc(46, 62, 106, 14, f) + ln('M54 62V32M78 62V32M102 62V32M126 62V32M148 62V32M50 32H152', C.mut, 3) + (f === K.f ? '' : man(114, 62, .85))},
  roof: {w: 'Flat roof', box: [6, 36, 154, 114], b: (f = K.f) => FLOORB(f, rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('30 26H130V36H30', K.d)) + pl('6 114L30 36V26L0 100V114', K.d) + pl('154 114L130 36V26L160 100V114', K.d)},
  unknown: {w: 'Not known', box: [14, 16, 146, 104], b: () => ROOM + rc(14, 16, 132, 88, K.f)},
};
// ---------- the cracks, per element: [key, plain words, drawing] ----------
const G1 = 1, G2 = 2, G3 = 3;

const CRACKS = {
  wall: [
    [G1, 'w_up', 'Straight up', cr('M82 18l-4 20 5 22-4 20 3 22')],
    [G1, 'w_flat', 'Flat, in the middle', cr('M16 60l28-4 26 6 30-5 44 4')],
    [G1, 'w_slant', 'Slanted', cr('M24 98L52 76l20-8 24-26 38-22')],
    [G2, 'w_net', 'Like a net', cr(net(18, 20, 124, 80), 3)],
    [G3, 'w_fallen', 'Plaster has fallen', hole('M48 34l26-10 34 8 10 28-18 28-38 4-22-22z')],
  ],
  post: [
    [G1, 'p_slant', 'Slanted', cr('M58 82l14-18 18-26')],
    [G1, 'p_flat', 'Flat, in the middle', cr('M58 60l12-3 10 5 12-3 10 1')],
    [G1, 'p_along', 'Straight up, along it', cr('M74 14l3 30-4 30 3 32')],
    [G2, 'p_net', 'Like a net', cr(net(58, 22, 32, 76), 2.6)],
    [G3, 'p_fallen', 'A piece has fallen', hole('M56 46l18-6 18 8 2 24-16 10-22-6z')],
  ],
  beam: [
    [G1, 'b_slant', 'Slanted, near one end', cr('M28 57l16-14 18-20')],
    [G1, 'b_mid', 'Up from below, in the middle', cr('M80 58l3-12-4-10 2-8')],
    [G1, 'b_along', 'Flat, along the bottom', cr('M12 52l36 1 34-3 40 3 26-2')],
    [G2, 'b_net', 'Like a net', cr(net(34, 22, 92, 34), 2.6)],
    [G3, 'b_fallen', 'A piece has fallen from below', hole('M50 66l4-18 24-6 28 6 6 18z')],
  ],
  ceil: [
    [G2, 'c_net', 'Like a net', cr(net(44, 12, 72, 62), 2.6)],
    [G3, 'c_fallen', 'A piece has fallen', hole('M54 26l30-12 28 12 4 24-30 16-34-10z')],
  ],
};
const crackOf = (part, key) => (CRACKS[part] || []).find((c) => c[1] === key) || null;

