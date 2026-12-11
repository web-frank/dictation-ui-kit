import { icon, tile } from './icons.js';
import { particles } from './particles.js';
import { $, $$, store, toast, menu, popover, closeOverlay, overlayOpen, initTooltips, reduced } from './ui.js';
import { PAGES, NAV, S, ctx, MENUS, POPS, ACTS, guard, grant } from './pages.js';
import { initGlint, initMagnet } from './glass.js';

const ITEMS = NAV.filter(n => n.id);
const view = $('#view'), nav = $('#nav'), main = $('#main'), win = $('#window');
let cur = null, stopLogo = null;

/* Иконки из data-ic */
$$('[data-ic]').forEach(e => e.innerHTML = icon(e.dataset.ic, 'ic'));

/* ---------- Навигация ---------- */
function renderNav() {
  nav.innerHTML = NAV.map(n => n.g ? `<h6>${n.g}</h6>` : `<a class="nav-item" href="#${n.id}" data-id="${n.id}">${tile(n.i)}<span>${n.t}</span>${n.badge ? `<span class="badge" aria-label="${n.badge} новое">${n.badge}</span>` : ''}</a>`).join('') + '<span class="nav-pill" id="navpill" aria-hidden="true"></span>';
}
function movePill() {
  const el = $(`.nav-item[data-id="${cur}"]`, nav), p = $('#navpill'); if (!el || !p || !el.offsetHeight) return;
  const first = p.style.opacity !== '1';
  if (first) p.style.transition = 'none';
  p.style.opacity = 1; p.style.height = el.offsetHeight + 'px'; p.style.transform = `translateY(${el.offsetTop}px)`;
  if (first) { p.offsetWidth; p.style.transition = ''; }
}

/* ---------- Сегменты: индикатор с пружиной, стрелки, роли ---------- */
function placeThumb(sg) {
  const t = $('.thumb', sg), b = $('[aria-selected=true],[aria-checked=true]', sg) || $('button', sg);
  if (!t || !b || !b.offsetWidth) return;
  const first = !sg.classList.contains('ready');
  if (first) t.style.transition = 'none';
  t.style.width = b.offsetWidth + 'px'; t.style.transform = `translateX(${b.offsetLeft - 3}px)`; sg.classList.add('ready');
  if (first) { t.offsetWidth; t.style.transition = ''; }
}
ctx.placeThumbs = root => $$('[data-seg]', root).forEach(placeThumb);
function selectSeg(sg, b) {
  const tabs = sg.dataset.kind === 'tabs', i = +b.dataset.i;
  $$('button', sg).forEach(x => { const on = x === b; x.setAttribute(tabs ? 'aria-selected' : 'aria-checked', on); x.tabIndex = on ? 0 : -1; });
  placeThumb(sg); b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  switch (sg.dataset.seg) {
    case 'side': S.side = ['left', 'any', 'right'][i]; store.set('side', S.side); break;
    case 'tgn': S.tgNotify = i; store.set('tgNotify', i); break;
    case 'tab': S.tab = i; store.set('tab', i); break;
    case 'mem': S.memTab = i; break;
  }
  if (tabs) sg.dispatchEvent(new CustomEvent('gs:tab', { bubbles: true, detail: i }));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-seg] button'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true' && b.getAttribute('aria-checked') !== 'true') selectSeg(b.closest('[data-seg]'), b); });
document.addEventListener('keydown', e => {
  const b = e.target.closest?.('[data-seg] button'); if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
  const sg = b.closest('[data-seg]'), bs = $$('button:not([disabled])', sg), i = bs.indexOf(b);
  const n = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (i + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + bs.length) % bs.length;
  e.preventDefault(); bs[n].focus(); selectSeg(sg, bs[n]);
});

/* ---------- Роутер (View Transitions, откат — плавное появление) ---------- */
const announce = t => { const l = $('#live'); l.textContent = ''; setTimeout(() => l.textContent = t, 30); };
function draw(id, enter) {
  cur = id; stopLogo?.(); closeOverlay(false);
  view.innerHTML = `<div class="page ${enter ? 'enter' : ''}">${PAGES[id].html()}</div>`;
  $$('.nav-item', nav).forEach(a => a.dataset.id === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  movePill(); hook();
}
async function go(first) {
  const id = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  if (id === cur && !first) return;
  main.style.scrollBehavior = 'auto';
  const reset = () => { main.scrollTop = 0; main.style.scrollBehavior = ''; };
  if (first || reduced()) { draw(id, false); reset(); }
  else if (document.startViewTransition) {
    // страховка: если кадры не рисуются (фоновая вкладка, headless), страница всё равно сменится
    let ran = false; const upd = () => { if (ran) return; ran = true; draw(id, false); main.scrollTop = 0; };
    const vt = document.startViewTransition(upd), guardT = setTimeout(upd, 350);
    try { await Promise.race([vt.finished, new Promise(r => setTimeout(r, 900))]); } catch {}
    clearTimeout(guardT); upd(); reset();
  }
  else { draw(id, true); reset(); }
  document.title = `${ITEMS.find(n => n.id === id).t} — Dictation UI Kit`;
  if (!first) announce('Раздел: ' + ITEMS.find(n => n.id === id).t);
}
function refresh() {
  const st = main.scrollTop; main.style.scrollBehavior = 'auto';
  stopLogo?.(); view.innerHTML = `<div class="page">${PAGES[cur].html()}</div>`; hook(); main.scrollTop = st; main.style.scrollBehavior = '';
}
ctx.refresh = refresh;
function hook() {
  const page = $('.page', view), logo = $('#logo', page);
  if (logo) {
    stopLogo = particles(logo);
    logo.addEventListener('click', () => toggleTip(true));
    logo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTip(true); } });
    $('#hint', page).addEventListener('click', () => toggleTip(true));
  }
  $$('[data-seg]', view).forEach(placeThumb);
  PAGES[cur].mount?.(page);
}
function toggleTip(open) { S.tipOpen = open; $('#tipwrap')?.classList.toggle('open', open); }
ctx.toggleTip = toggleTip;
addEventListener('hashchange', () => go());
addEventListener('resize', () => { movePill(); $$('[data-seg]').forEach(placeThumb); });

