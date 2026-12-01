const topoMain = () => {
  const SITE = JSON.parse(document.getElementById('site-data').textContent);
  const PROJECTS = SITE.projects, XP = SITE.xp;

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const THEMES = {
    mix:    { name: 'Night Quad (mix)', dark: true, bg: '#0e141b', card: '#151d26', tile: '#1b2530', text: '#f2ede1', muted: '#c4bdab', accent: '#ffb38a', accent2: '#8cc4df', accent3: '#ffd6b5', on: '#1c0e06', line: '#8197ab', lo: '#0e141b', hi: '#223042' },
    field:  { name: 'Field Quad (paper + survey red)', dark: false, bg: '#ece5d3', card: '#f7f2e4', tile: '#f1ead8', text: '#221c15', muted: '#54493b', accent: '#a63d24', accent2: '#2c6a88', accent3: '#3d6630', on: '#fbf6ea', line: '#8f6235', lo: '#ece5d3', hi: '#e2d6b8' },
    slate:  { name: 'Slate + Peach (current)', dark: true, bg: '#0b0f14', card: '#131921', tile: '#1b2430', text: '#f3f5fb', muted: '#bfc8d2', accent: '#ffb38a', accent2: '#a9bccf', accent3: '#ffd6b5', on: '#1c0e06', line: '#7890a5', lo: '#0b0f14', hi: '#223042' },
    teal:   { name: 'Deep Teal + Coral', dark: true, bg: '#061416', card: '#0b1f22', tile: '#12302f', text: '#effaf8', muted: '#b4cfcb', accent: '#ff8a73', accent2: '#6fd3c4', accent3: '#ffc2b3', on: '#2a0a03', line: '#4a9a92', lo: '#061416', hi: '#16403b' },
    night:  { name: 'Night Survey (navy + gold)', dark: true, bg: '#0a0f1f', card: '#121a30', tile: '#1a2440', text: '#f2f4fb', muted: '#bcc4da', accent: '#f2c14e', accent2: '#8fb3ff', accent3: '#ffe19a', on: '#221800', line: '#6b7fb3', lo: '#0a0f1f', hi: '#24305a' },
    survey: { name: 'Field Survey (light)', dark: false, bg: '#f3eedf', card: '#fffbf0', tile: '#f6f0e0', text: '#2b2118', muted: '#5b4a3a', accent: '#b4441f', accent2: '#2f6f8f', accent3: '#3f6a2f', on: '#ffffff', line: '#9a6a38', lo: '#dfe8cc', hi: '#efdcbc' },
    paper:  { name: 'Paper + Ink Blue (light)', dark: false, bg: '#f4f1ea', card: '#fffdf8', tile: '#f7f4ec', text: '#16181d', muted: '#4a4f5a', accent: '#2346d8', accent2: '#b23a0b', accent3: '#0f766e', on: '#ffffff', line: '#6a6a80', lo: '#f4f1ea', hi: '#e2ddcf' },
  };
  const TERRAIN = { lines: 'No fill', shade: 'Hillshade', bands: 'Terraced bands' };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * (3 - 2 * t);
  const hash = (x, y, z) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const fade5 = t => t * t * t * (t * (t * 6 - 15) + 10);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const g = (dx, dy) => { const a = hash(xi + dx, yi + dy, 0) * Math.PI * 2; return Math.cos(a) * (fx - dx) + Math.sin(a) * (fy - dy); };
    const u = fade5(fx), v = fade5(fy);
    return lerp(lerp(g(0, 0), g(1, 0), u), lerp(g(0, 1), g(1, 1), u), v);
  }
  const OCT = 3;
  const SHEETS = {
    syr: { range: ['Hinds Hall', 43.0383, -76.1334], place: 'Syracuse, New York', survey: 'Surveyed 2023–2027', interval: 20, home: 'Home · Syracuse University',
      places: [['Onondaga Lake', 43.0888, -76.2058, 1], ['Downtown', 43.0479, -76.1499], ['Oakwood Cemetery', 43.0300, -76.1350], ['Clark Reservation', 42.9977, -76.0941],
        ['Jamesville Reservoir', 42.9736, -76.0695, 1], ['Green Lakes', 43.0466, -75.9834, 1], ['Skytop', 43.0171, -76.1186]] },
    la: { place: 'Los Angeles, California', survey: 'Surveyed summers 2024–2026', interval: 40, home: 'Griffith Observatory',
      places: [['Mount Hollywood', 34.1282, -118.3012], ['Hollywood Sign', 34.1341, -118.3217], ['Silver Lake Reservoir', 34.0974, -118.2640, 1], ['Elysian Park', 34.0829, -118.2344],
        ['Dodger Stadium', 34.0736, -118.2398], ['Glendale', 34.1469, -118.2478], ['Kenneth Hahn', 34.0122, -118.3700]] },
  };
  const MAPKEY = (() => { const k = new URLSearchParams(location.search).get('map'); return window.DEM && window.DEM[k] ? k : 'syr'; })();
  const SHEET = SHEETS[MAPKEY], DM = window.DEM && window.DEM[MAPKEY];
  const Z16 = DM ? (() => { const b = atob(DM.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); })() : null;
  function elevFt(x, y) {
    const gx = Math.min(Math.max((x - DM.x0) * DM.per, 0), DM.cols - 1.001), gy = Math.min(Math.max((y - DM.y0) * DM.per, 0), DM.rows - 1.001);
    const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, o = j * DM.cols + i;
    return ((Z16[o] * (1 - fx) + Z16[o + 1] * fx) * (1 - fy) + (Z16[o + DM.cols] * (1 - fx) + Z16[o + DM.cols + 1] * fx) * fy) / DM.scale;
  }
  const toWorld = (lat, lon) => ({ x: (lon - DM.lon0) / DM.dlon, y: (DM.lat0 - lat) / DM.dlat });
  function fbm(x, y) {
    if (Z16) return elevFt(x, y) / FT;
    let v = .5, a = .55, f = .8;
    for (let k = 0; k < OCT; k++) { v += a * noise(x * f + k * 17.3, y * f - k * 9.1); a *= .42; f *= 2.1; }
    return v;
  }

  const PX = 300, I0 = .025, FT = SHEET.interval / I0;
  const ft = v => Math.round(v * FT / 10) * 10;
  const fmt = n => n.toLocaleString('en-US');
  const coord = (wx, wy) => DM ? [DM.lat0 - wy * DM.dlat, -(DM.lon0 + wx * DM.dlon)] : [43.0481 - wy * .012, 76.1474 - wx * .016];

  const canvas = document.getElementById('map'), ctx = canvas.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');
  let W = 0, H = 0, T, C, clock = 0, mx = -1, my = -1, mouseAt = 0, dirty = true;

  const params = new URLSearchParams(location.search);
  const saved = (() => { try { return localStorage.getItem('topo-motion'); } catch { return null; } })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    theme: THEMES[params.get('theme')] ? params.get('theme') : (() => { try { const m = localStorage.getItem('topo-mode'); return THEMES[m] ? m : 'field'; } catch { return 'field'; } })(),
    terrain: TERRAIN[params.get('terrain')] ? params.get('terrain') : 'lines',
    hud: params.get('hud') !== '0',
    motion: ['full', 'gentle', 'off'].includes(params.get('motion')) ? params.get('motion') : ['full', 'gentle', 'off'].includes(saved) ? saved : reduce ? 'off' : 'gentle',
  };

  const stops = [...document.querySelectorAll('.stop')];
  const S_HOME = 0, S_PROJ = 1, S_XP = 2, S_AI = 3;
  document.getElementById('tb-place').textContent = `${SHEET.place} · ${SHEET.survey}`;
  document.getElementById('tb-int').textContent = `Contour interval ${SHEET.interval} ft`;
  document.getElementById("tb-src").textContent = `Elevation: AWS Terrain Tiles`;
  document.querySelectorAll('[data-sheet]').forEach(a => { a.classList.toggle('on', a.dataset.sheet === MAPKEY); a.href = `?map=${a.dataset.sheet}${location.hash}`; });
  if (DM) { const [la, lo] = coord(.4, .3); document.querySelector('.unroll__cover small').textContent = `${la.toFixed(4)}° N · ${lo.toFixed(4)}° W`; }

  function climb(x, y, r0) {
    let best = fbm(x, y);
    for (let r = r0; r > .003; r *= .8) for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2, qx = x + Math.cos(a) * r, qy = y + Math.sin(a) * r, v = fbm(qx, qy);
      if (v > best) { best = v; x = qx; y = qy; }
    }
    return { x, y, v: best };
  }
  const home = DM ? { x: .4, y: .3, v: fbm(.4, .3) } : climb(.4, .3, .5);
  const RANGE = DM && SHEET.range ? toWorld(SHEET.range[1], SHEET.range[2]) : { x: 4.6, y: 3.1 };
  let rangeZ = 1.5, peaks = [];
  function layoutPeaks() {
    const sec = document.getElementById('projects'), card = sec.querySelector('.range-card').getBoundingClientRect(), top0 = sec.getBoundingClientRect().top;
    const wide = W >= 900, n = PROJECTS.length;
    rangeZ = wide ? 1.3 : 1.5;
    const pinW = wide ? Math.min(210, Math.max(150, (W - card.right - 160) / 3.4)) : Math.min(170, W * .42);
    let F;
    if (wide) {
      const x0 = card.right + 40 + pinW / 2, x1 = W - 30 - pinW / 2, y0 = 60 + H * .14, y1 = H - 170, Y = [.05, .72, .3, 1, .45, .82];
      F = PROJECTS.map((_, i) => [(x0 + (x1 - x0) * i / (n - 1)) / W, (y0 + (y1 - y0) * Y[i]) / H]);
    } else {
      const y0 = card.bottom - top0 + 40, y1 = H - 150;
      F = PROJECTS.map((_, i) => [i % 2 ? .7 : .3, (y0 + (y1 - y0) * i / (n - 1)) / H]);
    }
    document.documentElement.style.setProperty('--pin-w', pinW + 'px');
    peaks = F.map(([fx, fy]) => { const x = RANGE.x + (fx * W - W / 2) / (PX * rangeZ), y = RANGE.y + (fy * H - H / 2) / (PX * rangeZ); return { x, y, v: fbm(x, y) }; });
  }
  const xpSpot = { x: RANGE.x + 2.8, y: RANGE.y + 1.6 }, aiSpot = { x: RANGE.x + 1.2, y: RANGE.y + 3.4 };

  function anchors() { return stops.map(s => s.offsetTop); }
  let A = [];
  function progress() {
    const y = scrollY;
    if (y <= A[0]) return 0;
    for (let i = 0; i < A.length - 1; i++) if (y < A[i + 1]) return i + (y - A[i]) / Math.max(1, A[i + 1] - A[i]);
    return A.length - 1;
  }

  function stopCam(i) {
    if (i === S_HOME) {
      const z = 1.15, tx = W < 760 ? W / 2 : W * .78, ty = W < 760 ? H * .2 : H * .5;
      return { cx: home.x - (tx - W / 2) / (PX * z), cy: home.y - (ty - H / 2) / (PX * z), z };
    }
    if (i === S_PROJ) return { cx: RANGE.x, cy: RANGE.y, z: rangeZ };
    if (i === S_XP) return { cx: xpSpot.x, cy: xpSpot.y, z: 1 };
    return { cx: aiSpot.x, cy: aiSpot.y, z: 1 };
  }
  function scrollCam(p) {
    if (state.motion === 'off') return stopCam(clamp(Math.round(p), 0, stops.length - 1));
    const i = Math.min(Math.floor(p), stops.length - 2), f = ease(clamp(p - i, 0, 1)), a = stopCam(i), b = stopCam(i + 1);
    const pull = state.motion === 'full' ? .45 * Math.sin(Math.PI * f) : 0;
    return { cx: lerp(a.cx, b.cx, f), cy: lerp(a.cy, b.cy, f), z: lerp(a.z, b.z, f) * (1 - pull) };
  }

  let openProj = -1, hot = -1, view = null, fade = 0;
  function targetCam(p) {
    if (openProj >= 0) {
      const z = state.motion === 'full' ? 3 : rangeZ, w = peaks[openProj];
      const tx = W < 760 ? W / 2 : Math.max(W * .2, (W - Math.min(760, W)) / 2), ty = W < 760 ? H * .14 : H * .5;
      return { cx: w.x - (tx - W / 2) / (PX * z), cy: w.y - (ty - H / 2) / (PX * z), z };
    }
    return state.motion === 'gentle' ? stopCam(clamp(Math.round(p), 0, stops.length - 1)) : scrollCam(p);
  }
  function stepCam(tgt, dt) {
    if (!view || state.motion === 'off') { view = { ...tgt }; fade = 0; return; }
    const far = Math.hypot(tgt.cx - view.cx, tgt.cy - view.cy) * PX * Math.min(tgt.z, view.z) > W * 1.1;
    if (state.motion === 'gentle' && far) {
      fade = Math.min(1, fade + dt / .35);
      if (fade >= 1) view = { ...tgt };
      return;
    }
    fade = Math.max(0, fade - dt / .35);
    const k = 1 - Math.exp(-dt * (state.motion === 'full' ? (openProj >= 0 ? 3 : 60) : 2.4));
    view = { cx: lerp(view.cx, tgt.cx, k), cy: lerp(view.cy, tgt.cy, k), z: Math.exp(lerp(Math.log(view.z), Math.log(tgt.z), k)) };
  }

  const S = 12;
  let G, cols, rows, lastP = 0;
  const SEG = [[],[[3,2]],[[2,1]],[[3,1]],[[0,1]],[[3,0],[2,1]],[[0,2]],[[3,0]],[[3,0]],[[0,2]],[[3,2],[0,1]],[[0,1]],[[3,1]],[[2,1]],[[3,2]],[]];

  function render(dt) {
    const p = progress(); lastP = p;
    stepCam(targetCam(p), dt);
    const cam = view;
    const near = i => clamp(1 - Math.abs(p - i) * 1.6, 0, 1);
    const projW = Math.max(near(S_PROJ), openProj >= 0 ? 1 : 0), xpW = clamp(p - S_PROJ, 0, 1) * (openProj >= 0 ? 0 : 1);
    cols = Math.ceil(W / S) + 2; rows = Math.ceil(H / S) + 2;
    if (!G || G.length !== cols * rows) G = new Float32Array(cols * rows);
    const k = 1 / (PX * cam.z);
    let lo = 9, hi = -9;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const v = fbm(cam.cx + (i * S - W / 2) * k, cam.cy + (j * S - H / 2) * k);
      G[j * cols + i] = v; if (v < lo) lo = v; if (v > hi) hi = v;
    }

    ctx.globalAlpha = 1; ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
    if (projW > .01 && state.terrain !== 'lines') { ctx.globalAlpha = projW; fillPass(cam); ctx.globalAlpha = 1; }

    const ring = p < .5 && openProj < 0 ? home : null;
    const hiL = ring ? Math.floor(ring.v / I0 - .5) * I0 : null;
    ctx.lineJoin = 'round';
    for (let n = Math.ceil(lo / I0); n * I0 <= hi; n++) {
      const L = n * I0, idx = n % 5 === 0;
      const path = new Path2D(); contour(path, L);
      let a = idx ? .55 : .26, w = idx ? 1.4 : .9, col = C.line;
      if (hiL !== null && Math.abs(L - hiL) < I0 / 4) { col = C.accent; a = .9; w = 2; }
      ctx.lineWidth = w; ctx.strokeStyle = css(col, a); ctx.stroke(path);
    }
    labels(cam);
    if (DM) places(cam, projW);
    if (projW > .01) trail(cam, projW);
    markers(cam, projW, p);
    if (xpW > 0) { ctx.fillStyle = css(C.bg, xpW * .45); ctx.fillRect(0, 0, W, H); }
    if (fade > 0) { ctx.fillStyle = css(C.bg, ease(fade)); ctx.fillRect(0, 0, W, H); }
    placePins(cam, projW * (1 - fade));
    furniture(cam, p);
  }

  function contour(path, L) {
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = G[j * cols + i], b = G[j * cols + i + 1], c = G[(j + 1) * cols + i + 1], d = G[(j + 1) * cols + i];
      const id = (a > L) << 3 | (b > L) << 2 | (c > L) << 1 | (d > L);
      if (id === 0 || id === 15) continue;
      const x0 = i * S, y0 = j * S;
      const pt = e => e === 0 ? [x0 + S * (L - a) / (b - a), y0] : e === 1 ? [x0 + S, y0 + S * (L - b) / (c - b)]
        : e === 2 ? [x0 + S * (L - d) / (c - d), y0 + S] : [x0, y0 + S * (L - a) / (d - a)];
      for (const [e1, e2] of SEG[id]) { const P = pt(e1), Q = pt(e2); path.moveTo(P[0], P[1]); path.lineTo(Q[0], Q[1]); }
    }
  }

  const toScreen = (cam, w) => [W / 2 + (w.x - cam.cx) * PX * cam.z, H / 2 + (w.y - cam.cy) * PX * cam.z];

  function places(cam, projW) {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (SHEET.range && projW > .05) {
      const [x, y] = toScreen(cam, toWorld(SHEET.range[1], SHEET.range[2]));
      ctx.globalAlpha = projW; ctx.fillStyle = T.text; ctx.strokeStyle = T.bg; ctx.lineWidth = 3;
      ctx.strokeRect(x - 6, y - 5, 12, 10); ctx.fillRect(x - 6, y - 5, 12, 10);
      ctx.font = '600 12px Newsreader, Georgia, serif'; ctx.textAlign = 'left';
      const t = SHEET.range[0].toUpperCase().split('').join(String.fromCharCode(8202));
      ctx.lineWidth = 4; ctx.strokeText(t, x + 12, y); ctx.fillText(t, x + 12, y); ctx.textAlign = 'center';
    }
    SHEET.places.forEach(([name, lat, lon, water]) => {
      const [x, y] = toScreen(cam, toWorld(lat, lon));
      if (x < -150 || y < -40 || x > W + 150 || y > H + 40) return;
      const big = water ? 15 : 13;
      ctx.font = water ? `italic 500 ${big}px Newsreader, Georgia, serif` : `600 ${big - 2}px Newsreader, Georgia, serif`;
      const label = water ? name : name.toUpperCase().split('').join(String.fromCharCode(8202));
      ctx.lineWidth = 4; ctx.strokeStyle = T.bg; ctx.globalAlpha = .85; ctx.strokeText(label, x, y);
      ctx.globalAlpha = water ? .95 : .7; ctx.fillStyle = water ? T.accent2 : T.text; ctx.fillText(label, x, y);
    });
    ctx.restore();
  }
  function labels(cam) {
    const k = PX * cam.z, d = Math.pow(2, Math.round(Math.log2(230 / k))), Ii = I0 * 5, h = 1.5 / k;
    const x0 = cam.cx - W / 2 / k, y0 = cam.cy - H / 2 / k, x1 = cam.cx + W / 2 / k, y1 = cam.cy + H / 2 / k;
    ctx.font = 'italic 500 11px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const kept = [home, ...peaks].flatMap(w => { const [x, y] = toScreen(cam, w); return [[x, y], [x + 70, y], [x, y + 40]]; });
    for (let gx = Math.floor(x0 / d) - 1; gx * d <= x1 + d; gx++) for (let gy = Math.floor(y0 / d) - 1; gy * d <= y1 + d; gy++) {
      const ox = (gx + .5 + (hash(gx, gy, 7) - .5) * .7) * d, oy = (gy + .5 + (hash(gx, gy, 11) - .5) * .7) * d;
      let x = ox, y = oy, v = fbm(x, y);
      const L = Math.round(v / Ii) * Ii;
      let gxv = 0, gyv = 0;
      for (let s = 0; s < 4; s++) {
        v = fbm(x, y); gxv = (fbm(x + h, y) - fbm(x - h, y)) / (2 * h); gyv = (fbm(x, y + h) - fbm(x, y - h)) / (2 * h);
        const g2 = gxv * gxv + gyv * gyv; if (g2 < 1e-6) break;
        const st = (v - L) / g2; x -= st * gxv; y -= st * gyv;
      }
      if (Math.abs(fbm(x, y) - L) > I0 * .08 || Math.hypot(x - ox, y - oy) > d * .5) continue;
      const sx = W / 2 + (x - cam.cx) * k, sy = H / 2 + (y - cam.cy) * k;
      if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 20 || kept.some(q => Math.hypot(q[0] - sx, q[1] - sy) < 120)) continue;
      kept.push([sx, sy]);
      let ang = Math.atan2(gyv, gxv) + Math.PI / 2;
      ang = ((ang + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
      const s = fmt(Math.round(L * FT));
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
      ctx.lineWidth = 5; ctx.strokeStyle = T.bg; ctx.strokeText(s, 0, 0);
      ctx.fillStyle = css(C.line, .95); ctx.fillText(s, 0, 0);
      ctx.restore();
    }
  }

  function fillPass(cam) {
    const r = 3, iw = Math.ceil(W / r), ih = Math.ceil(H / r);
    if (off.width !== iw || off.height !== ih) { off.width = iw; off.height = ih; }
    const img = octx.createImageData(iw, ih), d = img.data, shade = state.terrain === 'shade';
    const GX = new Float32Array(cols * rows), GY = new Float32Array(cols * rows);
    if (shade) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const o = j * cols + i;
      GX[o] = G[o + (i < cols - 1 ? 1 : 0)] - G[o - (i > 0 ? 1 : 0)];
      GY[o] = G[o + (j < rows - 1 ? cols : 0)] - G[o - (j > 0 ? cols : 0)];
    }
    const lo = C.lo, hi = C.hi, kz = 5 * Math.pow(cam.z, .55);
    const lit = T.dark ? [255, 255, 255] : [255, 252, 240], dk = T.dark ? [0, 0, 0] : [60, 40, 20];
    for (let y = 0; y < ih; y++) {
      const gy = y * r / S, j = Math.min(rows - 2, gy | 0), fy = gy - j;
      for (let x = 0; x < iw; x++) {
        const gx = x * r / S, i = Math.min(cols - 2, gx | 0), fx = gx - i, o = j * cols + i;
        const bl = A => lerp(lerp(A[o], A[o + 1], fx), lerp(A[o + cols], A[o + cols + 1], fx), fy);
        const v = bl(G);
        let c;
        if (shade) {
          const s = clamp(-(bl(GX) + bl(GY)) * kz, -1, 1), t = clamp((v - .3) / .45, 0, 1) * .6;
          const base = [lerp(lo[0], hi[0], t), lerp(lo[1], hi[1], t), lerp(lo[2], hi[2], t)];
          c = s > 0 ? base.map((b, n) => lerp(b, lit[n], s * (T.dark ? .14 : .35))) : base.map((b, n) => lerp(b, dk[n], -s * (T.dark ? .55 : .3)));
        } else {
          const t = clamp((Math.floor(v / I0) * I0 - .3) / .45, 0, 1);
          c = [lerp(lo[0], hi[0], t), lerp(lo[1], hi[1], t), lerp(lo[2], hi[2], t)];
        }
        const q = (y * iw + x) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, iw * r, ih * r);
  }

  function trail(cam, a) {
    const P = peaks.map(w => toScreen(cam, w));
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    ctx.setLineDash([7, 7]); ctx.lineWidth = 5; ctx.strokeStyle = css(C.bg, .55 * a); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.strokeStyle = css(C.accent, .9 * a); ctx.stroke(); ctx.setLineDash([]);
  }

  function markers(cam, projW, p) {
    const animate = state.motion === 'full';
    const tri = (x, y, on) => {
      ctx.fillStyle = css(on ? C.accent : C.line, 1);
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 7, y + 5); ctx.lineTo(x - 7, y + 5); ctx.closePath(); ctx.fill();
    };
    const ringAt = (x, y) => {
      const pr = animate ? (clock * .6) % 1 : .35;
      ctx.strokeStyle = css(C.accent, .6 * (1 - pr)); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 8 + pr * 30, 0, 7); ctx.stroke();
    };
    const homeA = 1 - projW;
    if (homeA > .02) {
      const [x, y] = toScreen(cam, home);
      ctx.globalAlpha = homeA; if (p < .5) ringAt(x, y); tri(x, y, true);
      ctx.font = 'italic 600 13px Newsreader, Georgia, serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const s = `${SHEET.home} · ${fmt(ft(home.v))} ft`;
      ctx.lineWidth = 4; ctx.strokeStyle = T.bg; ctx.strokeText(s, x + 13, y); ctx.fillStyle = T.text; ctx.fillText(s, x + 13, y);
      ctx.globalAlpha = 1;
    }
    if (projW > .02) {
      ctx.globalAlpha = projW;
      peaks.forEach((w, i) => { const [x, y] = toScreen(cam, w); const on = i === hot || i === openProj; if (on) ringAt(x, y); tri(x, y, on); });
      ctx.globalAlpha = 1;
    }
  }

  const pinsEl = document.getElementById('pins');
  pinsEl.innerHTML = PROJECTS.map((p, i) => `<a class="pin" href="#/project/${p.id}" data-i="${i}"><span class="pin__box"><b><span class="pin__n">${i + 1}</span>${esc(p.title)}</b><small data-pin-elev></small></span></a>`).join('');
  const pinEls = [...pinsEl.children];
  function placePins(cam, a) {
    const show = a > .05;
    pinsEl.classList.toggle('off', !show);
    pinsEl.inert = !show;
    if (!show) return;
    pinsEl.style.opacity = a;
    pinEls.forEach((el, i) => { const [x, y] = toScreen(cam, peaks[i]); el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
  }
  function setHot(i) {
    hot = i; dirty = true;
    pinEls.forEach((el, j) => el.classList.toggle('hot', j === i));
    document.querySelectorAll('.range-list a').forEach((el, j) => el.classList.toggle('hot', j === i));
  }
  [...pinEls, ...document.querySelectorAll('.range-list a')].forEach(el => {
    const i = el.dataset.i !== undefined ? +el.dataset.i : PROJECTS.findIndex(p => p.id === el.dataset.p);
    el.addEventListener('pointerenter', () => setHot(i)); el.addEventListener('pointerleave', () => setHot(-1));
    el.addEventListener('focus', () => setHot(i)); el.addEventListener('blur', () => setHot(-1));
  });

  const $ = id => document.getElementById(id);
  let hudAt = 0;
  function furniture(cam, p) {
    const act = clamp(Math.round(p), 0, stops.length - 1), ch = ['home', 'projects', 'experience', 'ai'][act];
    document.querySelectorAll('[data-ch]').forEach(a => a.classList.toggle('on', a.dataset.ch === ch));
    const now = performance.now();
    if (!state.hud || now - hudAt < 160) return;
    hudAt = now;
    const useMouse = now - mouseAt < 2500 && mx >= 0;
    const sx = useMouse ? mx : W / 2, sy = useMouse ? my : H / 2, k = 1 / (PX * cam.z);
    const [la, lo] = coord(cam.cx + (sx - W / 2) * k, cam.cy + (sy - H / 2) * k);
    const gi = clamp(Math.round(sx / S), 0, cols - 1), gj = clamp(Math.round(sy / S), 0, rows - 1);
    const dm = d => { const a = Math.abs(d), g = Math.floor(a); return `${g}°${((a - g) * 60).toFixed(1).padStart(4, '0')}′`; };
    const cTL = coord(cam.cx - W / 2 * k, cam.cy + (68 - H / 2) * k), cBR = coord(cam.cx + W / 2 * k, cam.cy + H / 2 * k);
    $('c-tl').textContent = `${dm(cTL[0])}N · ${dm(cTL[1])}W`; $('c-tr').textContent = `${dm(cTL[0])}N · ${dm(cBR[1])}W`; $('c-bl').textContent = `${dm(cBR[0])}N · ${dm(cTL[1])}W`;
    $('hud-pos').innerHTML = `<b>${la.toFixed(3)}° N</b> ${lo.toFixed(3)}° W`;
    $('hud-elev').innerHTML = `Elev <b>${fmt(Math.round(G[gj * cols + gi] * FT / 10) * 10)} ft</b>${useMouse ? ' (cursor)' : ''}`;
    const kmPerPx = 1.334 / (PX * cam.z), target = 90 * kmPerPx, mag = Math.pow(10, Math.floor(Math.log10(target)));
    const nice = [1, 2, 5, 10].map(n => n * mag).filter(n => n <= target).pop() || mag;
    $('scale-bar').style.width = (nice / kmPerPx).toFixed(0) + 'px';
    $('scale-lbl').textContent = nice >= 1 ? `${+nice.toFixed(1)} km` : `${Math.round(nice * 1000)} m`;
  }

  const route = $('route'), posts = [...route.querySelectorAll('.post')];
  const base = $('route-base'), line = $('route-line'), next = $('route-next');
  let routeLen = 0;
  function layoutRoute() {
    const n = W < 640 ? 1 : W < 900 ? 2 : 5;
    route.style.setProperty('--n', n);
    posts.forEach((el, i) => {
      const r = Math.floor(i / n), c = r % 2 ? n - 1 - (i % n) : i % n;
      el.style.gridRow = r + 1; el.style.gridColumn = c + 1;
    });
    const cs = getComputedStyle(route), R = route.getBoundingClientRect(), gap = parseFloat(cs.rowGap), cg = parseFloat(cs.columnGap);
    const pin = posts.map(el => { const b = el.getBoundingClientRect(); return { x: b.left - R.left + b.width / 2, y: b.top - R.top, l: b.left - R.left, r: b.right - R.left }; });
    const pts = i => {
      const a = pin[i], b = pin[i + 1], ya = a.y - gap / 2, yb = b.y - gap / 2;
      if (Math.abs(a.y - b.y) < 2) return [[a.x, a.y], [a.x, ya], [b.x, ya], [b.x, b.y]];
      const sx = n === 1 ? a.l - 14 : a.x > R.width / 2 ? a.r + cg / 2 : a.l - cg / 2;
      return [[a.x, a.y], [a.x, ya], [sx, ya], [sx, yb], [b.x, yb], [b.x, b.y]];
    };
    const rounded = P => {
      let d = `M${P[0][0]},${P[0][1]}`;
      for (let i = 1; i < P.length - 1; i++) {
        const [px, py] = P[i - 1], [cx, cy] = P[i], [nx, ny] = P[i + 1], rr = 12;
        const l1 = Math.hypot(cx - px, cy - py), l2 = Math.hypot(nx - cx, ny - cy), r1 = Math.min(rr, l1 / 2), r2 = Math.min(rr, l2 / 2);
        d += ` L${cx - (cx - px) / l1 * r1},${cy - (cy - py) / l1 * r1} Q${cx},${cy} ${cx + (nx - cx) / l2 * r2},${cy + (ny - cy) / l2 * r2}`;
      }
      return d + ` L${P[P.length - 1][0]},${P[P.length - 1][1]}`;
    };
    let all = [];
    for (let i = 0; i < posts.length - 2; i++) { const s = pts(i); all = all.concat(i ? s.slice(1) : s); }
    const dMain = rounded(all);
    base.setAttribute('d', dMain); line.setAttribute('d', dMain); next.setAttribute('d', rounded(pts(posts.length - 2)));
    base.setAttribute('stroke', 'currentColor'); base.style.color = 'var(--border-strong)'; base.setAttribute('stroke-width', '2'); base.setAttribute('stroke-dasharray', '2 6');
    line.setAttribute('stroke', 'var(--red)'); line.setAttribute('stroke-width', '4'); line.setAttribute('stroke-linecap', 'round');
    next.setAttribute('stroke', 'var(--red)'); next.setAttribute('stroke-width', '3'); next.setAttribute('stroke-dasharray', '8 8');
    routeLen = line.getTotalLength();
    line.style.strokeDasharray = routeLen;
    drawRoute();
  }
  function drawRoute() {
    const b = route.getBoundingClientRect(), tall = stops[S_XP].offsetHeight > H + 4;
    const t = state.motion === 'off' ? 1 : tall ? clamp((H * .85 - b.top) / b.height, 0, 1) : clamp((progress() - (S_XP - .75)) / .75, 0, 1);
    line.style.strokeDashoffset = routeLen * (1 - t);
    next.style.opacity = t > .97 ? 1 : .25;
  }
  posts.forEach(el => el.addEventListener('click', e => { if (!e.target.closest('a')) location.hash = `#/xp/${+el.dataset.xp + 1}`; }));

  const sheet = $('sheet');
  let opener = null, pushed = false;
  const chips = list => `<ul class="chips" aria-label="Built with">${list.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  function projectSheet(i) {
    const p = PROJECTS[i], page = p, [la, lo] = coord(peaks[i].x, peaks[i].y);
    const prev = PROJECTS[i - 1], nxt = PROJECTS[i + 1];
    const links = [page.repo && `<a class="button" href="${page.repo}" target="_blank" rel="noopener">Repository ↗</a>`, page.upstream && `<a class="button" href="${page.upstream}" target="_blank" rel="noopener">Team repo ↗</a>`].filter(Boolean).join('');
    return `<div class="sheet__bar"><button type="button" data-close>← Back to the map</button><span class="eyebrow" style="margin:0">Summit ${i + 1} of ${PROJECTS.length}</span></div>
      <div class="sheet__body">
        <div class="plate"><span>▲ <b>${fmt(ft(peaks[i].v))}</b> ft</span><span data-coord>${la.toFixed(3)}° N ${lo.toFixed(3)}° W</span></div>
        <h2 id="sheet-title" tabindex="-1">${esc(p.title)}</h2>
        <p class="sheet__lede">${esc(p.summary)}</p>
        ${chips(p.stack)}
        ${links ? `<div class="sheet__links">${links}</div>` : ''}
        ${page.html || ''}
      </div>
      <div class="sheet__nav">${prev ? `<a href="#/project/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${nxt ? `<a href="#/project/${nxt.id}">${esc(nxt.title)} →</a>` : ''}</div>`;
  }
  function xpSheet(i) {
    const x = XP[i], prev = XP[i - 1], nxt = XP[i + 1], proj = x.project && PROJECTS.find(p => p.id === x.project);
    return `<div class="sheet__bar"><button type="button" data-close>← Back to the board</button><strong>Experience trail · stop ${i + 1} of ${XP.length}</strong></div>
      <div class="sheet__body">
        <div class="xp-head post--${x.kind}"><span class="post__pin"><b>${i + 1}</b></span><p class="post__date" style="margin:0">${esc(x.dates)}</p></div>
        <h2 id="sheet-title" tabindex="-1">${esc(x.role)}</h2>
        <p class="post__org" style="font-size:1.05rem">${esc(x.org)}</p>
        <p>${esc(x.where)}</p>
        ${x.points.length ? `<ul>${x.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${proj ? `<p><a class="button" href="#/project/${proj.id}">Open project: ${esc(proj.title)}</a></p>` : ''}
      </div>
      <div class="sheet__nav">${prev ? `<a href="#/xp/${i}">← Earlier: ${esc(prev.role)}</a>` : '<span></span>'}${nxt ? `<a href="#/xp/${i + 2}">Later: ${esc(nxt.role)} →</a>` : ''}</div>`;
  }
  function router() {
    const m = location.hash.match(/^#\/(project|xp)\/(.+)$/);
    let html = null, kind = '';
    openProj = -1;
    if (m && m[1] === 'project') { const i = PROJECTS.findIndex(p => p.id === m[2]); if (i >= 0) { openProj = i; html = projectSheet(i); } }
    if (m && m[1] === 'xp') { const i = +m[2] - 1; if (XP[i]) { html = xpSheet(i); kind = ' sheet--xp'; } }
    dirty = true;
    if (html) {
      if (!sheet.classList.contains('open')) opener = document.activeElement;
      sheet.className = 'sheet open' + kind;
      sheet.innerHTML = html; sheet.scrollTop = 0;
      document.body.classList.add('sheet-open');
      sheet.querySelector('#sheet-title').focus({ preventScroll: true });
    } else if (sheet.classList.contains('open')) {
      sheet.classList.remove('open'); document.body.classList.remove('sheet-open');
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }
  }
  function closeSheet() {
    if (pushed) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); router(); }
  }
  addEventListener('hashchange', () => { pushed = /^#\//.test(location.hash); router(); });
  sheet.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return closeSheet();
    const a = e.target.closest('a[href^="#/"]');
    if (a) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); router(); }
  });

  function apply() {
    T = THEMES[state.theme];
    C = { bg: rgb(T.bg), line: rgb(T.line), accent: rgb(T.accent), lo: rgb(T.lo), hi: rgb(T.hi) };
    const txt = rgb(T.text), card = rgb(T.card), r = document.documentElement.style;
    Object.entries({ '--bg': T.bg, '--card': css(card, .93), '--card-solid': T.card, '--tile': T.tile, '--text': T.text, '--muted': T.muted,
      '--accent': T.accent, '--accent2': T.accent2, '--accent3': T.accent3, '--on-accent': T.on,
      '--border': css(txt, .16), '--border-strong': css(txt, .42), '--chip': css(txt, .07) }).forEach(([k, v]) => r.setProperty(k, v));
    document.querySelectorAll('[data-motion]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.motion === state.motion)));
    document.documentElement.classList.toggle('no-motion', state.motion === 'off');
    document.documentElement.classList.toggle('dark', T.dark);
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mode === 'mix') === T.dark)));
    document.body.classList.toggle('show-hud', state.hud);
    hudAt = 0; dirty = true; drawRoute();
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    state.theme = b.dataset.mode; apply();
    try { localStorage.setItem('topo-mode', state.theme); } catch { }
  });
  document.querySelectorAll('[data-motion]').forEach(b => b.onclick = () => {
    state.motion = b.dataset.motion;
    try { localStorage.setItem('topo-motion', state.motion); } catch { }
    apply();
  });

  const menu = $('menu'), menuBtn = $('menu-btn');
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.onclick = () => setMenu(menu.hidden);
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#menu, #menu-btn')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!menu.hidden) { setMenu(false); menuBtn.focus(); } else if (sheet.classList.contains('open')) closeSheet(); return; }
  });
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; mouseAt = performance.now(); if (state.hud) dirty = true; });
  addEventListener('scroll', () => { drawRoute(); dirty = true; }, { passive: true });

  const snapY = i => stops[i].offsetTop;
  const nearest = () => stops.reduce((b, _, i) => Math.abs(scrollY - snapY(i)) < Math.abs(scrollY - snapY(b)) ? i : b, 0);
  const isTall = i => stops[i].offsetHeight > H + 4;
  let lockUntil = 0, acc = 0, accAt = 0, lastAt = 0, lastAbs = 0;
  function goTo(i) {
    i = clamp(i, 0, stops.length - 1);
    lockUntil = performance.now() + (state.motion === 'off' ? 250 : 700);
    scrollTo({ top: snapY(i), behavior: state.motion === 'off' ? 'auto' : 'smooth' });
  }
  const blocked = e => sheet.classList.contains('open') || !menu.hidden || e.target.closest('.sheet, .menu, select, input');
  function insideTall(i, dir) {
    if (!isTall(i)) return false;
    const top = snapY(i), bot = top + stops[i].offsetHeight - H;
    return (dir > 0 && scrollY < bot - 2) || (dir < 0 && scrollY > top + 2);
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || blocked(e)) return;
    const i = nearest(), dir = Math.sign(e.deltaY);
    if (!dir || insideTall(i, dir)) return;
    e.preventDefault();
    const now = performance.now(), abs = Math.abs(e.deltaY);
    const tail = now - lastAt < 200 && abs <= lastAbs * 1.2;
    lastAt = now; lastAbs = abs;
    if (now < lockUntil || (tail && now - accAt > 60 && acc === 0)) return;
    if (now - accAt > 250) acc = 0;
    accAt = now; acc += e.deltaY;
    if (Math.abs(acc) > 40) { acc = 0; goTo(i + dir); }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (blocked(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, i = nearest();
    const dir = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? -1 : 0;
    if (k === 'Home') { e.preventDefault(); goTo(0); return; }
    if (k === 'End') { e.preventDefault(); goTo(stops.length - 1); return; }
    if (!dir || insideTall(i, dir) || performance.now() < lockUntil) return;
    e.preventDefault(); goTo(i + dir);
  });
  addEventListener('scrollend', () => {
    if (performance.now() < lockUntil || sheet.classList.contains('open')) return;
    const i = nearest();
    if (!isTall(i) && Math.abs(scrollY - snapY(i)) > 2) goTo(i);
  });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layoutPeaks(); layoutRoute(); A = anchors();
    pinEls.forEach((el, i) => { el.querySelector('[data-pin-elev]').textContent = `▲ ${fmt(ft(peaks[i].v))} ft · ${PROJECTS[i].stack.length} tools`; });
    view = null; dirty = true;
  }
  addEventListener('resize', resize);

  const face = document.querySelector('.face'), faceImg = face.querySelector('img');
  if (faceImg) {
    faceImg.addEventListener('error', () => face.classList.add('face--none'));
    if (faceImg.complete && !faceImg.naturalWidth) face.classList.add('face--none');
  }

  stops.forEach(s => {
    const box = s.querySelector('.card, .board');
    const parts = [box, ...box.querySelectorAll(':scope > :not(.board__screw):not(.route):not(.hello):not(.about):not(.ai-cols), .hello > *, .about > *, .ai-cols > *, .post')];
    parts.forEach((el, i) => { el.classList.add('bld'); el.style.setProperty('--i', i); });
  });
  function build(s) {
    if (s.classList.contains('built')) return;
    s.classList.add('built');
    const n = s.querySelectorAll('.bld').length;
    setTimeout(() => s.querySelectorAll('.bld').forEach(el => el.classList.remove('bld')), n * 75 + 1000);
  }
  let introRunning = false;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !(introRunning && e.target === stops[S_HOME])) build(e.target);
  }), { rootMargin: '-30% 0px -30% 0px' });

  const unroll = $('unroll');
  if (state.motion === 'off' || params.get('intro') === '0') {
    unroll.remove();
    stops.forEach(build);
  } else {
    introRunning = true;
    const homeTimer = setTimeout(() => build(stops[S_HOME]), 1100);
    const end = skip => {
      if (!introRunning) return;
      introRunning = false;
      clearTimeout(homeTimer); build(stops[S_HOME]);
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => removeEventListener(t, skipIntro, true));
      if (skip) { unroll.classList.add('skip'); setTimeout(() => unroll.remove(), 300); } else unroll.remove();
    };
    const skipIntro = () => end(true);
    unroll.addEventListener('animationend', e => { if (e.target === unroll) end(false); });
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, skipIntro, { capture: true, passive: true }));
  }
  stops.forEach(s => io.observe(s));

  let last = 0;
  function loop(ms) {
    const dt = last ? Math.min((ms - last) / 1000, .05) : 1 / 60; last = ms;
    if (!document.hidden && (state.motion !== 'off' || dirty)) {
      if (state.motion === 'full') clock += dt;
      render(dt); dirty = false;
    }
    requestAnimationFrame(loop);
  }
  resize(); apply(); router();
  requestAnimationFrame(loop);
};

(() => {
  const src = JSON.parse(document.getElementById('dem-src').textContent);
  const el = document.createElement('script');
  el.src = src[new URLSearchParams(location.search).get('map')] || src.syr;
  el.onload = el.onerror = topoMain;
  document.body.appendChild(el);
  new IntersectionObserver(([e]) => document.body.classList.toggle('at-home', e.isIntersecting), { threshold: .5 }).observe(document.getElementById('home'));
})();
