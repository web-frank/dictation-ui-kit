// Логотип: живое облако точек. При наведении частицы стягиваются в плотный шар
// и следуют за курсором (внутри холста); при уходе — рассыпаются обратно.
export function particles(canvas, count = 130) {
  const dpr = Math.min(devicePixelRatio || 1, 2), S = canvas.clientWidth || 84;
  canvas.width = canvas.height = S * dpr;
  const g = canvas.getContext('2d'); g.scale(dpr, dpr);
  const R = S / 2 - 4, rnd = (a, b) => a + Math.random() * (b - a), C = S / 2;
  const ps = Array.from({ length: count }, () => {
    const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * R;
    return { x: C + Math.cos(a) * r, y: C + Math.sin(a) * r, vx: 0, vy: 0, a, r, s: rnd(.6, 2.2), w: rnd(.2, 1) * (Math.random() < .5 ? -1 : 1), ph: rnd(0, 6.283) };
  });
  let hot = 0, target = 0, last = performance.now(), raf, cx = C, cy = C, px = C, py = C;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  canvas.addEventListener('pointerenter', () => target = 1);
  canvas.addEventListener('pointerleave', () => { target = 0; px = py = C; });
  canvas.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect();
    px = (e.clientX - b.left) / b.width * S; py = (e.clientY - b.top) / b.height * S;
  });
  function frame(t) {
    const dt = Math.min((t - last) / 1000, .05); last = t;
    hot += (target - hot) * Math.min(dt * 5, 1);
    // центр шара плавно едет к курсору, но не выходит за круг
    cx += (px - cx) * Math.min(dt * 9, 1); cy += (py - cy) * Math.min(dt * 9, 1);
    const dx = cx - C, dy = cy - C, d = Math.hypot(dx, dy), lim = R * .45, k = d > lim ? lim / d : 1;
    const ox = C + dx * k, oy = C + dy * k;
    g.clearRect(0, 0, S, S);
    for (const p of ps) {
      p.a += p.w * dt * .35;
      const rr = p.r * (1 - hot * .72) + Math.sin(t / 900 + p.ph) * 1.6;
      const mx = C + (ox - C) * hot, my = C + (oy - C) * hot;
      const tx = mx + Math.cos(p.a) * rr, ty = my + Math.sin(p.a) * rr;
      p.vx = (p.vx + (tx - p.x) * .12) * .78; p.vy = (p.vy + (ty - p.y) * .12) * .78;
      p.x += p.vx; p.y += p.vy;
      g.globalAlpha = .45 + .5 * (p.s / 2.2) + hot * .15;
      g.fillStyle = '#111'; g.beginPath(); g.arc(p.x, p.y, p.s * (1 + hot * .5), 0, 6.283); g.fill();
    }
    if (!still) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
