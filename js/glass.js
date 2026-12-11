// Динамика стекла и «магнитные» кнопки. Всё выключается при prefers-reduced-motion / на тач-экранах.
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const fine = matchMedia('(hover:hover) and (pointer:fine)');

/** Блик, следящий за курсором: пишет --mx/--my/--glint в каждый .glass */
export function initGlint() {
  let raf = 0, ev = null;
  addEventListener('pointermove', e => {
    if (!fine.matches || reduced.matches) return;
    ev = e; raf ||= requestAnimationFrame(() => {
      raf = 0;
      for (const g of document.querySelectorAll('.glass')) {
        const r = g.getBoundingClientRect(); if (!r.width) continue;
        const x = ev.clientX - r.left, y = ev.clientY - r.top;
        g.style.setProperty('--mx', x + 'px'); g.style.setProperty('--my', y + 'px');
        g.style.setProperty('--glint', x > -60 && y > -60 && x < r.width + 60 && y < r.height + 60 ? 1 : 0);
      }
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => document.querySelectorAll('.glass').forEach(g => g.style.setProperty('--glint', 0)));
}

/** «Магнитное» наведение: кнопка слегка тянется к курсору */
export function initMagnet() {
  let cur = null;
  const reset = el => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); };
  addEventListener('pointermove', e => {
    if (!fine.matches || reduced.matches) return;
    const b = e.target.closest?.('.btn:not([disabled]),.duck,.chips button');
    if (cur && cur !== b) { reset(cur); cur = null; }
    if (!b) return;
    cur = b; const r = b.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
    b.style.setProperty('--tx', (dx * 7).toFixed(1) + 'px'); b.style.setProperty('--ty', (dy * 6).toFixed(1) + 'px');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (cur) { reset(cur); cur = null; } });
}
