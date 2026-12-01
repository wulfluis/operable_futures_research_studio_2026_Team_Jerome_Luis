// The drawings of the building builder (spec/features/building_builder.md). All ours, drawn in code, viewBox 160 x 120.
// Every crack type = the element's own drawing + the crack in red, so nothing is named by a technical word.
const C = {pick: '#0a6cff', red: '#e0112b', amb: '#f08a00', ink: '#23282d', mut: '#6b747d'};
const K = {f: '#d5d9db', t: '#eef0f1', d: '#aeb5ba', sky: '#dbeaf4', soil: '#b08a5e', soil2: '#8e6b43', wood: '#d8c4a4', glass: '#9fd0ea', grass: '#7fae5a', hi: '#ffb13d', hid: '#e08a10', room: '#f4f2ee', rust: '#b5561d', wet: '#5b93b8', steel: '#7b4a22'};
// the same drawings in the app's dark look: each light colour and what it becomes (theme.py, PHONE_DARK_TOKENS)
const DARK = {'#23282d': '#e6ebf1', '#6b747d': '#8f99a6', '#0a6cff': '#22d3ee', '#e0112b': '#ff4d6a', '#f08a00': '#ffb224', '#fffffe': '#0b0d11',
  '#dbeaf4': '#161d26', '#f4f2ee': '#1b2027', '#d5d9db': '#4b5663', '#eef0f1': '#5d6977', '#aeb5ba': '#36404b', '#c9c4ba': '#272d36', '#59636b': '#333c46', '#eaf1f6': '#161d26',
  '#b08a5e': '#5e4930', '#8e6b43': '#8a6a45', '#d8c4a4': '#4a4032', '#9fd0ea': '#2b7f9c', '#7fae5a': '#4b7438', '#ffb13d': '#ffb224', '#e08a10': '#c98718', '#5b93b8': '#3aa0d0', '#7b4a22': '#d59a63',
  '#c98f6b': '#94583c', '#8c5c3c': '#5a3522', '#8d959b': '#707b88', '#3d444a': '#10141a', '#e6f0ff': '#15252c', '#e3edf3': '#465362', '#e9f2f6': '#465362', '#e7e4de': '#282e37', '#e9e6df': '#282e37',
  '#f4f5f6': '#465260', '#e5d5bd': '#54462f', '#b7a183': '#7d6a4e', '#8b8378': '#241f1c', '#c59a63': '#96733f', '#c59a6a': '#96734a', '#8a6535': '#5c4322', '#b98b5e': '#84603c', '#c9bfa8': '#857b64', '#7c7260': '#4a4335',
  '#9aa1a6': '#59646f', '#5f676d': '#343d47', '#ecd9a6': '#a08c58', '#cbb06a': '#75632f', '#a78a45': '#5d4b1f', '#6f4d2c': '#3c2814', '#8a7350': '#4f422d', '#9aa7b0': '#66717d', '#c3c9cd': '#333c46',
  '#f0f1f2': '#1d232b', '#b6bec4': '#39424d', '#7f8a92': '#46505b', '#eadfce': '#33291f', '#fff6e3': '#262c35', '#dcead0': '#2c4125', '#9aa4ad': '#566170', '#b35f00': '#ffb224',
  'rgba(35,40,45,': 'rgba(228,234,241,', 'rgba(255,255,255,.35)': 'rgba(255,255,255,.05)', 'rgba(10,108,255,': 'rgba(34,211,238,', 'rgba(130,150,165,': 'rgba(120,190,215,'};
