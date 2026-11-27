(() => {
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('is-visible'));
  }

  const BG = '#0b0f14';
  const canvas = document.getElementById('bg');
  const toggle = document.getElementById('motion-toggle');
  const ctx = canvas && canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const STORE = 'bg-motion';

  let W = 0, H = 0, parts = [], clock = 0, last = 0, rafId = 0;
  const saved = (() => { try { return localStorage.getItem(STORE); } catch { return null; } })();
  let paused = saved ? saved === 'paused' : reduceMotion.matches;

  const angle = (x, y, t) => (Math.sin(x * 0.004 + t * 0.25) + Math.cos(y * 0.005 - t * 0.18)
    + 0.6 * Math.sin((x + y) * 0.009 + t * 0.4) + 0.4 * Math.cos(x * 0.013 - y * 0.017 - t * 0.3)) * Math.PI * 0.8;

  function spawn(p) {
    p.x = Math.random() * W; p.y = Math.random() * H;
    p.h = Math.random() * Math.PI * 2;
    p.s = 0.2 + Math.random() * 0.4;
    p.f = 0.3 + Math.random() * 1.2;
    p.ph = Math.random() * 7;
    p.bias = (Math.random() - 0.5) * 2.4;
    p.turn = 120 + Math.random() * 300;
    p.life = p.max = 500 + Math.random() * 900;
    p.trail = [];
    return p;
  }

  function step(t) {
    for (const p of parts) {
      if (--p.turn < 0) { p.bias = (Math.random() - 0.5) * 2.4; p.turn = 120 + Math.random() * 300; }
      let d = angle(p.x, p.y, t) + p.bias - p.h;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      p.h += d * 0.012 + (Math.random() - 0.5) * 0.06;
      const v = p.s * (0.55 + 0.45 * Math.sin(t * 1.2 * p.f + p.ph));
      p.x += Math.cos(p.h) * v; p.y += Math.sin(p.h) * v;
      p.trail.push(p.x, p.y);
      if (p.trail.length > 300) p.trail.splice(0, 2);
      if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20 || --p.life < 0) spawn(p);
    }
  }

  function draw(t) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    const gap = 16, n = Math.ceil(H / gap) + 8;
    const off = window.scrollY * 0.12, base = Math.floor(off / gap), shift = off - base * gap;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      const y0 = i * gap - 60 - shift, g = i + base, depth = Math.min(1, Math.max(0, y0 / H));
      ctx.beginPath();
      for (let x = 0; x <= W; x += 5) {
        const env = 0.5 + 0.5 * Math.sin(x * 0.0025 + g * 0.05 - t * 0.2);
        const w = Math.sin(angle(x, y0, t)) * 0.65 + Math.sin(x * 0.012 - t * 0.9 + g * 0.28 + Math.sin(g * 1.7) * 2) * 0.35;
        const y = y0 + w * 44 * (0.35 + 0.65 * env);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fillStyle = 'rgba(11,15,20,0.82)'; ctx.fill();
      ctx.strokeStyle = `hsla(${210 + 6 * Math.sin(g * 0.2 - t * 0.5)},22%,${45 + 8 * depth}%,${0.35 + 0.35 * depth})`;
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.6;
    const bands = [0.05, 0.12, 0.22, 0.35, 0.5, 0.7, 0.9];
    for (const p of parts) {
      const tr = p.trail, m = tr.length / 2;
      if (m < 2) continue;
      const fade = Math.min(1, (p.max - p.life) / 60, p.life / 60);
      const hue = 22 + 8 * Math.sin(p.ph + t * 0.3);
      for (let k = 0; k < bands.length; k++) {
        const i0 = Math.floor(k * (m - 1) / bands.length), i1 = Math.floor((k + 1) * (m - 1) / bands.length);
        if (i1 <= i0) continue;
        ctx.strokeStyle = `hsla(${hue},85%,68%,${bands[k] * fade})`;
        ctx.beginPath(); ctx.moveTo(tr[i0 * 2], tr[i0 * 2 + 1]);
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(tr[i * 2], tr[i * 2 + 1]);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: Math.max(20, Math.round(W * H / 9000)) }, () => spawn({}));
    for (let i = 0; i < 240; i++) { clock += 1 / 60; step(clock * 0.45); }
    draw(clock * 0.45);
  }

  function loop(ms) {
    const dt = last ? Math.min((ms - last) / 1000, 0.05) : 1 / 60;
    last = ms;
    clock += dt;
    step(clock * 0.45);
    draw(clock * 0.45);
    rafId = requestAnimationFrame(loop);
  }

  function start() { if (!rafId && !paused && !document.hidden) { last = 0; rafId = requestAnimationFrame(loop); } }
  function stop() { cancelAnimationFrame(rafId); rafId = 0; }

  function render() {
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.querySelector('.motion-toggle__label').textContent = paused ? 'Play background' : 'Pause background';
    paused ? stop() : start();
  }

  if (ctx) {
    resize();
    window.addEventListener('resize', () => { resize(); });
    window.addEventListener('scroll', () => { if (paused) draw(clock * 0.45); }, { passive: true });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    toggle.addEventListener('click', () => {
      paused = !paused;
      try { localStorage.setItem(STORE, paused ? 'paused' : 'playing'); } catch { }
      render();
    });
    render();
  } else if (toggle) {
    toggle.style.display = 'none';
  }

})();