/* ---------- События страниц ---------- */
async function onSwitch(t) {
  const k = t.dataset.sw, on = t.getAttribute('aria-checked') !== 'true';
  if (!(await guard(k === 'mac:screen' ? 'm2' : k, on))) return;
  t.setAttribute('aria-checked', on);
  if (k.startsWith('tg:')) { S.tgAllow[k.slice(3)] = on; store.set('tgAllow', S.tgAllow); }
  else if (k.startsWith('mac:')) { S.mac[k.slice(4)] = on; store.set('mac', S.mac); setTimeout(refresh, 380); }
  else { S[k] = on; store.set(k, on); }
}
view.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-go]'); if (!t || t.disabled) return;
  if (t.dataset.go) { location.hash = t.dataset.go; return; }
  if (t.dataset.sw) return onSwitch(t);
  if (t.dataset.toast) return toast(t.dataset.toast);
  if (t.dataset.perm) { await grant(t.dataset.perm, t); return refresh(); }
  if (t.dataset.act) return ACTS[t.dataset.act]?.(t);
  if (t.dataset.menu) { const m = MENUS[t.dataset.menu](t); return menu(t, m.items, m.pick); }
  if (t.dataset.pop) return popover(t, POPS[t.dataset.pop](), { align: 'end' });
});
view.addEventListener('keydown', e => { if (e.key === 'Escape' && overlayOpen()) closeOverlay(); });

/* Поиск в сайдбаре */
$('#sq').addEventListener('input', e => {
  const q = e.target.value.toLowerCase().trim();
  $$('.nav-item', nav).forEach(a => a.hidden = !!q && !a.textContent.toLowerCase().includes(q));
  $$('.nav h6', nav).forEach(h => h.hidden = !!q); movePill();
});
$('#sq').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('.nav-item:not([hidden])', nav); if (a) { location.hash = a.dataset.id; e.target.blur(); } } });