const isDark = () => document.documentElement.dataset.slMode !== 'light';  // dark is the app's default (theme.py, MODE_JS)
const tint = (s) => (isDark() ? s.replace(/#[0-9a-fA-F]{6}\b|rgba\(35,40,45,|rgba\(255,255,255,\.35\)|rgba\(10,108,255,|rgba\(130,150,165,/g, (c) => DARK[c] || c) : s);
const pic0 = (inner, label) => `<svg viewBox="0 0 160 120" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
const rc = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const pl = (pts, f, o = '') => `<path d="M${pts}z" fill="${f}" ${o}/>`;
const ln = (d, c = C.ink, w = 2, o = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${o}/>`;
const cr = (d, w = 3.6) => `<path d="${d}" stroke="#fffffe" stroke-width="${w + 4}" opacity=".75"/><path d="${d}" stroke="${C.red}" stroke-width="${w}"/>`;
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

// ---------- the building: what it is ----------
const win = (x, y, w, h, n, gap, f = K.glass) => Array.from({length: n}, (_, i) => rc(x + i * gap, y, w, h, f, 'stroke-width="1.5"')).join('');
const LAND = rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(0, 104, 160, 16, '#c9c4ba', 'stroke="none"') + ln('M0 104H160', C.mut, 2);
const CAR = (x, y, f = C.pick) => `<path d="M${x} ${y}v-8l6-2 5-8h16l6 8 5 2v8z" fill="${f}"/><circle cx="${x + 9}" cy="${y}" r="4" fill="${C.ink}"/><circle cx="${x + 29}" cy="${y}" r="4" fill="${C.ink}"/>`;
const AWN = (x, y, w) => `<path d="M${x} ${y}h${w}v8h-${w}z" fill="${C.red}" fill-opacity=".75"/>`;
const USES = {
  house: ['House', LAND + rc(50, 58, 62, 46, K.t) + pl('42 60L81 28L120 60', K.d) + rc(74, 80, 14, 24, '#8e6b43') + rc(56, 70, 12, 12, K.glass) + rc(94, 70, 12, 12, K.glass) + tree(26, 104)],
  flats: ['Flats', LAND + rc(44, 12, 72, 92, K.t) + [18, 36, 54, 72].map((y) => win(52, y, 12, 11, 4, 15)).join('') + rc(72, 88, 16, 16, '#8e6b43') + ln('M44 33H116M44 51H116M44 69H116M44 86H116', C.mut, 1.5)],
  mixed: ['Shops below, homes above', LAND + rc(38, 14, 84, 90, K.t) + [20, 40].map((y) => win(48, y, 13, 12, 4, 18)).join('') + rc(44, 72, 34, 32, K.glass) + rc(84, 72, 32, 32, K.glass) + AWN(40, 64, 80)],
  market: ['Row of shops, market', LAND + rc(6, 54, 148, 50, K.t) + [10, 47, 84, 121].map((x) => rc(x, 72, 29, 32, K.glass) + AWN(x - 1, 62, 31)).join('')],
  mall: ['Mall, shopping centre', LAND + rc(6, 34, 148, 70, K.t) + rc(50, 22, 60, 82, '#e3edf3') + pl('50 22L80 10L110 22', K.glass) + rc(62, 66, 36, 38, K.glass) + ln('M80 66V104') + win(14, 44, 28, 16, 1, 0) + win(118, 44, 28, 16, 1, 0) + win(14, 74, 28, 30, 1, 0) + win(118, 74, 28, 30, 1, 0) + man(40, 112, .5) + man(116, 114, .5)],
  office: ['Offices', LAND + rc(48, 6, 64, 98, K.glass) + ln('M64 6V104M80 6V104M96 6V104M48 22H112M48 38H112M48 54H112M48 70H112M48 86H112', C.ink, 1.5)],
  school: ['School', LAND + rc(10, 46, 140, 58, K.t) + pl('60 46L80 28L100 46', K.d) + ln('M80 28V8') + pl('80 8L98 13L80 18', C.red) + [56, 80].map((y) => win(18, y, 14, 14, 2, 20) + win(108, y, 14, 14, 2, 20)).join('') + rc(70, 76, 20, 28, '#8e6b43')],
  clinic: ['Hospital, clinic', LAND + rc(24, 28, 112, 76, K.t) + rc(70, 36, 20, 20, '#fff') + ln('M80 39V53M73 46H87', C.red, 5) + [42, 66].map((y) => win(32, y, 12, 12, 2, 18) + win(98, y, 12, 12, 2, 18)).join('') + rc(70, 78, 20, 26, K.glass)],
  prayer: ['Place of prayer', LAND + rc(44, 54, 72, 50, K.t) + `<path d="M56 54C56 26 104 26 104 54z" fill="${K.d}"/>` + rc(122, 22, 14, 82, K.t) + pl('120 22L129 6L138 22', K.d) + `<path d="M70 104V82q10-14 20 0v22z" fill="#8e6b43"/>`],
  hall: ['Big hall: cinema, sports, weddings', LAND + `<path d="M8 104V58Q80 6 152 58V104z" fill="${K.t}"/>` + rc(64, 72, 32, 32, '#8e6b43') + ln('M80 72V104') + ln('M8 58Q80 6 152 58', C.ink, 5)],
  factory: ['Factory, workshop', LAND + rc(12, 56, 136, 48, K.t) + pl('12 56V36L46 56V36L80 56V36L114 56V36L148 56', K.d) + rc(120, 8, 12, 40, K.d) + win(22, 68, 18, 12, 4, 30)],
  parking: ['Parking', LAND + rc(14, 20, 132, 84, K.t) + [24, 52, 80].map((y) => rc(14, y, 132, 22, '#59636b')).join('') + CAR(30, 44) + CAR(88, 72, C.amb) + CAR(34, 100, '#fff') + CAR(94, 100)],
  hotel: ['Hotel', LAND + rc(34, 8, 92, 96, K.t) + [14, 30, 46, 62].map((y) => win(42, y, 11, 9, 5, 16)).join('') + ln('M62 82c0-6 8-6 8 0M60 94V80M60 90H100V94M100 90v-6H74', C.ink, 3)],
  storage: ['Storage', LAND + rc(14, 40, 132, 64, K.t) + pl('8 42L80 20L152 42', K.d) + rc(40, 56, 80, 48, '#8d959b') + ln('M40 66H120M40 76H120M40 86H120M40 96H120', C.ink, 1.5)],
  building: ['Not finished yet', LAND + [26, 52, 78].map((y) => rc(30, y, 92, 6, K.f)).join('') + [32, 58, 86, 114].map((x) => rc(x, 26, 7, 78, K.f)).join('') + ln('M34 26V10M60 26V8M89 26V10M118 26V8', K.steel, 3)],
  empty: ['Empty, abandoned', LAND + rc(40, 20, 80, 84, K.f) + [28, 52].map((y) => win(50, y, 16, 14, 4, 18, '#3d444a')).join('') + rc(70, 78, 20, 26, '#3d444a') + cr('M112 22l-6 16 8 20-6 26', 2.4)],
};
const BASES = {
  closed: ['Walls and a door', LAND + rc(30, -4, 100, 50, K.f) + rc(30, 46, 100, 58, K.t) + rc(70, 64, 20, 40, '#8e6b43') + win(40, 62, 18, 16, 1, 0) + win(102, 62, 18, 16, 1, 0)],
  shop: ['Shops, big glass', LAND + rc(30, -4, 100, 50, K.f) + rc(30, 46, 100, 58, K.t) + AWN(30, 48, 100) + rc(36, 62, 40, 42, K.glass) + rc(84, 62, 40, 42, K.glass)],
  open: ['Open, only posts', LAND + rc(30, -4, 100, 50, K.f) + rc(30, 40, 100, 8, K.d) + [32, 62, 92, 120].map((x) => rc(x, 48, 8, 56, K.f)).join('') + man(80, 104, 1)],
  cars: ['Parking between posts', LAND + rc(30, -4, 100, 50, K.f) + rc(30, 40, 100, 8, K.d) + [32, 76, 120].map((x) => rc(x, 48, 8, 56, K.f)).join('') + CAR(40, 100) + CAR(84, 100, C.amb)],
  stilts: ['On posts in water or mud', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(34, 16, 92, 48, K.t) + [40, 66, 90, 114].map((x) => rc(x, 64, 6, 50, '#8e6b43')).join('') + wet('M0 96H160V120H0z')],
};
const UPPERS = {
  same: ['Same size all the way up', LAND + rc(48, 14, 64, 90, K.t) + ln('M48 36H112M48 58H112M48 80H112')],
  less: ['Smaller at the top', LAND + rc(36, 58, 88, 46, K.t) + rc(54, 14, 52, 44, K.t) + ln('M36 80H124M54 36H106')],
  out: ['Sticks out above the street', LAND + rc(54, 78, 60, 26, K.t) + rc(34, 14, 92, 64, K.t) + ln('M34 36H126M34 58H126') + arrow('M50 92H36m7-6l-7 6 7 6')],
  tower: ['A tower on a wide base', LAND + rc(10, 72, 140, 32, K.t) + rc(56, 4, 46, 68, K.t) + ln('M10 88H150M56 26H102M56 48H102')],
  steps: ['In steps, like a terrace', LAND + rc(20, 76, 120, 28, K.t) + rc(20, 46, 86, 30, K.t) + rc(20, 16, 50, 30, K.t)],
};
const FRAMES = {
  concrete: ['Concrete posts and beams', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + [14, 50, 86].map((y) => rc(14, y, 132, 9, K.f)).join('') + [16, 74, 132].map((x) => rc(x, 14, 12, 100, K.f)).join('')],
  infill: ['Concrete posts with blocks between', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(14, 14, 132, 100, '#c98f6b') + ln('M14 34H146M14 46H146M14 72H146M14 84H146M14 98H146M44 23V50M60 34V50M100 23V50M116 34V50M44 59V86M100 59V86M58 72V86M116 72V86M44 95V114M104 95V114', '#8c5c3c', 1.5) + [14, 50, 86].map((y) => rc(14, y, 132, 9, K.f)).join('') + [16, 74, 132].map((x) => rc(x, 14, 12, 100, K.f)).join('')],
  brick: ['Brick or block walls, no posts', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(14, 12, 132, 102, '#c98f6b') + ln('M14 26H146M14 40H146M14 54H146M14 68H146M14 82H146M14 96H146' + [12, 40, 68, 96].map((y) => `M44 ${y}v14M80 ${y}v14M116 ${y}v14`).join('') + [26, 54, 82].map((y) => `M28 ${y}v14M62 ${y}v14M98 ${y}v14M132 ${y}v14`).join(''), '#8c5c3c', 1.5)],
  shear: ['Solid concrete walls', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(14, 12, 132, 102, K.f) + rc(34, 34, 26, 26, '#3d444a') + rc(100, 34, 26, 26, '#3d444a') + rc(66, 78, 28, 36, '#3d444a')],
  stone: ['Stone', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(14, 12, 132, 102, '#c9bfa8') + ln('M14 38l36 4 30-6 36 6 30-4M14 66l30-4 40 6 34-6 28 4M14 92l40 4 34-6 58 4M50 12l-4 30M104 12l4 30M36 40l4 24M84 36l-2 32M124 42l-4 22M60 66l4 28M104 64l-6 28M44 94l-4 20M110 92l6 22', '#7c7260', 2)],
  steel: ['Steel', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + ln('M24 10V114M80 10V114M136 10V114M24 22H136M24 66H136', '#4a6a86', 8) + ln('M24 66L80 22M80 66l56-44', '#4a6a86', 3)],
  wood: ['Wood, metal sheets', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(20, 40, 120, 74, '#c59a63') + ln('M38 40V114M56 40V114M74 40V114M92 40V114M110 40V114M128 40V114', '#8a6535', 2) + pl('10 42L26 18H150L134 42', '#9aa7b0')],
  mud: ['Earth, mud', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + `<path d="M18 114V30q60-14 124 0v84z" fill="#c59a6a"/>` + rc(66, 66, 28, 48, '#5e4327')],
};
const HAS = {
  lift: ['Lift', rc(0, 0, 160, 120, K.room, 'stroke="none"') + rc(48, 12, 64, 102, K.d) + rc(56, 24, 22, 90, K.t) + rc(82, 24, 22, 90, K.t) + arrow('M124 50V28m-7 8l7-8 7 8M124 70v22m-7-8l7 8 7-8')],
  void: ['Big open hall through the floors', rc(0, 0, 160, 120, K.room, 'stroke="none"') + pl('8 10H60V22H8M100 10H152V22H100M8 48H48V60H8M112 48H152V60H112M8 88H48V100H8M112 88H152V100H112', K.f) + ln('M60 10H100', K.glass, 6) + man(80, 116, .9) + arrow('M80 78V30m-8 9l8-9 8 9')],
  balconies: ['Balconies', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(34, 4, 60, 116, K.t) + [28, 64, 100].map((y) => rc(94, y, 44, 7, K.f) + ln(`M100 ${y}v-14M118 ${y}v-14M136 ${y}v-14M96 ${y - 14}H138`, C.mut, 2)).join('')],
  tank: ['Water tank on the roof', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(20, 76, 120, 44, K.t) + rc(58, 34, 44, 34, K.wet) + ln('M62 68V76M98 68V76M58 46H102')],
  mast: ['Antenna, big sign on the roof', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(20, 82, 120, 38, K.t) + ln('M50 82L62 10L74 82M54 62H70M57 42H67') + rc(92, 40, 40, 24, C.amb) + ln('M98 64V82M126 64V82')],
  garden: ['Garden or earth on the roof', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(20, 76, 120, 44, K.t) + rc(28, 62, 104, 14, K.soil) + tree(46, 62) + tree(80, 62) + tree(114, 62)],
  shed: ['Light roof or room on top', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(20, 78, 120, 42, K.t) + rc(50, 46, 60, 32, '#c59a63') + pl('42 48L52 34H120L110 48', '#9aa7b0')],
  machine: ['Heavy machines', rc(0, 0, 160, 120, K.room, 'stroke="none"') + rc(8, 100, 144, 14, K.f) + rc(34, 50, 92, 50, '#7f8a92') + `<circle cx="62" cy="74" r="14" fill="${K.t}"/>` + `<circle cx="62" cy="74" r="4" fill="${C.ink}"/>` + rc(90, 60, 24, 10, C.amb) + ln('M14 40q6-8 12 0M134 40q6-8 12 0')],
  pool: ['Pool', rc(0, 0, 160, 120, K.room, 'stroke="none"') + pl('30 40H130L152 106H8', K.wet) + ln('M52 64q8-8 16 0t16 0M70 86q8-8 16 0t16 0', '#fff', 3)],
  outstair: ['Stairs outside', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(96, 8, 56, 104, K.t) + `<path d="M8 112V98H26V84H44V70H62V56H80V42H96V112z" fill="${K.f}"/>`],
};
const ROOMS = {
  living: ['Living room, bedroom', ROOM + roomBack(K.t) + rc(36, 66, 88, 22, C.pick) + rc(30, 56, 14, 34, C.pick) + rc(116, 56, 14, 34, C.pick)],
  kitchen: ['Kitchen', ROOM + roomBack(K.t) + rc(26, 70, 108, 32, K.d) + rc(84, 58, 30, 12, '#59636b') + ln('M46 70v-10q8-8 12 0')],
  bath: ['Bathroom', ROOM + roomBack('#e3edf3') + `<path d="M30 72H112q0 28-20 28H50q-20 0-20-28z" fill="#fff"/>` + ln('M40 72V38h16v8') + ln('M50 52v4M56 52v4M62 52v4', K.wet, 3)],
  stair: ['Stairs', E.stairs.b()],
  corridor: ['Corridor', rc(0, 0, 160, 120, K.room, 'stroke="none"') + pl('0 0L56 34V88L0 120', K.d) + pl('160 0L104 34V88L160 120', K.d) + rc(56, 34, 48, 54, K.t) + pl('0 120L56 88H104L160 120', K.wood) + rc(72, 52, 16, 36, '#8e6b43') + pl('14 34L34 42V98L14 108', '#8e6b43') + pl('146 34L126 42V98L146 108', '#8e6b43')],
  shopr: ['Shop', ROOM + roomBack(K.t) + [36, 56].map((y) => ln(`M22 ${y}H138`, C.ink, 4) + [28, 48, 68, 88, 108].map((x) => rc(x, y - 12, 12, 12, x % 40 ? C.amb : C.pick)).join('')).join('') + rc(96, 76, 44, 28, '#8e6b43')],
  hallr: ['Big hall', rc(0, 0, 160, 120, K.room, 'stroke="none"') + pl('0 0H160L130 24H30', K.t) + rc(30, 24, 100, 66, '#e9e6df') + pl('0 120L30 90H130L160 120', K.wood) + [22, 58, 94, 130].map((x) => rc(x, 10, 8, 98, K.f)).join('') + man(80, 112, .55)],
  garage: ['Parking', ROOM + pl('0 0H160V16H0', K.f) + pl('0 104H160V120H0', '#59636b') + [12, 74, 136].map((x) => rc(x, 16, 12, 88, K.f)).join('') + CAR(28, 102) + CAR(90, 102, C.amb)],
  store: ['Storage, cellar', ROOM + roomBack(K.d) + rc(34, 66, 34, 36, '#c59a63') + rc(72, 76, 28, 26, '#c59a63') + rc(44, 44, 22, 22, '#c59a63')],
  work: ['Workshop, office, class', ROOM + roomBack(K.t) + rc(40, 26, 80, 30, '#3d6b52') + ln('M34 84H126M42 84V104M118 84V104', C.ink, 4)],
  balc: ['Balcony', E.balcony.b() + man(110, 62, .9)],
  outside: ['Outside, on the front', LAND + rc(54, 4, 86, 100, K.t) + win(64, 14, 14, 14, 4, 18) + win(64, 44, 14, 14, 4, 18) + rc(88, 78, 18, 26, '#8e6b43') + man(24, 110, 1.2) + arrow('M36 76h14m-6-5l6 5-6 5')],
  rooft: ['On the roof', E.roof.b() + man(80, 90, 1.1)],
};
const AGES = {
  fresh: ['Still new', LAND + rc(50, 26, 60, 78, '#fff') + [36, 60].map((y) => win(60, y, 14, 14, 2, 26)).join('') + rc(72, 82, 16, 22, '#8e6b43') + ln('M126 18l3 9 9 3-9 3-3 9-3-9-9-3 9-3z', C.amb, 2.5, `fill="${C.amb}"`) + ln('M30 34l2 6 6 2-6 2-2 6-2-6-6-2 6-2z', C.amb, 2.5, `fill="${C.amb}"`)],
  me: ['About as old as me', LAND + rc(60, 20, 70, 84, K.t) + [30, 54].map((y) => win(72, y, 14, 14, 2, 30)).join('') + man(30, 106, 1.7)],
  parents: ['As old as my parents', LAND + rc(74, 20, 70, 84, K.f) + [30, 54].map((y) => win(86, y, 14, 14, 2, 30)).join('') + man(22, 106, 1.7) + man(50, 106, 1.7)],
  old: ['Older than my parents', LAND + rc(74, 20, 70, 84, K.d) + [30, 54].map((y) => win(86, y, 14, 14, 2, 30)).join('') + pl('74 20h26l-8 12-10 4-8 12z', '#8b8378') + man(28, 106, 1.6) + ln('M44 78l6 28', C.ink, 4)],
};
const NEARS = {
  river: ['River, sea or lake', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(16, 26, 46, 60, K.t) + pl('0 86H70L84 120H0', K.grass) + wet('M70 86H160V120H84z') + ln('M92 98q8-7 16 0t16 0M110 110q8-7 16 0t16 0', '#fff', 3)],
  hill: ['Hill above it', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('0 104H70L130 8L160 30V120H0', K.grass) + rc(16, 46, 44, 58, K.t)],
  cliff: ['Steep edge below it', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('0 64H84L94 120H0', K.soil) + rc(26, 14, 46, 50, K.t) + ln('M0 64H84', K.grass, 5)],
  road: ['Big road, trucks', LAND + rc(0, 92, 160, 28, '#59636b') + ln('M8 106h18M42 106h18M76 106h18M110 106h18M144 106h12', '#fff', 4) + rc(14, 26, 44, 66, K.t) + rc(80, 70, 40, 22, C.amb) + pl('120 78h14l8 8v6h-22', C.pick) + `<circle cx="92" cy="94" r="6" fill="${C.ink}"/><circle cx="130" cy="94" r="6" fill="${C.ink}"/>`],
  rail: ['Train or metro', LAND + rc(14, 26, 44, 66, K.t) + rc(70, 64, 86, 32, C.pick, 'rx="8"') + win(80, 70, 14, 12, 4, 19) + ln('M62 102H160', C.ink, 4) + `<circle cx="86" cy="98" r="5" fill="${C.ink}"/><circle cx="140" cy="98" r="5" fill="${C.ink}"/>`],
  site: ['Building site, digging', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(14, 26, 46, 58, K.t) + pl('0 84H76L86 112H126L138 84H160V120H0', K.soil) + ln('M110 100V10M84 20H146M110 10l-26 10M110 10l36 10M134 20v24', C.amb, 5)],
  trees: ['Big trees', LAND + rc(14, 26, 50, 78, K.t) + [94, 128].map((x) => ln(`M${x} 104V70`, K.soil2, 8) + `<circle cx="${x}" cy="54" r="24" fill="${K.grass}"/>`).join('') + ln('M92 106q-14 8-30 4', K.soil2, 6)],
  pipe: ['Broken pipe, water on the ground', LAND + rc(14, 26, 50, 78, K.t) + ln('M160 92H112', C.mut, 12) + wet('M66 104q20-12 46-10 22 2 30 14v12H60z') + ln('M108 90l-10-12M104 94l-14-4M108 98l-8 8', K.wet, 4)],
  lane: ['Other homes very close', LAND + rc(6, 16, 64, 88, K.t) + rc(82, 10, 72, 94, K.f) + win(14, 28, 14, 14, 2, 28) + win(92, 24, 14, 14, 2, 32) + win(14, 56, 14, 14, 2, 28) + win(92, 54, 14, 14, 2, 32) + man(76, 106, .62)],
  field: ['Empty land, fields', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(0, 76, 160, 44, K.grass, 'stroke="none"') + rc(58, 34, 44, 46, K.t) + ln('M10 92l12 4M36 106l12 4M112 94l12 4M134 108l12 4', '#5f8a3e', 3)],
  factory: ['Factory, loud machines', LAND + rc(10, 26, 44, 78, K.t) + rc(74, 62, 82, 42, K.f) + pl('74 62V44L100 62V44L126 62V44L152 62', K.d) + rc(136, 14, 12, 36, K.d) + ln('M60 44q8-8 0-16M66 50q14-14 0-28', C.red, 4)],
  hold: ['Wall that holds the earth', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('92 40H160V120H92', K.soil) + rc(82, 34, 14, 70, K.f) + rc(0, 104, 92, 16, '#c9c4ba') + rc(14, 40, 48, 64, K.t) + ln('M96 40H160', K.grass, 5) + arrow('M134 74h-28m9-8l-9 8 9 8')],
  flood: ['Water stays after rain', LAND + rc(50, 22, 56, 82, K.t) + wet('M0 92q40-8 80 0t80 0v28H0z') + ln('M22 14l-5 12M44 8l-5 12M124 10l-5 12M146 18l-5 12', K.wet, 4)],
  rubbish: ['Rubbish or filled ground', LAND + rc(14, 26, 50, 78, K.t) + pl('72 104q10-30 26-26 14-22 30 0 16 4 24 26', K.soil2) + rc(92, 86, 12, 10, C.pick) + rc(116, 80, 12, 14, C.red) + rc(130, 94, 10, 8, '#fff')],
};
const CAMERA = rc(0, 0, 160, 120, '#eaf1f6', 'stroke="none"') + rc(30, 36, 100, 62, '#fff', 'rx="10"') + pl('62 36L70 24H90L98 36', '#fff') + `<circle cx="80" cy="66" r="21" fill="${K.glass}"/><circle cx="80" cy="66" r="10" fill="${C.pick}"/>`;
// where each thing around is drawn, and its colour on the plan and the model
const NEAR_TONE = {river: '91,147,184', hill: '127,174,90', cliff: '142,107,67', road: '89,99,107', rail: '10,108,255', site: '240,138,0', trees: '70,130,60', pipe: '60,160,200', lane: '150,150,160', field: '170,200,120', factory: '120,90,150', hold: '170,130,90', rubbish: '110,80,50'};
const NEAR_SHORT = {river: 'water', hill: 'hill', cliff: 'edge', road: 'big road', rail: 'train', site: 'digging', trees: 'trees', pipe: 'pipe', lane: 'homes', field: 'field', factory: 'factory', hold: 'holding wall', rubbish: 'filled'};
const GROUNDS = {
  flat: ['Flat', LAND + rc(50, 34, 60, 70, K.t) + win(60, 46, 14, 14, 2, 26)],
  slope: ['On a slope', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(44, 10, 64, 90, K.t) + win(54, 22, 14, 14, 2, 28) + pl('0 62L160 106V120H0', K.grass)],
  cut: ['Cut into a hill', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('70 104V30L110 18L160 8V120H0V104', K.soil) + rc(18, 30, 52, 74, K.t) + win(26, 42, 12, 12, 2, 22) + ln('M70 30L110 18L160 8', K.grass, 5)],
  top: ['On the edge of a drop', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('0 66H104L118 120H0', K.soil) + rc(44, 10, 52, 56, K.t) + ln('M0 66H104', K.grass, 5)],
  low: ['In a hollow, lower than the street', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + pl('0 60H34L50 104H110L126 60H160V120H0', K.soil) + rc(56, 34, 48, 70, K.t) + ln('M0 60H34M126 60H160', C.mut, 6)],
};
const SOILS = {
  rock: ['Rock', rc(0, 0, 160, 120, '#9aa1a6', 'stroke="none"') + ln('M0 40l30-10 34 14 40-18 56 12M20 120l14-40 40-10 20 50M104 26l10 44 46 10M74 70l40 0', '#5f676d', 4)],
  sand: ['Sand', rc(0, 0, 160, 120, '#ecd9a6', 'stroke="none"') + ln('M0 40q20-12 40 0t40 0 40 0 40 0M0 76q20-12 40 0t40 0 40 0 40 0', '#cbb06a', 4) + ln('M20 20h1M60 24h1M108 16h1M140 58h1M34 60h1M90 62h1M60 98h1M120 100h1M16 104h1', '#a78a45', 5)],
  clay: ['Sticky mud, cracks when dry', rc(0, 0, 160, 120, '#b98b5e', 'stroke="none"') + ln(net(6, 6, 148, 108), '#6f4d2c', 4)],
  wetland: ['Wet, soft ground', rc(0, 0, 160, 120, '#8a7350', 'stroke="none"') + wet('M0 70q40-14 80 0t80 0v50H0z') + ln('M30 70V34M38 70V44M110 70V30M120 70V42M128 70V36', '#4f7a35', 4)],
  fill: ['Filled with rubble or rubbish', rc(0, 0, 160, 120, K.soil2, 'stroke="none"') + rc(16, 20, 30, 18, '#c98f6b') + rc(70, 44, 26, 26, K.f) + rc(112, 16, 30, 22, C.pick) + rc(28, 78, 34, 22, K.d) + rc(108, 82, 34, 18, '#c98f6b') + `<circle cx="88" cy="96" r="10" fill="#fff"/>`],
  paved: ['All covered, I cannot see it', rc(0, 0, 160, 120, '#9aa1a6', 'stroke="none"') + ln('M0 40H160M0 80H160M40 0V40M100 0V40M70 40V80M130 40V80M30 80V120M90 80V120', '#5f676d', 3)],
};
const NEXTS = {
  lower: ['Lower than mine', LAND + rc(80, 16, 60, 88, K.hi) + rc(20, 62, 58, 42, K.t)],
  same: ['As high as mine', LAND + rc(80, 30, 60, 74, K.hi) + rc(20, 30, 58, 74, K.t)],
  taller: ['Higher than mine', LAND + rc(80, 56, 60, 48, K.hi) + rc(20, 10, 58, 94, K.t)],
  mixed: ['Some lower, some higher', LAND + rc(56, 40, 48, 64, K.hi) + rc(6, 66, 48, 38, K.t) + rc(106, 12, 48, 92, K.t)],
};
const BLOCKS = {
  one: ['One building', LAND + rc(48, 24, 64, 80, K.hi)],
  two: ['Two parts joined', LAND + rc(20, 44, 60, 60, K.hi) + rc(80, 20, 60, 84, K.t)],
  many: ['Many parts joined', LAND + rc(6, 54, 38, 50, K.t) + rc(44, 26, 36, 78, K.hi) + rc(80, 44, 36, 60, K.t) + rc(116, 34, 38, 70, K.t)],
  gap: ['Parts with a thin gap between', LAND + rc(22, 24, 54, 80, K.hi) + rc(84, 24, 54, 80, K.t) + ln('M80 18V104', C.red, 3, 'stroke-dasharray="5 6"')],
  bridge: ['Joined by a bridge', LAND + rc(14, 24, 46, 80, K.hi) + rc(100, 24, 46, 80, K.t) + rc(60, 44, 40, 14, K.f)],
  yard: ['Several around a yard', rc(0, 0, 160, 120, K.grass, 'stroke="none"') + rc(26, 12, 108, 26, K.t) + rc(26, 82, 108, 26, K.hi) + rc(26, 44, 26, 32, K.t) + rc(108, 44, 26, 32, K.t)],
};
const ROOFS = {
  flat: ['Flat', LAND + rc(38, 42, 84, 62, K.t) + rc(34, 36, 92, 8, K.hi)],
  pitched: ['Like a tent', LAND + rc(42, 56, 76, 48, K.t) + pl('32 58L80 18L128 58', K.hi)],
  sheet: ['Metal sheets, tilted', LAND + rc(42, 52, 76, 52, K.t) + pl('34 52L126 34V44L34 62', K.hi) + ln('M50 56V50M66 53V47M82 50V44M98 46V40M114 43V37')],
  dome: ['Round', LAND + rc(42, 60, 76, 44, K.t) + `<path d="M42 60C42 14 118 14 118 60z" fill="${K.hi}"/>`],
  bars: ['Bars stick up, more floors to come', LAND + rc(38, 44, 84, 60, K.t) + ln('M44 44V16M50 44V20M78 44V16M84 44V20M110 44V16M116 44V20', K.steel, 4)],
  cover: ['Wood and earth', LAND + rc(42, 50, 76, 54, K.t) + rc(34, 38, 92, 14, '#b98b5e') + ln('M44 52v6M64 52v6M84 52v6M104 52v6', K.soil2, 5)],
};
const PAST = {
  quake: ['Earthquake', LAND + pl('46 104L56 24H116L106 104', K.t) + ln('M10 60l10-10 10 20 10-20M128 60l10-10 10 20 8-14', C.red, 4)],
  fire: ['Fire', LAND + rc(44, 26, 72, 78, K.d) + `<path d="M80 100c-26 0-30-22-16-38 4 8 8 8 8 0 0-14 8-22 14-28 0 18 22 24 22 44 0 14-12 22-28 22z" fill="${C.amb}"/>`],
  flood: ['Flood', LAND + rc(44, 18, 72, 86, K.t) + wet('M0 70q20-10 40 0t40 0 40 0 40 0v50H0z')],
  blast: ['Explosion, war', LAND + rc(40, 26, 80, 78, K.d) + pl('80 34l8 16 18-8-8 18 18 8-18 8 8 18-18-8-8 16-8-16-18 8 8-18-18-8 18-8-8-18 18 8', C.amb)],
  hit: ['Hit by a car or truck', LAND + rc(20, 16, 56, 88, K.t) + rc(86, 72, 38, 24, C.amb) + pl('84 96V80h-6l-2 8v8', C.pick) + `<circle cx="94" cy="98" r="6" fill="${C.ink}"/><circle cx="116" cy="98" r="6" fill="${C.ink}"/>` + ln('M74 74l-12-10M72 86H56M74 96l-10 6', C.red, 4)],
  repair: ['It was repaired', LAND + rc(44, 26, 72, 78, K.t) + pl('64 44h32v28H64', K.d) + ln('M112 44l22-22M104 52l10-8', C.ink, 7) + ln('M70 52l20 14', C.mut, 3)],
  heavier: ['Its use changed, more weight', LAND + rc(44, 34, 72, 70, K.t) + rc(58, 14, 20, 20, '#c59a63') + rc(82, 14, 20, 20, '#c59a63') + arrow('M128 24v34m-8-9l8 9 8-9')],
  opened: ['A wall was removed or cut', rc(0, 0, 160, 120, K.room, 'stroke="none"') + rc(8, 8, 144, 12, K.f) + rc(8, 100, 144, 12, K.f) + `<rect x="64" y="20" width="32" height="80" stroke="${C.red}" stroke-width="4" stroke-dasharray="8 7"/>` + ln('M70 40L90 80M90 40L70 80', C.red, 5)],
};
const STATES = {
  leans: ['It leans', LAND + pl('40 104L58 14H118L100 104', K.hi) + ln('M40 104V14', C.red, 3, 'stroke-dasharray="6 6"')],
  split: ['Gap opened to the next building', LAND + rc(14, 24, 56, 80, K.hi) + pl('74 104L92 24H148V104', K.t) + cr('M72 24V104')],
  sunk: ['The ground around it went down', rc(0, 0, 160, 120, K.sky, 'stroke="none"') + rc(46, 18, 68, 66, K.hi) + `<path d="M0 78H30Q46 110 80 106T130 78H160V120H0z" fill="${K.soil}"/>` + arrow('M22 86v24m-8-9l8 9 8-9')],
  half: ['One side went down', LAND + pl('36 92L46 18L124 30L118 110', K.hi) + arrow('M140 62v34m-8-9l8 9 8-9')],
  basement: ['Water in the basement', rc(0, 0, 160, 120, K.soil, 'stroke="none"') + rc(0, 0, 160, 46, K.sky, 'stroke="none"') + rc(44, 8, 72, 38, K.t) + rc(44, 46, 72, 62, '#e5d5bd') + wet('M44 78q18-8 36 0t36 0v30H44z')],
  drips: ['Water comes through the roof', LAND + rc(34, 30, 92, 74, K.room) + rc(28, 22, 104, 12, K.hi) + ln('M54 44v8M54 62v8M84 40v8M84 60v8M110 46v8M110 66v8', K.wet, 6)],
  shakes: ['It shakes when trucks pass', LAND + rc(50, 22, 60, 82, K.hi) + ln('M36 34q-8 10 0 20t0 20M124 34q8 10 0 20t0 20', C.red, 4)],
  pieces: ['Pieces fall off', LAND + rc(44, 14, 60, 90, K.hi) + pl('104 40l14-4 4 12-12 6', K.d) + pl('116 76l12-2 2 10-12 4', K.d) + ln('M112 58v10M122 92v8', C.red, 3)],
};
const FUSES = {home: ['Homes', '#f6c453'], shop: ['Shops', '#5aa9e6'], work: ['Work, school', '#9b8cd9'], crowd: ['Many people', '#e57a9a'], park: ['Cars', '#a3adb8'], store: ['Storage', '#cf9d66'], void: ['Empty', '#ffffff']};
