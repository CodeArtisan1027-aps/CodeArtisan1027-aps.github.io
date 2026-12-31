{
  const root = document.documentElement, $ = id => document.getElementById(id), TAU = Math.PI * 2;
  const N = innerWidth < 800 ? 2700 : 4600;
  const R = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

  // ---------- Shapes ----------
  // A shape is a list of [weight, sampler]. A sampler returns [x, y, z, colour 0-2] in a box of about -1 to 1, y down.
  const box = (cx, cy, cz, w, h, d, c) => () => {
    const f = R(w * h + h * d + w * d), s = Math.random() < .5 ? -.5 : .5, u = R() - .5, v = R() - .5;
    return f < w * h ? [cx + u * w, cy + v * h, cz + s * d, c] : f < w * h + h * d ? [cx + s * w, cy + u * h, cz + v * d, c] : [cx + u * w, cy + s * h, cz + v * d, c];
  };
  const edges = (cx, cy, cz, w, h, d, c, t = .02) => () => {
    const a = R(3) | 0, p = [0, 1, 2].map(i => (i === a ? R(-.5, .5) : Math.random() < .5 ? -.5 : .5));
    return [cx + p[0] * w + R(-t, t), cy + p[1] * h + R(-t, t), cz + p[2] * d + R(-t, t), c];
  };
  const tube = (a, b, r, c) => () => { const t = R(), q = R(TAU); return [a[0] + (b[0] - a[0]) * t + Math.cos(q) * r, a[1] + (b[1] - a[1]) * t + Math.sin(q) * r, a[2] + (b[2] - a[2]) * t + Math.sin(q * 2) * r, c]; };
  const tri = (a, b, d, c, t = .01) => () => { let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u + (d[i] - a[i]) * v + R(-t, t)).concat(c); };
  const ring = (rad, r, turn, c) => () => {
    const a = R(TAU), q = R(TAU), k = rad + Math.cos(q) * r, x = Math.cos(a) * k, y = Math.sin(a) * k * .38, z = Math.sin(a) * k * .92 + Math.sin(q) * r;
    return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), z, c];
  };
  const ball = (cx, cy, cz, r, c) => () => { const u = R(-1, 1), a = R(TAU), s = Math.sqrt(1 - u * u); return [cx + r * s * Math.cos(a), cy + r * u, cz + r * s * Math.sin(a), c]; };

  // Letters are drawn on a small canvas, then sampled and given depth.
  function text(str) {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), f = '800 200px "JetBrains Mono", "Arial Black", sans-serif';
    x.font = f; const w = Math.max(60, Math.ceil(x.measureText(str).width)); c.width = w + 20; c.height = 280;
    x.font = f; x.textBaseline = 'middle'; x.fillText(str, 10, 145);
    const d = x.getImageData(0, 0, c.width, 280).data, hit = [];
    for (let j = 0; j < 280; j += 2) for (let i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 128) hit.push(i, j);
    if (!hit.length) return [[1, ball(0, 0, 0, .8, 0)]];
    const k = Math.min(2.4 / w, 1.5 / 150);
    return [[1, () => { const q = (R(hit.length / 2) | 0) * 2, z = R() < .6 ? .14 : R(-.14, .14); return [(hit[q] + R(2) - c.width / 2) * k, (hit[q + 1] + R(2) - 140) * k, z, z === .14 ? 0 : R() < .5 ? 1 : 2]; }]];
  }

  const SHAPES = {
    word: () => text('ANIL'), root: () => text('ROOT'), braces: () => text('{}'),
    resume: () => [[1.6, edges(-.1, 0, 0, 1.3, 1.8, .06, 0, .014)], [.5, box(-.42, -.6, .03, .4, .36, .03, 1)],
      ...[-.7, -.52, -.16, .04, .24, .44, .64].map((y, i) => [.34, i < 2 ? box(.2, y, .03, .56, .05, .02, 0) : box(-.1 - (i % 3) * .08, y, .03, 1 - (i % 3) * .16, .05, .02, i === 4 ? 1 : 0)]),
      [1.3, () => { const a = R(TAU), q = R(TAU), k = .42 + Math.cos(q) * .05; return [.52 + Math.cos(a) * k, .3 + Math.sin(a) * k, .4 + Math.sin(q) * .05, 1]; }], [.6, tube([.83, .62, .4], [1.14, .96, .4], .06, 1)]],
    phone: () => [[2, edges(0, 0, 0, 1.02, 1.95, .14, 0, .02)], [1, box(0, 0, -.07, 1, 1.93, .01, 2)], [.12, box(0, -.86, .08, .26, .04, .02, 0)],
      ...[0, 1, 2].flatMap(c => [0, 1].map(r => [.3, box(-.3 + c * .3, -.6 + r * .3, .1, .2, .2, .06, (c + r) % 2 ? 1 : 0)])),
      [.45, box(-.28, .52, .12, .22, .44, .1, 0)], [.7, box(0, .4, .12, .22, .68, .1, 1)], [.35, box(.28, .59, .12, .22, .3, .1, 0)]],
    flower: () => [[.9, () => { const r = .26 * Math.sqrt(R()), a = R(TAU); return [r * Math.cos(a), -.32 + r * Math.sin(a), .12 + .1 * (1 - r / .26), 1]; }],
      [4.4, () => { const k = R(8) | 0, l = R(), w = Math.sin(Math.PI * Math.pow(l, .8)) * .2 * R(-1, 1), a = k * TAU / 8, d = .2 + l * .5; return [Math.cos(a) * d - Math.sin(a) * w, -.32 + Math.sin(a) * d + Math.cos(a) * w, .26 * Math.sin(l * 2.6) - w * w * 3, 0]; }],
      [.7, () => { const t = R(), q = R(TAU); return [Math.sin(t * 2.6) * .09 + Math.cos(q) * .022, -.1 + t * 1.15, -.04 + Math.sin(q) * .022, 2]; }],
      [.8, () => { const s = R() < .5 ? -1 : 1, l = R(), w = Math.sin(l * Math.PI) * .12 * R(-1, 1); return [.07 + s * l * .5, .74 - l * .3 + w + (s > 0 ? -.12 : 0), l * .2, 2]; }]],
    lock: () => [[4, () => { for (;;) { const p = box(0, .34, 0, 1.4, 1.1, .5, 0)(); const dx = p[0], dy = p[1] - .26; if (Math.abs(p[2]) > .24 && (Math.hypot(dx, dy) < .15 || (Math.abs(dx) < .065 && dy > 0 && dy < .4))) continue; return p; } }],
      [.6, () => { const a = R(TAU); return [Math.cos(a) * .17, .26 + Math.sin(a) * .17, .27, 1]; }],
      [1.5, () => { const t = R(), q = R(TAU), k = .46 + Math.cos(q) * .1, z = Math.sin(q) * .1; if (t < .7) { const a = Math.PI + t / .7 * Math.PI; return [Math.cos(a) * k, -.42 + Math.sin(a) * k, z, 1]; } return [(R() < .5 ? -1 : 1) * k, -.42 + (t - .7) / .3 * .22, z, 1]; }]],
    heart: () => [[1, () => { const a = R(TAU), b = Math.acos(R(-1, 1)), s = Math.sin(b); return [s * 16 * Math.sin(a) ** 3 / 16, -s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16, Math.cos(b) * .5, R() < .78 ? 0 : R() < .5 ? 1 : 2]; }]],
    screen: () => [[2, edges(0, -.12, 0, 2.2, 1.3, .1, 0, .022)], [1, box(0, -.12, -.05, 2.18, 1.28, .01, 2)], [1.6, tri([-.24, -.48, .1], [-.24, .24, .1], [.42, -.12, .1], 1, .05)], [.3, tube([0, .55, 0], [0, .8, 0], .05, 0)], [.5, box(0, .82, 0, .9, .04, .4, 0)]],
    bars: () => [...[.5, .8, .66, 1.1, 1.5].map((h, i) => [.5 + h, box(-.88 + i * .44, .85 - h / 2, 0, .28, h, .28, i === 4 ? 1 : 0)]), [.6, box(0, .88, 0, 2.3, .03, .5, 2)],
      ...[[-.88, .1, -.44, -.2], [-.44, -.2, 0, -.08], [0, -.08, .44, -.52], [.44, -.52, .98, -.95]].map(l => [.24, tube([l[0], l[1], .3], [l[2], l[3], .3], .02, 1)])],
    server: () => [-.72, -.24, .24, .72].flatMap(y => [[1, edges(0, y, 0, 1.7, .4, 1, 0, .012)], [1, box(0, y, 0, 1.7, .4, 1, 2)], ...[0, 1, 2].map(i => [.14, ball(-.68 + i * .17, y, .52, .05, 1)]), [.3, box(.32, y, .52, .8, .05, .02, 0)]]),
    atom: () => [[1.2, ball(0, 0, 0, .2, 1)], [2, ring(1.02, .03, 0, 0)], [2, ring(1.02, .03, TAU / 6, 0)], [2, ring(1.02, .03, -TAU / 6, 0)], [.4, ball(.9, .16, .4, .08, 1)], [.4, ball(-.5, -.82, .3, .08, 1)], [.4, ball(-.5, .82, .3, .08, 1)]],
    cap: () => [[3, () => { const u = R(-1, 1), v = R(-1, 1), e = R() < .3; const a = e ? Math.sign(u) : u; return [a * .78 + v * .78, -.36 + R(.05), a * .7 - v * .7, 0].map((n, i) => i === 1 ? -.36 + R(.05) : n); }],
      [1.6, () => { const a = R(TAU), t = R(); return [Math.cos(a) * (.6 - t * .03), -.28 + t * .52, Math.sin(a) * .56, 2]; }], [.3, tube([0, -.39, 0], [1.1, -.36, .3], .015, 1)], [.4, tube([1.1, -.36, .3], [1.1, .3, .3], .015, 1)], [.6, () => { const t = R(); return [1.1 + R(-1, 1) * (.03 + t * .08), .3 + t * .3, .3 + R(-1, 1) * (.03 + t * .08), 1]; }]],
    helix: () => [[2, () => { const t = R(-1, 1); return [Math.cos(t * 7) * .55 + R(-.035, .035), t * 1.1, Math.sin(t * 7) * .55 + R(-.035, .035), 0]; }], [2, () => { const t = R(-1, 1); return [-Math.cos(t * 7) * .55 + R(-.035, .035), t * 1.1, -Math.sin(t * 7) * .55 + R(-.035, .035), 1]; }],
      [1.5, () => { const t = ((R(16) | 0) + .5) / 8 - 1, u = R(-1, 1); return [Math.cos(t * 7) * .55 * u, t * 1.1 + R(-.012, .012), Math.sin(t * 7) * .55 * u, 2]; }]],
    plane: () => [[2, tri([1.15, -.6, 0], [-1.1, -.28, -.5], [-.35, .12, 0], 0)], [2, tri([1.15, -.6, 0], [-1.1, -.1, .75], [-.35, .12, 0], 0)], [1, tri([1.15, -.6, 0], [-.35, .12, 0], [-.42, .68, .08], 1)], [.8, () => { const t = R(); return [-.6 - t * .6, .6 + Math.sin(t * 5) * .14 + t * .16, .1 + R(.03), 2]; }]]
  };
  { const big = SHAPES.cap; SHAPES.cap = () => big().map(([w, f]) => [w, () => { const p = f(); return [p[0] * .82, p[1] * .82, p[2] * .82, p[3]]; }]); }
  SHAPES.flag = () => [[.8, tube([-.8, -1, 0], [-.8, 1.05, 0], .035, 1)], [4, () => { const u = R(), v = R(); return [-.76 + u * 1.7, -.95 + v * 1.05 + Math.sin(u * 5) * .09, Math.sin(u * 6) * .2, (u * 4 | 0) + (v * 3 | 0) & 1 ? 2 : 0]; }]];
  // The sign is drawn as strokes on one flat layer, so it stays readable.
  SHAPES.coin = () => { const z = .02, line = (a, b, w) => [w, tube([...a, z], [...b, z], .045, 1)];
    return [[2.2, () => { const a = R(TAU); return [Math.cos(a), Math.sin(a), R(-.11, .11), 0]; }], [1, () => { const a = R(TAU); return [Math.cos(a) * .84, Math.sin(a) * .84, 0, 0]; }],
      line([-.38, -.52], [.4, -.52], .8), line([-.38, -.24], [.4, -.24], .8), line([-.38, .04], [-.06, .04], .35), line([-.3, .04], [.26, .6], .8),
      [.8, () => { const a = R(-Math.PI / 2, Math.PI / 2), q = .28 + R(-.045, .045); return [-.06 + Math.cos(a) * q, -.24 + Math.sin(a) * q, z, 1]; }]]; };
  const SPINS = new Set(['flower', 'lock', 'server', 'atom', 'cap', 'helix']);
  // Three particle colours for each shape: main, accent, quiet.
  const INK = n => { const h = getComputedStyle(document.querySelector(`[data-shape=${n}]`)).getPropertyValue('--hue').trim(); return [h, '#ffffff', '#6f8f7c']; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function build(parts) {
    const out = new Float32Array(N * 4), sum = parts.reduce((s, p) => s + p[0], 0);
    let i = 0;
    parts.forEach(([w, f], k) => { const end = k === parts.length - 1 ? N : Math.min(N, i + Math.round(w / sum * N)); for (; i < end; i++) out.set(f(), i * 4); });
    return out;
  }
  const made = {}, shape = n => made[n] ??= build(SHAPES[n]());

  // ---------- WebGL ----------
  const cv = $('swarm'), gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), col = new Float32Array(N * 3), stiff = new Float32Array(N), glyph = new Float32Array(N).map(() => R(16) | 0);
  let W = 0, H = 0, dpr = 1, draw = () => {};
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    // Each particle is one character, picked from a 4 by 4 sheet drawn below.
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec3 p;attribute vec3 c;attribute float g;uniform vec3 r;varying vec4 v;varying vec2 o;
      void main(){float k=1./(1.-clamp(p.z,-500.,500.)*.0011);gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=clamp(13.*k,8.,20.)*r.z;v=vec4(c,clamp(1.+1.5*(k-1.),.34,1.));o=vec2(mod(g,4.),floor(g/4.));}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;varying vec2 o;uniform sampler2D t;void main(){float a=texture2D(t,(o+gl_PointCoord)*.25).a;if(a<.05)discard;gl_FragColor=vec4(v.rgb,v.a*a);}'));
    gl.linkProgram(p); gl.useProgram(p); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const sheet = document.createElement('canvas'), sx = sheet.getContext('2d'); sheet.width = sheet.height = 256;
    sx.font = '900 60px ui-monospace, Menlo, Consolas, monospace'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.fillStyle = '#fff';
    [...'01{}<>/;$#*+=&%x'].forEach((c, i) => sx.fillText(c, i % 4 * 64 + 32, (i >> 2) * 64 + 34));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const bufs = [['p', pos, 3], ['c', col, 3], ['g', glyph, 1]].map(([n, a, k]) => { const b = gl.createBuffer(), l = gl.getAttribLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); return [b, a]; });
    const u = gl.getUniformLocation(p, 'r');
    draw = () => {
      for (let i = 0; i < 40; i++) glyph[R(N) | 0] = R(16) | 0;
      for (const [b, a] of bufs) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); }
      gl.uniform3f(u, W, H, dpr); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    };
    root.classList.add('live');
  } else root.classList.add('plain');
  function size() {
    if (cv.clientWidth === W && cv.clientHeight === H) return;
    W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height);
  }

  // ---------- The swarm ----------
  const stages = [...document.querySelectorAll('.stage')], sections = stages.map(s => s.parentElement);
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = 0, goal = null, name = '', inks = null, scroll = scrollY, spin = 0, spinV = 0, tilt = 0, tiltV = 0, clock = 0;
  let mx = -9999, my = -9999, alarm = false;
  for (let i = 0; i < N; i++) { stiff[i] = R(.018, .062); pos[i * 3] = R(-.2, 1.2) * innerWidth; pos[i * 3 + 1] = R(-.2, 1.2) * innerHeight; pos[i * 3 + 2] = R(-300, 300); col.fill(1, i * 3, i * 3 + 3); }

  function burst(x, y, f) {
    for (let i = 0; i < N; i++) { const j = i * 3, dx = pos[j] - x, dy = pos[j + 1] - y, d = Math.hypot(dx, dy) + 30, k = f * R(.3, 1.3) * Math.min(1, 160 / d); vel[j] += dx / d * k; vel[j + 1] += dy / d * k; vel[j + 2] += R(-1, 1) * k; }
  }
  function choose() {
    let best = 0, near = 1e9;
    stages.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * .48); if (d < near) { near = d; best = i; } });
    if (best !== now || !goal) { now = best; name = stages[now].dataset.shape; goal = shape(name); inks = (alarm ? ['#ff4a4a', '#ffffff', '#ff4a4a'] : INK(name)).map(hex); spin = SPINS.has(name) ? -.5 : 0; tilt = 0; }
  }
  function step() {
    clock += 1 / 60; const t = clock, r = stages[now].getBoundingClientRect();
    // Move with the page, so the shape stays in its place while the visitor scrolls.
    const dy = scrollY - scroll; scroll = scrollY; if (dy) for (let j = 1; j < N * 3; j += 3) pos[j] -= dy;
    if (!grab) { spinV *= .95; tiltV *= .95; tilt *= .97; if (SPINS.has(name)) spin += .006; else spin *= .985; }
    spin += spinV; tilt += tiltV;
    const yaw = spin + (SPINS.has(name) ? 0 : Math.sin(t * .8) * .42), pit = tilt + .16 + Math.sin(t * .55) * .1;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
    const ox = r.left + r.width / 2, oy = r.top + r.height / 2, beat = name === 'heart' ? 1 + .1 * Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) + .05 * Math.pow(Math.max(0, Math.sin(t * 5.2 - .9)), 6) : 1;
    const S = Math.min(r.width / 2.7, r.height / 2.75, 330) * beat, scan = name === 'resume' ? ((t * .55) % 1.5) * 2 - 1.2 : 9;
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const q = i * 4; let x = goal[q], y = goal[q + 1], z = goal[q + 2], c = goal[q + 3];
      if (Math.abs(y - scan) < .06 && z < .2) { z += .16; c = 1; }
      if (name === 'server' && c === 1 && Math.sin(t * 7 + ((x * 31 + y * 57) | 0) * 2.1) < -.2) c = 2;
      if (name === 'bars' && y < .84) y += Math.sin(t * 2 + (x * 2.3 | 0)) * .035 * (.85 - y);
      const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cp - Z * sp, D = (y * sp + Z * cp) * S, f = 1 / (1 - D * .0011);
      const k = stiff[i], w = Math.sin(t * 1.7 + i) * 1.4;
      let ax = (ox + X * S * f + w - pos[j]) * k, ay = (oy + Y * S * f + Math.cos(t * 1.3 + i * 1.7) * 1.4 - pos[j + 1]) * k;
      const px = pos[j] - mx, py = pos[j + 1] - my, d2 = px * px + py * py;
      if (d2 < 5600) { const d = Math.sqrt(d2) + 1, g = (75 - d) * .05; ax += px / d * g; ay += py / d * g; }
      vel[j] = (vel[j] + ax) * .85; vel[j + 1] = (vel[j + 1] + ay) * .85; vel[j + 2] = (vel[j + 2] + (D - pos[j + 2]) * k) * .85;
      pos[j] += vel[j]; pos[j + 1] += vel[j + 1]; pos[j + 2] += vel[j + 2];
      const n = inks[c]; col[j] += (n[0] - col[j]) * .06; col[j + 1] += (n[1] - col[j + 1]) * .06; col[j + 2] += (n[2] - col[j + 2]) * .06;
    }
  }

  let raf = 0, last = 0, bank = 0;
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    bank = Math.min(bank + ms - last, 50); last = ms; if (bank < 16) return;
    size(); choose(); while (bank >= 16) { step(); bank -= 16.6; }
    draw();
  }
  // Paused: shapes still change with the scroll, but jump straight into place.
  function settle() { size(); choose(); clock = 0; spinV = tiltV = 0; vel.fill(0); const keep = stiff.slice(); stiff.fill(1); for (let i = 0; i < 40; i++) { clock = -1 / 60; step(); } stiff.set(keep); draw(); }
  function setStill(v) {
    still = v; root.classList.toggle('quiet', v); cancelAnimationFrame(raf); if (!gl) return;
    $('still').textContent = v ? 'play' : 'pause'; $('still').setAttribute('aria-pressed', v);
    if (v) settle(); else { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  let queued = false;
  const later = () => { if (still && gl && !queued) { queued = true; requestAnimationFrame(() => { queued = false; settle(); }); } };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
  document.addEventListener('visibilitychange', () => { if (still || !gl) return; cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  $('still').addEventListener('click', () => setStill(!still));

  // ---------- Touch ----------
  let grab = null;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || grab) { mx = e.clientX; my = e.clientY; }
    if (grab) { const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab.far += Math.abs(dx) + Math.abs(dy); spinV = dx * .008; tiltV = -dy * .004; if (still) { spin += spinV; } grab.x = e.clientX; grab.y = e.clientY; }
  }, { passive: true });
  stages.forEach(s => s.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, far: 0 }; }));
  const drop = e => { if (grab && e.type === 'pointerup' && grab.far < 8 && !still) burst(e.clientX, e.clientY, 60); grab = null; if (e.pointerType !== 'mouse') mx = my = -9999; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  root.addEventListener('pointerleave', () => { mx = my = -9999; });

  // ---------- Terminal ----------
  const words = ['ANIL', 'CODE', 'ROOT'], cache = {}, spell = w => cache[w] ??= build(text(w));
  let turn = 0, held = 0;
  setInterval(() => { if (still || document.hidden || name !== 'word' || grab || Date.now() < held) return; turn = (turn + 1) % 3; goal = made.word = spell(words[turn]); }, 4200);

  const out = $('out'), cmd = $('cmd'), wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
  function say(line, cls) { const p = document.createElement('p'); p.textContent = line; if (cls) p.className = cls; out.append(p); while (out.children.length > 80) out.firstChild.remove(); out.scrollTop = out.scrollHeight; }
  const PLACES = { __proto__: null, resume: ['resume', 'Resume Skill Analysis System'], school: ['phone', 'School Management Application'], garden: ['flower', 'The Digital Garden'], vault: ['lock', 'AES-256 Password Manager'], ayu: ['heart', 'Ayu, part of HMS'], fms: ['coin', 'Finance Management System'], party: ['screen', 'WebRTC Watch-Party'], finance: ['bars', 'Finance Dashboard (BudgetWise)'], server: ['server', 'In-house home server'] };
  const OTHER = { __proto__: null, jobs: 'atom', experience: 'atom', skills: 'braces', education: 'cap', log: 'helix', timeline: 'helix', flag: 'flag', ctf: 'flag', contact: 'plane', mail: 'plane', work: 'resume', lifeos: 'heart', hms: 'heart', budgetwise: 'bars' };
  const go = n => document.querySelector(`[data-shape=${n}]`).parentElement.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  const open = async a => { const n = PLACES[a]?.[0] || OTHER[a]; if (!n) return say(`open: ${a || 'nothing'}: not found. Try ls.`, 'bad'); say(`opening ${a} ...`); await wait(350); go(n); };
  const FLAG = 'ZmxhZ3tyZWFkX3RoZV9zb3VyY2V9';
  function check(v) {
    let ok = false; try { ok = btoa(v.trim()) === FLAG; } catch {}
    if (ok) { const s = document.querySelector('[data-shape=flag]'); if (s) { s.style.setProperty('--hue', '#4dff88'); s.dataset.shape = 'root'; goal = null; } const r = document.querySelector('[data-shape=root]').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60); }
    return ok ? 'Root access granted. Write to me and say how you found it.' : v.trim() === FLAG ? 'Close. That is still encoded.' : 'Wrong flag. View the page source and look near the top.';
  }
  // On a phone the keyboard hides the swarm, so close it and scroll back up.
  function show() { if (matchMedia('(max-width: 800px)').matches) { cmd.blur(); $('top').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); } }
  const COMMANDS = {
    help() { say('ls            list projects'); say('open <name>   go to a project, skills, jobs, log or mail'); say('whoami        who built this'); say('spell <word>  the swarm writes it'); say('breach        try to break in'); say('flag <text>   submit the hidden flag'); say('clear         empty the screen'); },
    ls() { Object.entries(PLACES).forEach(([k, v]) => say(k.padEnd(9) + v[1])); },
    whoami() { say('Anil Pratap Singh, also CodeArtisan.'); say('B.Tech in Computer Science. Two developer internships.'); say('Likes reverse engineering, local AI models and chess.'); },
    open, cd: open, cat: open,
    spell(a) { const w = a.replace(/[^\x20-\x7e]/g, '').slice(0, 9).toUpperCase(); if (!w.trim()) return say('spell: give me a word', 'bad'); held = Date.now() + 15000; made.word = spell(w); goal = null; show(); later(); say('done.'); },
    async breach() {
      show(); alarm = true; goal = null; root.classList.add('alarm'); const r = stages[0].getBoundingClientRect(); if (!still) burst(r.left + r.width / 2, r.top + r.height / 2, 70);
      for (const l of ['probing guest@codeartisan ...', 'bypassing firewall ...', 'dumping database ...']) { say(l, 'bad'); await wait(700); }
      say('0 rows. This site stores nothing, so there is nothing to steal.'); say('Try reading the source instead.'); alarm = false; goal = null; root.classList.remove('alarm'); later();
    },
    flag(a) { say(check(a)); }, clear() { out.textContent = ''; }, date() { say(new Date().toString()); }, echo(a) { say(a); },
    sudo() { say('guest is not in the sudoers file. Nice try.', 'bad'); }, exit() { say('There is no exit. Only scrolling.'); }, rm() { say('rm: permission denied. I worked hard on this.', 'bad'); }
  };
  const past = []; let back = 0, busy = false;
  async function run(line) {
    line = line.trim(); if (!line || busy) return; past.push(line); back = past.length; say('$ ' + line, 'in');
    const [c, ...a] = line.split(/\s+/), key = c.toLowerCase(), f = Object.hasOwn(COMMANDS, key) ? COMMANDS[key] : null, arg = a.join(' ');
    busy = true; try { if (f) await f(key === 'spell' || key === 'flag' || key === 'echo' ? arg : arg.toLowerCase()); else if (PLACES[key] || OTHER[key]) await open(key); else say(`${c}: command not found. Try help.`, 'bad'); } finally { busy = false; }
  }
  $('ask').addEventListener('submit', e => { e.preventDefault(); const v = cmd.value; cmd.value = ''; run(v); });
  cmd.addEventListener('keydown', e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); back = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? -1 : 1))); cmd.value = past[back] || ''; } });
  document.querySelector('.keys').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') run(e.target.textContent); });
  $('term').addEventListener('click', e => { if (!String(getSelection()) && e.target !== out) cmd.focus({ preventScroll: true }); });
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $('top').scrollIntoView(); cmd.focus({ preventScroll: true }); } });
  say('9 projects, 2 internships, 1 hidden flag.'); say('Type help, or tap a command below.');

  $('ctf').addEventListener('submit', e => { e.preventDefault(); $('verdict').textContent = check($('flag').value); });

  let key;
  async function seal() {
    try {
      key ??= await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      const o = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: crypto.getRandomValues(new Uint8Array(12)) }, key, new TextEncoder().encode($('plain').value));
      $('cipher').textContent = [...new Uint8Array(o)].map(b => b.toString(16).padStart(2, '0')).join(' ');
    } catch { $('cipher').textContent = 'This browser needs a secure (https) page to encrypt.'; }
  }
  $('plain').addEventListener('input', seal); seal();

  // Headings decrypt themselves as they come into view.
  const decode = h => {
    const full = h.textContent, t0 = performance.now(); h.setAttribute('aria-label', full);
    (function go(t) { const n = Math.max(0, (t - t0) / 28); h.textContent = [...full].map((c, i) => c === ' ' || c === '-' || i < n ? c : '01{}<>/$#*+=&%x'[R(15) | 0]).join(''); if (n < full.length) requestAnimationFrame(go); else h.textContent = full; })(t0);
  };
  const eyes = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { eyes.unobserve(e.target); if (!still) decode(e.target); } }), { threshold: .6 });
  document.querySelectorAll('h2').forEach(h => eyes.observe(h));

  const stat = () => { $('stat').textContent = `${N} chars  ${new Date().toTimeString().slice(0, 5)}`; };
  stat(); setInterval(stat, 10000);
  console.log('%cHello. You opened the console, so you already know where to look for the flag.', 'color:#4dff88;background:#070b09;padding:8px');

  setStill(still);
  // Redraw the lettering once the real typeface has arrived.
  document.fonts?.load('800 200px "JetBrains Mono"').then(() => { for (const k in cache) delete cache[k]; ['word', 'root', 'braces'].forEach(k => delete made[k]); goal = null; later(); }).catch(() => {});

  const copy = $('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('anilpratapsingh2704@gmail.com'); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the address to copy it'; }
    setTimeout(() => copy.textContent = 'Copy address', 2500);
  });
}
