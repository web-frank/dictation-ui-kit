// Плавающие слои: toast, tooltip, popover/menu, modal/sheet. Только ванильный JS.
import { icon } from './icons.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const store = {
  get: (k, d) => { try { return JSON.parse(sessionStorage.getItem('gs:' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { sessionStorage.setItem('gs:' + k, JSON.stringify(v)); } catch {} },
};
let uid = 0; export const nid = p => `${p}-${++uid}`;

/* ---------- Toast (aria-live задан на контейнере #toasts) ---------- */
export function toast(msg, { action, onAction, ms } = {}) {
  const box = $('#toasts'), d = document.createElement('div');
  ms ??= action ? 6000 : 2600;
  d.className = 'toast' + (action ? '' : ' noact'); d.style.setProperty('--ms', ms + 'ms');
  d.innerHTML = `<span>${esc(msg)}</span>${action ? `<button class="toast-act">${esc(action)}</button>` : ''}<i class="toast-bar"></i>`;
  box.append(d);
  while (box.children.length > 3) box.firstElementChild.remove();
  let timer, left = ms, t0;
  const kill = () => { clearTimeout(timer); d.classList.add('out'); setTimeout(() => d.remove(), reduced() ? 0 : 220); };
  const arm = () => { t0 = Date.now(); timer = setTimeout(kill, left); };
  d.addEventListener('pointerenter', () => { clearTimeout(timer); left -= Date.now() - t0; });
  d.addEventListener('pointerleave', arm);
  d.addEventListener('focusin', () => { clearTimeout(timer); left -= Date.now() - t0; });
  d.addEventListener('focusout', arm);
  d.querySelector('.toast-act')?.addEventListener('click', () => { onAction?.(); kill(); });
  arm();
  return kill;
}

/* ---------- Позиционирование ---------- */
function place(el, anchor, { gap = 8, prefer = 'bottom', align = 'start' } = {}) {
  const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
  const room = { bottom: vh - r.bottom, top: r.top };
  let side = prefer; if (room[prefer] < h + gap + 8 && room[prefer === 'bottom' ? 'top' : 'bottom'] > room[prefer]) side = prefer === 'bottom' ? 'top' : 'bottom';
  let left = align === 'center' ? r.left + r.width / 2 - w / 2 : align === 'end' ? r.right - w : r.left;
  left = Math.max(8, Math.min(left, vw - w - 8));
  const top = side === 'bottom' ? Math.min(r.bottom + gap, vh - h - 8) : Math.max(8, r.top - h - gap);
  el.style.left = left + 'px'; el.style.top = top + 'px';
  el.style.setProperty('--ox', Math.max(8, Math.min(r.left + r.width / 2 - left, w - 8)) + 'px');
  el.style.setProperty('--oy', side === 'bottom' ? '0%' : '100%');
  return side;
}

/* ---------- Единственный открытый оверлей: меню или поповер ---------- */
let active = null;
export function closeOverlay(restore = true) {
  if (!active) return false;
  const { el, anchor } = active; active = null;
  el.classList.add('out'); setTimeout(() => el.remove(), reduced() ? 0 : 130);
  anchor.setAttribute('aria-expanded', 'false');
  document.removeEventListener('pointerdown', onOutside, true);
  if (restore) anchor.focus({ preventScroll: true });
  return true;
}
const onOutside = e => { if (active && !active.el.contains(e.target) && !active.anchor.contains(e.target)) closeOverlay(false); };
function openOverlay(anchor, el, opts) {
  closeOverlay(false); hideTip();
  document.body.append(el); place(el, anchor, opts);
  anchor.setAttribute('aria-expanded', 'true');
  active = { el, anchor };
  setTimeout(() => document.addEventListener('pointerdown', onOutside, true), 0);
}
export const overlayOpen = () => !!active;

/** Меню: items = [['Текст', checked?], '-', ...]; onPick(текст, индекс) */
export function menu(anchor, items, onPick, { prefer = 'bottom', label } = {}) {
  if (active && active.anchor === anchor) return closeOverlay();
  const m = document.createElement('div');
  m.className = 'menu glass'; m.setAttribute('role', 'menu'); if (label) m.setAttribute('aria-label', label);
  m.innerHTML = items.map((x, i) => x === '-' ? '<hr role="separator">' : `<button role="menuitemradio" aria-checked="${!!x[1]}" data-i="${i}" tabindex="-1">${esc(x[0])}${x[1] ? icon('check', 'ic') : ''}</button>`).join('');
  anchor.setAttribute('aria-haspopup', 'menu');
  openOverlay(anchor, m, { prefer });
  const bs = $$('button', m);
  (bs.find(b => b.getAttribute('aria-checked') === 'true') || bs[0])?.focus({ preventScroll: true });
  m.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; closeOverlay(); onPick(items[i][0], i); });
  m.addEventListener('keydown', e => {
    const i = bs.indexOf(document.activeElement);
    const mv = { ArrowDown: (i + 1) % bs.length, ArrowUp: (i - 1 + bs.length) % bs.length, Home: 0, End: bs.length - 1 }[e.key];
    if (mv != null) { e.preventDefault(); bs[mv].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeOverlay(); }
    else if (e.key === 'Tab') closeOverlay(false);
  });
}

