// D211: the way in, in 3D with Three.js (vendor/three.module.min.js, MIT), after igloo.inc: a cold night, pale concrete
// lit by the moon, thin bright edges, floating dust, fog, and the crack that glows cyan. Same building, same drone path
// and same timing as the canvas film (builder_intro.js), which stays as the fallback when WebGL or the library fails.
// A drawing, not a real building. Only the look: no answer, no level.
function film3d(box, under) {
  let T, R;
  try {
    T = loadThree();
    const cv = document.createElement('canvas'); cv.className = 'gl';
    R = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'});
    box.insertBefore(cv, under);
  } catch (e) { return null; }
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const NIGHT = 0x060a12, scene = new T.Scene();
  scene.background = new T.Color(NIGHT); scene.fog = new T.FogExp2(NIGHT, .03);
  const cam = new T.PerspectiveCamera(50, 1, .03, 200);
  // light: a cool sky, the moon from the front left, a dim lamp in the hall, and the crack's own glow
  scene.add(new T.HemisphereLight(0xbfe3ff, 0x0a0f18, .9));
  const moon = new T.DirectionalLight(0xe6f3ff, 2.4); moon.position.set(14, 22, -16); moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, {left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80});
  moon.shadow.bias = -.0008; scene.add(moon);
  const lamp = new T.PointLight(0x9fcfff, 9, 22, 1.6); lamp.position.set(0, 2.5, 8); scene.add(lamp);
  const glowLight = new T.PointLight(0x22d3ee, 0, 9, 1.4); glowLight.position.set(-CRACK_AT[0], CRACK_AT[1], HALL_D - .6); scene.add(glowLight);
  const concrete = new T.MeshStandardMaterial({color: 0xd5dee8, roughness: .92, metalness: 0});
  const slab = new T.MeshStandardMaterial({color: 0xe6edf4, roughness: .85});
  const infill = new T.MeshStandardMaterial({color: 0xaebccb, roughness: .95});
  const glass = new T.MeshStandardMaterial({color: 0x0a1424, roughness: .15, metalness: .6, emissive: 0x0b2236, emissiveIntensity: .6});
  const edge = new T.LineBasicMaterial({color: 0xbfeaff, transparent: true, opacity: .22});
  const add = (x0, x1, y0, y1, z0, z1, m, lines = true) => {
    const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mesh = new T.Mesh(g, m);
    // x turned over: Three.js looks the other way round, and the crack must keep the logo's shape
    mesh.position.set(-(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    if (lines) { const l = new T.LineSegments(new T.EdgesGeometry(g), edge); l.position.copy(mesh.position); scene.add(l); }
    return mesh;
  };
  const windows = (x0, x1, y0, z0, z1, h) => {
    const e = .03, wy = y0 + .9, wh = h - 1.5;
    for (let x = x0 + 1; x + 1.2 <= x1 - .6; x += 2.4) for (const z of [z0 - e, z1 + e]) add(x, x + 1.2, wy, wy + wh, z - .01, z + .01, glass, false);
    for (let z = z0 + 1; z + 1.2 <= z1 - .6; z += 2.6) for (const x of [x0 - e, x1 + e]) add(x - .01, x + .01, wy, wy + wh, z, z + 1.2, glass, false);
  };
  // the ground, the street, a faint grid
  const ground = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshStandardMaterial({color: 0x0d1522, roughness: 1}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
  const street = new T.Mesh(new T.PlaneGeometry(160, 6), new T.MeshStandardMaterial({color: 0x08101b, roughness: .6, metalness: .2}));
  street.rotation.x = -Math.PI / 2; street.position.set(0, -.01, -6); street.receiveShadow = true; scene.add(street);
  const grid = new T.GridHelper(160, 80, 0x1d3b55, 0x12243a); grid.position.y = -.005; grid.material.transparent = true; grid.material.opacity = .35; scene.add(grid);
  // the hall: our building's ground floor, open at the front
  add(-HALL_W, HALL_W, -.05, 0, 0, HALL_D, slab, false);
  add(-HALL_W, HALL_W, 0, HALL_H, HALL_D, HALL_D + .2, concrete);  // the far wall, with the crack
  for (const sx of [-1, 1]) for (const [z0, z1] of [[0, 3.2], [7.4, 10.6]]) add(sx * HALL_W - .1, sx * HALL_W + .1, 0, HALL_H, z0, z1, infill);
  for (const z of [.2, 3.2, 7.4, 11.6, 14.8]) {
    for (const x of [-5, -1.7, 1.7, 5]) if (z === .2 || z === 14.8 || Math.abs(x) === 5) add(x - .2, x + .2, 0, HALL_H, z - .2, z + .2, concrete);
    if (z > 1 && z < 14) { for (const x of [-2.9, 2.9]) add(x - .2, x + .2, 0, HALL_H, z - .2, z + .2, concrete); add(-HALL_W, HALL_W, HALL_H - .45, HALL_H, z - .17, z + .17, concrete); }
  }
  add(-.2, .2, HALL_H - .38, HALL_H, 0, HALL_D, concrete);
  // the floors above, the roof and its tank
  add(-5.45, 5.45, HALL_H, HALL_H + .3, -.25, HALL_D + .25, slab);
  for (let i = 0; i < 2; i++) {
    const y0 = HALL_H + .3 + i * 3.1;
    add(-HALL_W, HALL_W, y0, y0 + 2.8, 0, HALL_D, infill); windows(-HALL_W, HALL_W, y0, 0, HALL_D, 2.8);
    add(-5.45, 5.45, y0 + 2.8, y0 + 3.1, -.25, HALL_D + .25, slab);
  }
  add(2, 4, HALL_H + 6.5, HALL_H + 7.6, 9, 11, concrete);
  // the neighbours
  for (const [x0, x1, z0, z1, n] of [[-17, -7.5, 0, 13, 2], [7.5, 17, 2, 16, 3], [-6, 6, 18, 27, 4], [-18, -8, 16, 26, 3]]) {
    for (let i = 0; i < n; i++) { const y0 = i * 3.1; add(x0, x1, y0, y0 + 3.1, z0, z1, i % 2 ? infill : concrete); windows(x0, x1, y0, z0, z1, 3.1); }
  }
  // the crack: the logo's line on the far wall, a thin white core and two cyan halos
  const crack = [], lines = logoPoints(LOGO_CRACK).map((s) => s.map(onWall));
  for (const [r, o] of [[.014, 1], [.03, 0], [.07, 0]]) {
    const m = o ? new T.MeshBasicMaterial({color: 0xffffff}) : new T.MeshBasicMaterial({color: 0x22d3ee, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false});
    for (const s of lines) {
      const path = new T.CurvePath(); for (let i = 1; i < s.length; i++) path.add(new T.LineCurve3(new T.Vector3(-s[i - 1][0], s[i - 1][1], HALL_D - .01), new T.Vector3(-s[i][0], s[i][1], HALL_D - .01)));
      const mesh = new T.Mesh(new T.TubeGeometry(path, 96, r, 8, false), m); scene.add(mesh);
    }
    crack.push({m, o, r});
  }
  // dust in the cold air, drifting
  const N = 1400, dust = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dust[i * 3] = (Math.random() - .5) * 50; dust[i * 3 + 1] = Math.random() * 20; dust[i * 3 + 2] = Math.random() * 55 - 25; }
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;  // a soft round speck
  { const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dust, 3));
  const motes = new T.Points(dg, new T.PointsMaterial({color: 0xdff4ff, size: .06, map: new T.CanvasTexture(dot), transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false}));
  scene.add(motes);
  const white = new T.Color(0xffffff), cyan = new T.Color(0x22d3ee), v = new T.Vector3();
  let lastW = 0, lastH = 0;
  return {
    draw(pos, aim, roll, glow, f, W, H, ms) {
      if (W !== lastW || H !== lastH) { R.setSize(W, H, false); lastW = W; lastH = H; }
      cam.aspect = W / H; cam.fov = 2 * Math.atan(H / 2 / f) * 180 / Math.PI;
      cam.setViewOffset(W, H, 0, H * .04, W, H);  // the centre of the picture at .46 of the height, as on the canvas
      cam.updateProjectionMatrix();
      cam.position.set(-pos[0], pos[1], pos[2]); cam.up.set(-Math.sin(roll), Math.cos(roll), 0); cam.lookAt(-aim[0], aim[1], aim[2]);
      cam.updateMatrixWorld();
      crack[0].m.color.copy(white).lerp(cyan, glow);
      crack[1].m.opacity = .45 * glow; crack[2].m.opacity = .14 * glow;
      glowLight.intensity = 3.5 * glow;
      motes.position.y = -((ms / 1000 * .12) % 2); motes.rotation.y = ms / 1000 * .004;
      R.render(scene, cam);
      return (p) => { v.set(-p[0], p[1], p[2]).applyMatrix4(cam.matrixWorldInverse); const d = -v.z; return [f * v.x / d, -f * v.y / d, d]; };
    },
    stop() { try { R.dispose(); } catch (e) {} },
  };
}

// igloo.inc's text: letters that settle from random glyphs, left to right (D211). Never with "reduce motion".
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-+*#';
function scramble(node, ms = 600) {
  if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const texts = []; const walk = (n) => { for (const c of n.childNodes) { if (c.nodeType === 3) { if (c.textContent.trim()) texts.push([c, c.textContent]); } else walk(c); } }; walk(node);
  const t0 = performance.now(), id = (node.dataset.scr = String(Math.random()));
  (function tick(now) {
    if (node.dataset.scr !== id) return;
    const k = Math.min(1, (now - t0) / ms);
    for (const [c, s] of texts) {
      const fixed = Math.floor(s.length * k);
      c.textContent = s.slice(0, fixed) + [...s.slice(fixed)].map((ch) => (ch === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    }
    if (k < 1) requestAnimationFrame(tick); else for (const [c, s] of texts) c.textContent = s;
  })(t0);
}
