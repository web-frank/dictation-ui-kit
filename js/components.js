// Шаблонные функции компонентов (строки HTML). Используются страницами и витриной #kit.
import { icon, tile } from './icons.js';
import { esc } from './ui.js';

export const row = ({ i, t, s, end = '', go, cls = '', tag, attrs = '' }) => {
  const el = tag || (go ? 'button' : 'div');
  return `<${el} class="row ${i ? '' : 'plain'} ${cls}" ${go ? `data-go="${go}"` : ''} ${attrs}>${i ? tile(i) : ''}<div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div><div class="end">${end}${go ? icon('chev', 'chev') : ''}</div></${el}>`;
};
export const list = (rows, cls = '') => `<section class="list ${cls}">${rows.join('')}</section>`;
export const btn = (t, cls = '', attrs = '') => `<button class="btn ${cls}" ${attrs}>${t}</button>`;
export const ibtn = (i, label, attrs = '', cls = '') => `<button class="btn round sm ghost ${cls}" aria-label="${esc(label)}" data-tip="${esc(label)}" ${attrs}>${icon(i, 'ic')}</button>`;
export const sw = (k, on, label, extra = '') => `<button class="switch" role="switch" aria-checked="${on}" data-sw="${k}" aria-label="${esc(label)}" ${extra}></button>`;
export const head = (i, t, s) => `<div class="page-head">${tile(i)}<h1>${t}</h1></div><p class="lead">${s}</p>`;
export const tag = (t, kind = '', dot = false) => `<span class="tag ${kind}">${dot ? '<i class="dot"></i>' : ''}${t}</span>`;
export const check = (still = false) => `<span class="check ${still ? 'still' : ''}" role="img" aria-label="Готово">${icon('check')}</span>`;
export const progress = (v, label, cls = '') => v == null
  ? `<div class="progress indet ${cls}" role="progressbar" aria-label="${esc(label)}"><i></i></div>`
  : `<div class="progress ${cls}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><i style="--v:${v}%"></i></div>`;

/** Сегмент. kind: 'radio' (выбор значения) | 'tabs' (переключает панель). items: строки или {t, i} */
export function seg(name, items, cur, { kind = 'radio', label = '', icons = false, panel } = {}) {
  const tabs = kind === 'tabs';
  return `<div class="seg ${icons ? 'icons' : ''}" role="${tabs ? 'tablist' : 'radiogroup'}" aria-label="${esc(label || name)}" data-seg="${name}" data-kind="${kind}"><span class="thumb" aria-hidden="true"></span>${items.map((x, n) => {
    const o = typeof x === 'string' ? { t: x } : x, on = n === cur;
    return `<button role="${tabs ? 'tab' : 'radio'}" ${tabs ? `aria-selected="${on}"${panel ? ` aria-controls="${panel}"` : ''}` : `aria-checked="${on}"`} tabindex="${on ? 0 : -1}" data-i="${n}" ${o.t && icons ? `aria-label="${esc(o.t)}" data-tip="${esc(o.t)}"` : ''}>${o.i ? icon(o.i, 'ic') : ''}${icons ? '' : esc(o.t)}${!icons && o.html ? o.html : ''}</button>`;
  }).join('')}</div>`;
}

export const stepper = (steps, cur) => `<ol class="stepper" aria-label="Шаги" style="list-style:none;padding:0">${steps.map((s, n) => `${n ? `<li class="ln ${n <= cur ? 'done' : ''}" aria-hidden="true"></li>` : ''}<li class="st ${n < cur ? 'done' : ''}" ${n === cur ? 'aria-current="step"' : ''}><i>${n < cur ? icon('check') : n + 1}</i><span>${esc(s)}</span></li>`).join('')}</ol>`;

export const skelRows = n => list(Array.from({ length: n }, () => `<div class="row" aria-hidden="true"><i class="skel tile-s"></i><div><i class="skel l1"></i><i class="skel l2"></i></div><i class="skel btn-s"></i></div>`));

/* ---------- Пустые состояния: иллюстрации на чистом SVG ---------- */
const E = {
  search: `<defs><linearGradient id="es1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#f1d9ff"/></linearGradient></defs>
    <ellipse cx="80" cy="108" rx="48" ry="6" fill="#000" opacity=".06"/>
    <rect x="30" y="26" width="84" height="62" rx="14" fill="#fff" stroke="#000" stroke-opacity=".1"/>
    <rect x="42" y="40" width="40" height="7" rx="3.5" fill="#000" opacity=".1"/><rect x="42" y="54" width="60" height="7" rx="3.5" fill="#000" opacity=".07"/><rect x="42" y="68" width="30" height="7" rx="3.5" fill="#000" opacity=".07"/>
    <circle cx="106" cy="74" r="20" fill="url(#es1)" fill-opacity=".75" stroke="#fff" stroke-width="2"/><circle cx="106" cy="74" r="20" fill="none" stroke="#111" stroke-width="3"/>
    <path d="M120 88l14 14" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M98 66a11 11 0 0110-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  keys: `<defs><linearGradient id="ek1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#c5aaff"/></linearGradient></defs>
    <ellipse cx="80" cy="108" rx="48" ry="6" fill="#000" opacity=".06"/>
    <rect x="34" y="34" width="92" height="60" rx="16" fill="#fff" stroke="#000" stroke-opacity=".1"/>
    <rect x="46" y="62" width="44" height="7" rx="3.5" fill="#000" opacity=".1"/><rect x="46" y="76" width="64" height="7" rx="3.5" fill="#000" opacity=".07"/>
    <circle cx="104" cy="36" r="20" fill="url(#ek1)"/><circle cx="104" cy="36" r="20" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="98" cy="40" r="5"/><path d="M102 36l10-10M108 30l4 4"/></g>
    <path d="M92 24a14 14 0 0110-5" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  quiet: `<defs><linearGradient id="eq1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6f5e6"/><stop offset="1" stop-color="#cfe6ff"/></linearGradient></defs>
    <ellipse cx="80" cy="108" rx="48" ry="6" fill="#000" opacity=".06"/>
    <circle cx="80" cy="58" r="38" fill="url(#eq1)"/><circle cx="80" cy="58" r="38" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M62 60a18 18 0 0136 0" stroke="#111" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <circle cx="68" cy="54" r="2.8" fill="#111"/><circle cx="92" cy="54" r="2.8" fill="#111"/><path d="M72 70q8 6 16 0" stroke="#111" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M60 36a26 26 0 0116-9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/>
    <g fill="#111" opacity=".5" font-size="12" font-weight="700" font-family="sans-serif"><text x="116" y="34">z</text><text x="126" y="24" font-size="9">z</text></g>`,
};
export const empty = (kind, title, text, action = '') => `<div class="empty" role="status"><svg viewBox="0 0 160 120" aria-hidden="true">${E[kind]}</svg><b>${title}</b><p>${text}</p>${action}</div>`;