/* ---------- Чат (bottom sheet на мобильном) ---------- */
const chat = $('#chat'), msgs = $('#msgs'), duck = $('#duck'), scrim = $('#scrim'); let chatT = 0;
function openChat(on) {
  if (on === !chat.hidden) return;
  const t = ++chatT;
  if (on) {
    chat.hidden = false; chat.classList.remove('out', 'drag'); chat.style.transform = '';
    scrim.classList.add('on'); duck.setAttribute('aria-expanded', 'true'); win.classList.add('inactive');
    $('#cin').focus({ preventScroll: true }); msgs.scrollTop = 1e9;
  } else {
    const had = chat.contains(document.activeElement);
    chat.classList.add('out'); scrim.classList.remove('on'); duck.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (t === chatT) { chat.hidden = true; chat.classList.remove('out'); } }, reduced() ? 0 : 210);
    win.classList.toggle('inactive', !document.hasFocus()); if (had) duck.focus({ preventScroll: true });
  }
}
ctx.openChat = openChat;
duck.addEventListener('click', () => openChat(chat.hidden));
$('#chatclose').addEventListener('click', () => openChat(false));
scrim.addEventListener('click', () => openChat(false));
$('#modelchip').addEventListener('click', e => { const m = MENUS.model(); menu(e.currentTarget, m.items, m.pick, { prefer: 'top' }); });
function say(text) {
  const me = document.createElement('div'); me.className = 'msg me'; me.textContent = text; msgs.append(me);
  const ty = document.createElement('div'); ty.className = 'msg ai typing'; ty.setAttribute('aria-label', 'Ассистент печатает'); ty.innerHTML = '<i></i><i></i><i></i>'; msgs.append(ty); msgs.scrollTop = 1e9;
  const reply = /как дела/i.test(text) ? 'У меня всё хорошо, спасибо. Работаю без сбоев.\n\nЧто-нибудь подсказать по настройкам?' : 'Это демо: ответы подставлены заготовкой. Подключите свою модель в разделе «Модель».';
  setTimeout(() => {
    ty.className = 'msg ai'; ty.removeAttribute('aria-label'); ty.textContent = '';
    if (reduced()) { ty.textContent = reply; return; }
    let i = 0; const id = setInterval(() => { ty.textContent = reply.slice(0, ++i); msgs.scrollTop = 1e9; if (i >= reply.length) clearInterval(id); }, 14);
  }, reduced() ? 0 : 650);
}
$('#cform').addEventListener('submit', e => { e.preventDefault(); const v = $('#cin').value.trim(); if (!v) return; $('#cin').value = ''; say(v); });
$$('#chips button').forEach(b => b.addEventListener('click', () => say(b.textContent.trim())));
/* жест: потянуть шторку вниз, чтобы закрыть */
{ let y0 = null;
  chat.addEventListener('pointerdown', e => { if (!matchMedia('(max-width:760px)').matches || !e.target.closest('.chat-grab,header')) return; y0 = e.clientY; chat.setPointerCapture(e.pointerId); chat.style.transition = 'none'; });
  chat.addEventListener('pointermove', e => { if (y0 != null) chat.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
  const up = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; chat.style.transition = ''; if (dy > 90) openChat(false); else chat.style.transform = ''; };
  chat.addEventListener('pointerup', up); chat.addEventListener('pointercancel', up); }

/* Окно неактивно, когда фокус ушёл или открыт чат */
const setInactive = () => win.classList.toggle('inactive', !document.hasFocus() || !chat.hidden);
addEventListener('blur', setInactive); addEventListener('focus', setInactive);

/* ---------- Палитра ⌘K (<dialog>: фон inert, фокус возвращается) ---------- */
const pal = $('#palette'), pin = $('#pin'), pl = $('#pl'); let psel = 0, pitems = [], pprev = null;
function pfill() {
  const q = pin.value.toLowerCase().trim(); pitems = ITEMS.filter(n => n.t.toLowerCase().includes(q)); psel = 0;
  pl.innerHTML = pitems.map((n, k) => `<li role="option" id="po-${n.id}" data-id="${n.id}" aria-selected="${k === 0}">${tile(n.i)}${n.t}</li>`).join('') || '<li class="none" role="option" aria-disabled="true">Ничего не найдено</li>';
  pin.setAttribute('aria-activedescendant', pitems[0] ? 'po-' + pitems[0].id : '');
}
function psetsel(n) { psel = (n + pitems.length) % pitems.length; $$('li', pl).forEach((li, k) => li.setAttribute('aria-selected', k === psel)); const li = $$('li', pl)[psel]; pin.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
function popen(on) {
  if (on) { if (pal.open) return; pprev = document.activeElement; pal.showModal(); pin.value = ''; pfill(); pin.focus(); }
  else if (pal.open && !pal.classList.contains('closing')) { pal.classList.add('closing'); setTimeout(() => { pal.close(); pal.classList.remove('closing'); pprev?.isConnected && pprev.focus?.({ preventScroll: true }); }, reduced() ? 0 : 160); }
}
pin.addEventListener('input', pfill);
pin.addEventListener('keydown', e => {
  if (!pitems.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); psetsel(psel + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); psetsel(psel - 1); }
  else if (e.key === 'Home') { e.preventDefault(); psetsel(0); } else if (e.key === 'End') { e.preventDefault(); psetsel(-1); }
  else if (e.key === 'Enter') { e.preventDefault(); location.hash = pitems[psel].id; popen(false); }
});
pal.addEventListener('cancel', e => { e.preventDefault(); popen(false); });
pal.addEventListener('click', e => { const li = e.target.closest('li[data-id]'); if (li) { location.hash = li.dataset.id; popen(false); } else if (e.target === pal) popen(false); });
pl.addEventListener('pointermove', e => { const li = e.target.closest('li[data-id]'); if (li) { const k = $$('li', pl).indexOf(li); if (k !== psel) psetsel(k); } });
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('dialog.modal[open]')) return; popen(!pal.open); return; }
  if (e.key === 'Escape' && !overlayOpen() && !chat.hidden && !$('dialog[open]')) openChat(false);
});
$('.search kbd').closest('.search').addEventListener('dblclick', () => popen(true));

/* ---------- Старт ---------- */
renderNav(); initTooltips(); initGlint(); initMagnet(); go(true);
if (location.search.includes('full')) document.body.classList.add('full');   // для скриншотов: окно растёт по содержимому
{ const sc = new URLSearchParams(location.search).get('scroll'); if (sc) setTimeout(() => { main.style.scrollBehavior = 'auto'; main.scrollTop = +sc; }, 60); }   // ?scroll=N — для скриншотов
{ const o = new URLSearchParams(location.search).get('open'); if (o) setTimeout(() => ({ wizard: ACTS.wizard, confirm: ACTS.stop, palette: () => popen(true) })[o]?.(), 120); }   // ?open=wizard|confirm|palette — демо-ссылки
if (location.search.includes('chat')) openChat(true);   // ссылка-демо: ?chat
if (location.search.includes('tip')) toggleTip(true);   // ссылка-демо: ?tip
document.fonts?.ready.then(() => { movePill(); $$('[data-seg]').forEach(placeThumb); });