/** Поповер с произвольным содержимым */
export function popover(anchor, html, { prefer = 'bottom', align = 'start' } = {}) {
  if (active && active.anchor === anchor) return closeOverlay();
  const p = document.createElement('div'), id = nid('pop');
  p.className = 'popover glass'; p.id = id; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', anchor.getAttribute('aria-label') || anchor.textContent.trim());
  p.tabIndex = -1; p.innerHTML = html;
  anchor.setAttribute('aria-haspopup', 'dialog'); anchor.setAttribute('aria-controls', id);
  openOverlay(anchor, p, { prefer, align });
  p.focus({ preventScroll: true });
  p.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeOverlay(); } });
}

/* ---------- Tooltip ---------- */
let tip, tipTimer, tipFor;
function hideTip() {
  clearTimeout(tipTimer);
  if (tip) { const t = tip; tip = null; t.classList.add('out'); setTimeout(() => t.remove(), 120); }
  if (tipFor) { tipFor.removeAttribute('aria-describedby'); tipFor = null; }
}
function showTip(el) {
  if (active || !document.contains(el)) return;
  hideTip();
  tip = document.createElement('div'); tip.className = 'tooltip glass'; tip.setAttribute('role', 'tooltip'); tip.id = 'tooltip';
  tip.innerHTML = esc(el.dataset.tip) + (el.dataset.kbd ? `<kbd>${esc(el.dataset.kbd)}</kbd>` : '');
  document.body.append(tip); tipFor = el; el.setAttribute('aria-describedby', 'tooltip');
  place(tip, el, { gap: 8, prefer: 'top', align: 'center' });
}
export function initTooltips() {
  document.addEventListener('pointerover', e => {
    const el = e.target.closest?.('[data-tip]'); if (!el || el === tipFor) return;
    if (e.pointerType === 'touch') return;
    clearTimeout(tipTimer); tipTimer = setTimeout(() => showTip(el), tip ? 0 : 420);
  });
  document.addEventListener('pointerout', e => { if (e.target.closest?.('[data-tip]')) hideTip(); });
  document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el && el.matches(':focus-visible')) showTip(el); });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('pointerdown', hideTip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
}

/* ---------- Modal / Sheet на <dialog>: фон inert, фокус возвращается, Esc закрывает ---------- */
/** modal({title, body, actions:[{label, value, primary, danger, focus}], wide, onMount(dlg, close)}) → Promise<value|null> */
export function modal({ title, body, actions = [{ label: 'Закрыть', value: true }], wide, onMount }) {
  return new Promise(res => {
    const prev = document.activeElement, d = document.createElement('dialog'), tid = nid('mt');
    d.className = 'modal glass' + (wide ? ' wide' : ''); d.setAttribute('aria-labelledby', tid);
    d.innerHTML = `<div class="modal-grab" aria-hidden="true"></div>
      <header><h3 id="${tid}">${esc(title)}</h3><button class="btn round sm ghost" data-v="__x" aria-label="Закрыть" data-tip="Закрыть">${icon('x', 'ic')}</button></header>
      <div class="modal-body">${body}</div>
      ${actions.length ? `<footer>${actions.map((a, i) => `<button class="btn ${a.primary ? 'primary' : ''} ${a.danger ? 'danger fill' : ''}" data-a="${i}" ${a.focus ? 'data-autofocus' : ''}>${esc(a.label)}</button>`).join('')}</footer>` : ''}`;
    document.body.append(d); d.showModal(); hideTip();
    let result = null, closing = false;
    const close = v => {
      if (closing) return; closing = true; result = v ?? null; d.classList.add('closing');
      setTimeout(() => { d.close(); cleanup(); }, reduced() ? 0 : 200);
    };
    let done = false;
    const cleanup = () => { if (done) return; done = true; d.remove(); prev?.isConnected && prev.focus?.({ preventScroll: true }); res(result); };
    d.addEventListener('close', cleanup);
    d.addEventListener('cancel', e => { e.preventDefault(); close(null); });
    d.addEventListener('click', e => {
      if (e.target === d) return close(null);
      const b = e.target.closest('[data-v],[data-a]'); if (!b) return;
      if (b.dataset.v === '__x') return close(null);
      if (b.dataset.a != null) close(actions[+b.dataset.a].value);
    });
    (d.querySelector('[data-autofocus]') || d.querySelector('.modal-body input,.modal-body button,footer .btn.primary') || d.querySelector('footer .btn') || d.querySelector('header .btn'))?.focus({ preventScroll: true });
    onMount?.(d, close);
  });
}

/** Подтверждение: confirmBox({title, text, ok, danger}) → Promise<boolean> */
export const confirmBox = ({ title, text, ok = 'Подтвердить', cancel = 'Отмена', danger }) =>
  modal({ title, body: `<p>${text}</p>`, actions: [{ label: cancel, value: false, focus: true }, { label: ok, value: true, primary: !danger, danger }] }).then(v => v === true);
