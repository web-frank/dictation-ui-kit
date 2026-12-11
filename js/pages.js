// Страницы-примеры. Каждая: html() → строка, mount(root) → навешивает логику после вставки в DOM.
import { icon, tile } from './icons.js';
import { $, $$, esc, store, toast, menu, popover, modal, confirmBox, reduced } from './ui.js';
import { row, list, btn, ibtn, sw, head, tag, check, progress, seg, stepper, skelRows, empty } from './components.js';
import { kit, mountKit } from './kit.js';

export const ctx = {};                                   // app.js кладёт сюда openChat / refresh
const sleep = ms => new Promise(r => setTimeout(r, reduced() ? 0 : ms));
const live = t => { const l = $('#live'); if (l) { l.textContent = ''; setTimeout(() => l.textContent = t, 30); } };

/* ---------- Состояние (переживает перезагрузку в sessionStorage) ---------- */
export const S = {
  voice: store.get('voice', false), memory: store.get('memory', true), learn: false, screen: store.get('screen', false), confirmActs: true,
  provider: store.get('provider', 'OpenRouter'), model: store.get('model', 'Sonnet 5.5'), side: store.get('side', 'any'), lang: 'ru',
  tab: store.get('tab', 0), installed: store.get('installed', ['tools', 'deep']), tipOpen: false, tip: 0,
  perm: store.get('perm', { mic: false, ax: false }),
  mac: store.get('mac', { mic: true, screen: false, ax: true, disk: false, notif: true }),
  vm: 'off', tg: store.get('tg', true), tgAllow: store.get('tgAllow', { anna: true, max: true, work: false }), tgNotify: store.get('tgNotify', 1),
  folders: store.get('folders', ['~/Documents/Demo', '~/Downloads']),
  facts: store.get('facts', []), memTab: 0,
  secrets: store.get('secrets', [
    { id: 's1', name: 'OPENROUTER_API_KEY', hint: 'a9f2', when: 'сегодня' },
    { id: 's2', name: 'TELEGRAM_BOT_TOKEN', hint: '7Qx1', when: 'вчера' },
    { id: 's3', name: 'GITHUB_TOKEN', hint: 'c04d', when: '3 дня назад' }]),
  updated: false,
};
const TIPS = ['Создавайте агентов: специалиста со своими инструкциями и памятью, например исследователя или редактора.', 'Нажмите ⌘K — быстрый переход в любой раздел.', 'Удерживайте ⌥ в любом приложении и говорите — текст появится в поле ввода.'];

export const NAV = [
  { id: 'home', t: 'Главная', i: 'home' }, { id: 'voice', t: 'Голосовой ввод', i: 'wave' },
  { g: 'Агент' }, { id: 'model', t: 'Модель', i: 'cpu' }, { id: 'computer', t: 'Компьютер', i: 'monitor' }, { id: 'plugins', t: 'Плагины', i: 'puzzle' }, { id: 'memory', t: 'Память', i: 'brain' },
  { g: 'Разрешения' }, { id: 'chat', t: 'Telegram', i: 'send' }, { id: 'mac', t: 'Mac', i: 'laptop' }, { id: 'secrets', t: 'Секреты', i: 'key' },
  { g: 'Другое' }, { id: 'updates', t: 'Обновления', i: 'download', badge: 1 }, { id: 'kit', t: 'Компоненты', i: 'grid' },
];

/* ---------- Меню, поповеры, защитные подтверждения ---------- */
export const MENUS = {
  model: () => ({ items: [['Sonnet 5.5', S.model === 'Sonnet 5.5'], ['Opus 5.5', S.model === 'Opus 5.5'], ['GPT 5', S.model === 'GPT 5'], ['Sonnet', S.model === 'Sonnet'], '-', ['Провайдер: ' + S.provider]], pick: v => { if (v.startsWith('Провайдер')) return location.hash = 'model'; S.model = v; store.set('model', v); $('#modelchip').textContent = v; toast('Модель: ' + v); } }),
  mode: a => { const cur = a.dataset.value || 'Удерживать или нажать дважды'; return { items: ['Удерживать или нажать дважды', 'Только удерживать', 'Только нажать дважды'].map(x => [x, x === cur]), pick: v => { a.dataset.value = v; $('.t', a).textContent = v; } }; },
  more: () => ({ items: [['Перезапустить'], ['Журнал'], ['О проекте']], pick: v => toast(v === 'Перезапустить' ? 'Перезапуск… (демо)' : v) }),
  sort: a => { const cur = a.dataset.value || 'Вручную'; return { items: ['Вручную', 'По имени', 'По дате'].map(x => [x, x === cur]), pick: v => { a.dataset.value = v; $('.t', a).textContent = v; if (v === 'По имени') { S.secrets.sort((x, y) => x.name.localeCompare(y.name)); persistSecrets(); ctx.refresh(); } } }; },
};
export const POPS = {
  status: () => `<h4>Агент работает</h4><p>Всё в порядке: ответы приходят без задержек.</p><div class="stack"><div><div class="kv"><span>Запросы за сегодня</span><b>2 из 50</b></div>${progress(4, 'Запросы за сегодня')}</div><div><div class="kv"><span>Память агента</span><b>0,4 из 2 ГБ</b></div>${progress(20, 'Память агента')}</div></div>`,
  mac: () => `<h4>Зачем это нужно</h4><p>Разрешения выдаёт система, а не приложение. Отозвать их можно в любой момент в «Системных настройках → Конфиденциальность».</p>`,
  secrets: () => `<h4>Как хранятся ключи</h4><p>В этом демо значения нигде не сохраняются — только последние 4 символа. В реальном приложении используйте связку ключей ОС.</p>`,
};
const GUARDS = {
  screen: () => confirmBox({ title: 'Разрешить управление экраном?', text: 'Агент сможет двигать курсор, нажимать клавиши и делать снимки экрана. Перед каждым действием он будет спрашивать подтверждения.', ok: 'Разрешить' }),
  m2: () => confirmBox({ title: 'Разрешить запись экрана?', text: 'Агент сможет видеть содержимое экрана. Отключить можно в любой момент.', ok: 'Разрешить' }),
};
export const guard = (k, on) => on && GUARDS[k] ? GUARDS[k]() : Promise.resolve(true);

/* ---------- Данные ---------- */
const PLUGINS = [
  { id: 'tools', cat: 3, i: 'tool', t: 'Набор инструментов', d: 'Python-инструменты для медиа и документов — готовы без интернета. Библиотеки для таблиц, графиков, PDF и изображений. Загрузка: 350 МБ' },
  { id: 'deep', cat: 3, i: 'brain', t: 'Глубокая память', d: 'Помнит разговоры и изучает ваши привычки. Хранится только на этом компьютере. Загрузка: 400 МБ' },
  { id: 'whisper', cat: 3, i: 'wave', t: 'Распознавание речи', d: 'Понимает голосовые сообщения без интернета. Загрузка: 250 МБ' },
  { id: 'voice', cat: 3, i: 'mic', t: 'Голосовые ответы', d: 'Агент отвечает настоящими голосовыми сообщениями.' },
  { id: 'cal', cat: 1, i: 'facts', t: 'Календарь', d: 'Читает события и ставит напоминания. Без доступа к приглашениям.' },
  { id: 'notes', cat: 1, i: 'clip', t: 'Заметки', d: 'Находит и дополняет заметки по запросу.' },
  { id: 'git', cat: 2, i: 'globe', t: 'Репозитории', d: 'Читает issues и pull request’ы, пишет черновики ответов. Нужен токен.' },
  { id: 'drive', cat: 2, i: 'folder', t: 'Облачный диск', d: 'Ищет файлы и пересказывает документы.' },
];
const TABS = ['Для вас', 'Приложения', 'Сервисы', 'Дополнения'];
const persistSecrets = () => store.set('secrets', S.secrets);
const maskKey = s => `••••••••${esc(s.hint)}`;

/* ---------- Разрешения (для голосового ввода и мастера) ---------- */
export async function grant(key, el) {
  el?.classList.add('loading'); await sleep(650);
  S.perm[key] = true; store.set('perm', S.perm);
  toast(key === 'mic' ? 'Доступ к микрофону получен (демо)' : 'Универсальный доступ включён (демо)');
}
const permEnd = (key, label) => S.perm[key] ? tag('Разрешено', 'ok', true) : btn('Разрешить', 'sm', `data-perm="${key}" aria-label="${label}: разрешить"`);

/* ---------- Мастер «Настройка голосового ввода»: Stepper из 3 шагов в модалке ---------- */
export function wizard() {
  const STEPS = ['Разрешения', 'Клавиша', 'Проверка'];
  let n = 0, heard = false, listening = false;
  const pane = () => [
    `<div class="step-pane"><h4>Дайте доступ</h4><p style="margin-bottom:12px">Без этого голосовой ввод не заработает.</p>${list([
      row({ i: 'mic', t: 'Микрофон', s: 'Слушать, пока вы держите клавишу.', end: permEnd('mic', 'Микрофон') }),
      row({ i: 'hand', t: 'Универсальный доступ', s: 'Вставлять текст в другие приложения.', end: permEnd('ax', 'Универсальный доступ') })])}</div>`,
    `<div class="step-pane"><h4>Клавиша и язык</h4><p style="margin-bottom:12px">Удерживайте <span class="kbd">⌥</span> и говорите.</p>${list([
      row({ i: 'swap', t: 'Какая клавиша ⌥', cls: 'wrap', end: seg('w-side', ['Слева', 'Любая', 'Справа'], ['left', 'any', 'right'].indexOf(S.side), { label: 'Сторона' }) }),
      row({ i: 'globe', t: 'Язык речи', cls: 'wrap', end: seg('w-lang', ['Русский', 'English'], S.lang === 'ru' ? 0 : 1, { label: 'Язык' }) })])}</div>`,
    `<div class="step-pane"><h4>Скажите фразу</h4><p>Нажмите «Начать» и произнесите: <strong>«Привет, Dictation UI Kit»</strong>.</p><div class="wave ${listening ? 'live' : ''}" aria-hidden="true">${'<i></i>'.repeat(17)}</div>
      <div class="list" style="min-height:48px;display:flex;align-items:center;padding:0 16px" aria-live="polite">${heard ? `<span style="color:var(--ink)">«Привет, Dictation UI Kit»</span><span style="margin-left:auto">${check()}</span>` : `<span class="muted">${listening ? 'Слушаю…' : 'Здесь появится распознанный текст'}</span>`}</div></div>`][n];
  const ok = () => n === 0 ? S.perm.mic && S.perm.ax : n === 2 ? heard : true;
  const body = () => `${stepper(STEPS, n)}<div id="wz">${pane()}</div>`;
  const foot = () => `<footer id="wzf" style="padding:0;display:flex;gap:8px;justify-content:space-between;margin-top:20px">${n ? btn('Назад', '', 'data-wz="back"') : '<span></span>'}<span style="display:flex;gap:8px">${n === 2 ? btn(listening ? 'Слушаю…' : 'Начать', '', `data-wz="rec" ${listening || heard ? 'disabled' : ''}`) : ''}${btn(n === 2 ? 'Готово' : 'Далее', 'primary', `data-wz="next" ${ok() ? '' : 'disabled'}`)}</span></footer>`;
  modal({ title: 'Настройка голосового ввода', wide: true, actions: [], body: `<div id="wzr">${body()}${foot()}</div>`,
    onMount(d, close) {
      const r = $('#wzr', d), draw = () => { r.innerHTML = body() + foot(); r.querySelector('[data-wz=next]:not([disabled]),[data-perm]')?.focus({ preventScroll: true }); };
      d.addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.perm) { await grant(b.dataset.perm, b); draw(); return; }
        if (b.closest('[data-seg=w-side]')) { S.side = ['left', 'any', 'right'][b.dataset.i]; store.set('side', S.side); return; }
        if (b.closest('[data-seg=w-lang]')) { S.lang = ['ru', 'en'][b.dataset.i]; return; }
        const w = b.dataset.wz; if (!w) return;
        if (w === 'back') { n--; draw(); }
        else if (w === 'next') { if (n < 2) { n++; draw(); } else { S.voice = true; store.set('voice', true); close(true); toast('Голосовой ввод настроен и включён'); ctx.refresh?.(); } }
        else if (w === 'rec') { listening = true; draw(); await sleep(1800); listening = false; heard = true; draw(); $('[data-wz=next]', d)?.focus(); }
      });
      d.addEventListener('gs:ready', () => {});
      // индикаторы сегментов нужны и в модалке
      requestAnimationFrame(() => ctx.placeThumbs?.(d)); new MutationObserver(() => ctx.placeThumbs?.(d)).observe(r, { childList: true });
    } });
}

/* ================= СТРАНИЦЫ ================= */
export const PAGES = {
  home: {
    html: () => `
    <div class="hero"><canvas id="logo" role="img" aria-label="Логотип: облако точек. Нажмите, чтобы получить совет" tabindex="0"></canvas>
      <div><h1>Dictation UI Kit</h1><button class="chip" data-pop="status" aria-label="Статус: работает. Подробнее"><i class="dot ok"></i>Работает</button></div>
      <div class="actions">${btn('Остановить', '', 'data-act="stop"')}<button class="btn round" data-menu="more" aria-label="Ещё" data-tip="Ещё">${icon('more', 'ic')}</button></div></div>
    <button class="hint" id="hint">Нажмите на логотип, чтобы получить совет.</button>
    <div class="tip-wrap ${S.tipOpen ? 'open' : ''}" id="tipwrap"><div><div class="tip">${tile('spark')}<div class="t"><b>Совет</b><small id="tiptext">${TIPS[S.tip]}</small></div><small id="tipn">${S.tip + 1} из ${TIPS.length}</small>${btn('Ещё совет', '', 'data-act="tip"')}${btn('Закрыть', '', 'data-act="tipclose"')}</div></div></div>
    ${list([
      row({ i: 'spark', t: 'Помощник на связи', s: 'Откройте чат с ассистентом и спросите что угодно, например:' }),
      row({ i: 'bubble', t: '«Кратко перескажи непрочитанные чаты»', cls: 'quote' }),
      row({ i: 'bubble', t: '«Напомни завтра в 9 позвонить Анне»', cls: 'quote' }),
      row({ i: 'bubble', t: '«Найди PDF, который Макс прислал на прошлой неделе»', cls: 'quote' }),
      `<div class="btn-row">${btn('Понятно', '', 'data-act="ok"')}${btn('Открыть чат', 'primary', 'data-act="chat"')}</div>`])}
    <h2>Статус</h2>
    ${list([
      row({ i: 'send', t: 'Telegram', end: S.tg ? 'Подключено' : 'Отключено', go: 'chat' }),
      row({ i: 'cpu', t: S.provider, end: S.model, go: 'model' }),
      row({ i: 'gauge', t: 'Запросы за сегодня', end: '2', go: 'model' }),
      row({ i: 'puzzle', t: 'Плагины', end: `Установлено: ${S.installed.length}`, go: 'plugins' })])}`,
  },

  voice: {
    html: () => `${head('wave', 'Голосовой ввод', 'Удерживайте сочетание клавиш в любом приложении и говорите. Текст появится в поле ввода.')}
    ${list([row({ i: 'wave', t: 'Говорите вместо печати', s: 'Удерживайте сочетание клавиш в любом приложении и говорите.', end: sw('voice', S.voice, 'Голосовой ввод') }),
      row({ i: 'spark', t: 'Настройка голосового ввода', s: 'Краткое знакомство: разрешения, клавиша и первая попытка.', cls: 'wrap', end: btn('Настроить', 'primary', 'data-act="wizard"') })])}
    <h2>Разрешения</h2>
    ${list([row({ i: 'mic', t: 'Микрофон', s: 'Для голосового ввода нужен доступ к микрофону.', end: permEnd('mic', 'Микрофон') }),
      row({ i: 'hand', t: 'Универсальный доступ', s: 'Без него нельзя распознать сочетание клавиш и вставлять текст в другие приложения.', end: permEnd('ax', 'Универсальный доступ') })])}
    <h2>Сочетание клавиш</h2>
    ${list([row({ i: 'keyboard', t: 'Сочетание клавиш', s: 'Работает во всех приложениях.', cls: 'wrap', end: `<span class="kbd">⌥</span>${btn('Изменить', '', 'data-toast="Нажмите новое сочетание"')}` }),
      row({ i: 'swap', t: 'Сторона', s: 'Какая клавиша ⌥ запускает голосовой ввод.', cls: 'wrap', end: seg('side', ['Слева', 'Любая', 'Справа'], ['left', 'any', 'right'].indexOf(S.side), { label: 'Сторона' }) }),
      row({ i: 'hand', t: 'Режим сочетания', s: 'Удерживайте для записи или нажмите дважды, чтобы говорить без удержания.', cls: 'wrap', end: `<button class="select" data-menu="mode" aria-label="Режим сочетания"><span class="t">Удерживать или нажать дважды</span>${icon('chevd', 'ic')}</button>` })])}`,
  },

  model: {
    html: () => {
      const acc = [['Y', 'OpenRouter', `Используется · ${S.model}`, 'sel'], ['chat', 'Тариф ChatGPT (вход)', 'Тариф Plus или Pro без оплаты API', 'Войти'], ['spark', 'Claude (Anthropic)', 'Оплата по использованию с ключом API', 'Добавить ключ'], ['cpu', 'OpenAI API (ключ)', 'Оплата по использованию с ключом API', 'Добавить ключ'], ['cpu', 'Grok (xAI)', 'Оплата по использованию с ключом API', 'Добавить ключ'], ['monitor', 'Ollama (локально)', 'Модель на этом компьютере, данные не покидают его', 'Настроить'], ['laptop', 'LM Studio (локально)', 'Модель на этом компьютере, данные не покидают его', 'Настроить']];
      return `${head('cpu', 'Модель', 'ИИ агента и правила его работы.')}<h2>Аккаунты ИИ</h2>${list(acc.map(([i, t, s, b]) => row({ i: i.length > 1 ? i : 'send', t, s, cls: 'wrap', end: b === 'sel' ? check(true) : btn(b, 'sm', 'data-toast="Демо: подключение не настроено"') })))}`;
    },
  },

  computer: {
    html: () => `${head('monitor', 'Компьютер', 'Что агент может делать на этом компьютере.')}
    ${list([row({ i: 'monitor', t: 'Управление экраном', s: 'Агент спрашивает перед каждым действием.', end: sw('screen', S.screen, 'Управление экраном') }),
      row({ i: 'shield', t: 'Подтверждать каждое действие', s: 'Рекомендуется оставить включённым.', end: sw('confirmActs', S.confirmActs, 'Подтверждать каждое действие') })])}
    <h2>Виртуальная машина</h2><div id="vm">${vmCard()}</div>
    <h2>Папки с доступом <span class="muted">· агент видит только их</span></h2><div id="folders"></div>
    <h2>Недавние действия</h2>${list([empty('quiet', 'Пока тихо', 'Когда агент что-то сделает на компьютере, действия появятся здесь.')])}`,
    mount(root) {
      const drawFolders = () => {
        $('#folders', root).innerHTML = list([...S.folders.map((f, k) => row({ i: 'folder', t: `<span class="mono">${esc(f)}</span>`, end: ibtn('trash', `Убрать ${f}`, `data-rm="${k}"`) })), `<div class="btn-row" style="justify-content:flex-start">${btn(icon('plus', 'ic') + 'Добавить папку', 'sm', 'data-addf')}</div>`]);
      };
      drawFolders();
      root.addEventListener('click', async e => {
        const rm = e.target.closest('[data-rm]'), add = e.target.closest('[data-addf]'), vm = e.target.closest('[data-vm]');
        if (rm) { const k = +rm.dataset.rm, [f] = S.folders.splice(k, 1); store.set('folders', S.folders); drawFolders(); toast(`Доступ к ${f} закрыт`, { action: 'Отменить', onAction: () => { S.folders.splice(k, 0, f); store.set('folders', S.folders); drawFolders(); } }); }
        if (add) { const f = '~/Desktop/Проект-' + (S.folders.length + 1); S.folders.push(f); store.set('folders', S.folders); drawFolders(); toast('Папка добавлена'); }
        if (vm) {
          if (S.vm === 'off') { S.vm = 'boot'; $('#vm', root).innerHTML = vmCard(); await sleep(1700); S.vm = 'on'; }
          else S.vm = 'off';
          if ($('#vm', root)) $('#vm', root).innerHTML = vmCard();
        }
      });
    },
  },

  plugins: {
    html: () => `${head('puzzle', 'Плагины', 'Добавьте агенту новые возможности. Можно просто попросить его в чате подключить нужный сервис.')}
      ${seg('tab', TABS, S.tab, { kind: 'tabs', label: 'Категории плагинов', panel: 'plist' }).replace('class="seg ', 'class="tabs seg ')}
      <label class="field">${icon('search', 'ic')}<input id="pq" type="search" placeholder="Поиск приложений, сервисов и дополнений" aria-label="Поиск плагинов" autocomplete="off"></label>
      <p class="muted" style="margin:12px 4px;font-size:12px">Программы в базовом образе. Установка перезапустит среду, когда агент освободится.</p>
      <div id="plist" role="tabpanel" aria-live="polite">${pluginList('')}</div>`,
    mount(root) {
      const box = $('#plist', root), q = $('#pq', root); let token = 0;
      const draw = () => { box.innerHTML = pluginList(q.value); box.removeAttribute('aria-busy'); };
      q.addEventListener('input', draw);
      root.addEventListener('gs:tab', async () => { const t = ++token; box.setAttribute('aria-busy', 'true'); box.innerHTML = skelRows(3); await sleep(480); if (t === token) draw(); });
      root.addEventListener('click', async e => {
        const b = e.target.closest('[data-install]'); if (!b) return; const id = b.dataset.install, p = PLUGINS.find(x => x.id === id);
        b.classList.add('loading'); await sleep(950);
        S.installed.push(id); store.set('installed', S.installed);
        b.replaceWith(Object.assign(document.createElement('span'), { innerHTML: check() }).firstChild);
        toast(`«${p.t}» установлен`, { action: 'Отменить', onAction: () => { S.installed = S.installed.filter(x => x !== id); store.set('installed', S.installed); draw(); } });
      });
    },
  },

  memory: {
    html: () => `${head('brain', 'Память', 'Что агент знает о вас. Память общая для всех чатов и задач.')}
    ${list([row({ i: 'brain', t: 'Глубокая память', s: `Учится из ваших разговоров. ${S.facts.length} фактов.`, end: sw('memory', S.memory, 'Глубокая память') }), row({ i: 'hand', t: 'Учиться по моему использованию', s: 'Какие функции вы открываете и когда — без текста сообщений.', end: sw('learn', S.learn, 'Учиться по использованию') }), row({ i: 'swap', t: 'Ежедневная проверка', s: 'Раз в день агент перечитывает недавнее и обновляет память.', cls: 'wrap', end: btn('Проверить сейчас', 'sm', 'data-toast="Проверка запущена"') })])}
    <div style="margin-top:16px">${seg('mem', [`Сохранено · ${S.facts.length}`, 'Изучено · 0'], S.memTab, { kind: 'tabs', label: 'Раздел памяти', panel: 'mempanel' }).replace('class="seg ', 'class="tabs seg ')}</div>
    <div id="mempanel" role="tabpanel">${memPanel()}</div>
    <h2>Опасная зона</h2>${list([row({ t: 'Забыть всё', s: 'Удалит сохранённые воспоминания и журнал.', cls: 'wrap', end: btn('Забыть всё', 'danger', `data-act="forget" ${S.facts.length ? '' : 'disabled'}`) })])}`,
    mount(root) {
      root.addEventListener('submit', e => {
        if (e.target.id !== 'factform') return; e.preventDefault();
        const v = $('input', e.target).value.trim(); if (!v) return;
        S.facts.unshift(v); store.set('facts', S.facts); toast('Запомнил', { action: 'Отменить', onAction: () => { S.facts.shift(); store.set('facts', S.facts); ctx.refresh(); } }); ctx.refresh();
      });
      root.addEventListener('gs:tab', () => { $('#mempanel', root).innerHTML = memPanel(); });
    },
  },

  chat: {
    html: () => `${head('send', 'Telegram', 'Подключение мессенджера: агент отвечает в чате и читает то, что вы разрешили.')}
    ${list([row({ i: 'send', t: S.tg ? '@glass_demo_bot' : 'Аккаунт не подключён', s: S.tg ? 'Бот отвечает на сообщения. Последний ответ — 4 минуты назад.' : 'Подключите бота, чтобы агент заработал в Telegram.', cls: 'wrap', end: `${S.tg ? tag('Подключено', 'ok', true) : tag('Отключено', '', true)}${S.tg ? btn('Отключить', 'sm danger', 'data-act="tg-off"') : btn('Подключить', 'sm primary', 'data-act="tg-on"')}` })])}
    <h2>Кто может писать агенту</h2>
    ${list([['anna', 'user', 'Анна Ковалёва', 'Личный чат', tag('Личный', 'info')], ['max', 'user', 'Макс', 'Личный чат · 24 непрочитанных', tag('Личный', 'info')], ['work', 'chat', 'Рабочий чат', 'Группа · 12 участников', tag('Группа', 'warn')]].map(([k, i, t, s, g]) =>
      row({ i, t, s, end: `${g}${sw('tg:' + k, !!S.tgAllow[k], 'Разрешить: ' + t)}` })))}
    <h2>Уведомления</h2>
    ${list([row({ i: 'bubble', t: 'Присылать уведомления', cls: 'wrap', end: seg('tgn', ['Все', 'Важные', 'Выключены'], S.tgNotify, { label: 'Уведомления' }) })])}
    <h2>Заблокированные</h2>${list([empty('quiet', 'Никто не заблокирован', 'Чаты, которым вы запретили писать агенту, появятся здесь.')])}`,
  },

  mac: {
    html: () => {
      const M = [['mic', 'mic', 'Микрофон', 'Нужен для голосового ввода и голосовых сообщений.'], ['screen', 'monitor', 'Запись экрана', 'Чтобы агент видел окна, с которыми работает.'], ['ax', 'hand', 'Универсальный доступ', 'Нажимать клавиши и вставлять текст.'], ['disk', 'folder', 'Полный доступ к диску', 'Только если нужно искать файлы везде.'], ['notif', 'bubble', 'Уведомления', 'Сообщать, когда задача выполнена.']];
      const on = M.filter(m => S.mac[m[0]]).length;
      return `${head('laptop', 'Mac', 'Разрешения системы. Их выдаёте вы, агент не может включить их сам.')}
      <div class="card" style="margin-bottom:16px"><div class="head"><h3>Готовность</h3>${on === M.length ? tag('Всё готово', 'ok', true) : tag(`Не хватает: ${M.length - on}`, 'warn', true)}</div>
        <div class="big">${on} из ${M.length}</div>${progress(Math.round(on / M.length * 100), 'Выдано разрешений', on === M.length ? 'ok' : '')}</div>
      <div style="display:flex;align-items:center;gap:8px;margin:0 4px 8px"><h2 style="margin:0;flex:1">Разрешения</h2>${ibtn('info', 'Зачем это нужно', 'data-pop="mac"')}</div>
      ${list(M.map(([k, i, t, s]) => row({ i, t, s, cls: 'wrap', end: `${S.mac[k] ? tag('Разрешено', 'ok', true) : k === 'disk' ? tag('Запрещено', 'danger', true) : tag('Нужно разрешить', 'warn', true)}${sw('mac:' + k, S.mac[k], t)}` })))}`;
    },
  },

  secrets: {
    html: () => `${head('key', 'Секреты', 'Ключи и пароли хранятся в связке ключей, а не в файлах.')}
    <div style="display:flex;align-items:center;gap:8px;margin:0 4px 8px"><h2 style="margin:0;flex:1">Сохранённые ключи</h2>
      <button class="select" data-menu="sort" aria-label="Сортировка"><span class="t">Вручную</span>${icon('chevd', 'ic')}</button>${ibtn('info', 'Как хранятся ключи', 'data-pop="secrets"')}</div>
    <div id="slist" aria-live="off"></div>
    <h2>Добавить ключ</h2>
    <form class="list form" id="skey" novalidate>
      <div><label class="lbl" for="kn">Название</label><div class="field" id="kn-f"><input id="kn" class="mono" placeholder="MY_SERVICE_KEY" autocomplete="off" spellcheck="false" aria-describedby="kn-h"></div>
        <p class="help" id="kn-h">Заглавные латинские буквы, цифры и «_», от 3 знаков.</p><p class="err" id="kn-e" role="alert" hidden></p></div>
      <div><label class="lbl" for="kv">Значение</label><div class="field" id="kv-f"><input id="kv" type="password" autocomplete="new-password" placeholder="Вставьте ключ" aria-describedby="kv-h">${ibtn('eye', 'Показать значение', 'data-reveal type="button"')}</div>
        <div class="meter" id="meter" data-s="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="help" id="kv-h">Минимум 12 символов. Значение не сохраняется, в списке виден только хвост.</p><p class="err" id="kv-e" role="alert" hidden></p></div>
      <div class="actions">${btn('Очистить', '', 'type="reset"')}${btn('Сохранить ключ', 'primary', 'type="submit"')}</div>
    </form>`,
    mount(root) { mountSecrets(root); },
  },

  updates: {
    html: () => `${head('download', 'Обновления', S.updated ? 'У вас установлена последняя версия.' : 'Доступна новая версия.')}
    ${list([row({ i: 'download', t: 'Версия 0.3.0', s: 'Жидкое стекло, пружинные анимации, страница компонентов.', cls: 'wrap', end: S.updated ? tag('Установлено', 'ok', true) : `<span id="upd-end">${btn('Обновить', 'primary', 'data-act="update"')}</span>` }),
      `<div id="upd-p" style="padding:0 16px 16px;display:none">${progress(0, 'Загрузка обновления')}<small class="muted" style="display:block;margin-top:8px">Загрузка…</small></div>`])}
    <h2>Что нового</h2>
    ${list([['Новое', 'info', 'Жидкое стекло', 'Блик за курсором, цветная кромка, стеклянный маскот.'], ['Новое', 'info', 'Страница компонентов', 'Все состояния компонентов на одной странице.'], ['Улучшено', 'ok', 'Анимации', 'Пружинные переходы и View Transitions.'], ['Исправлено', 'warn', 'Фокус и контраст', 'Вторичный текст теперь ≥ 4,5:1.']].map(([t, k, a, s]) => row({ i: 'spark', t: a, s, end: tag(t, k) })))}
    <h2>Параметры</h2>${list([row({ i: 'swap', t: 'Автоматические обновления', s: 'Скачивать новые версии в фоне.', end: sw('autoupd', true, 'Автоматические обновления') })])}`,
    mount(root) {
      root.addEventListener('click', async e => {
        if (!e.target.closest('[data-act=update]')) return; const p = $('#upd-p', root), bar = $('.progress', p);
        $('#upd-end', root).innerHTML = btn('Загрузка…', 'primary', 'disabled'); p.style.display = 'block';
        for (let v = 0; v <= 100; v += 10) { bar.setAttribute('aria-valuenow', v); bar.firstElementChild.style.setProperty('--v', v + '%'); await sleep(140); }
        S.updated = true; toast('Обновление установлено', { action: 'Перезапустить', onAction: () => toast('Перезапуск… (демо)') }); ctx.refresh();
      });
    },
  },

  kit: { html: kit, mount: mountKit },
};

/* ---------- Куски страниц ---------- */
function vmCard() {
  const st = { off: tag('Остановлена', '', true), boot: tag('Запуск…', 'warn', true), on: tag('Работает', 'ok', true) }[S.vm];
  const m = (l, v, a) => `<div><div class="meta" style="margin:0 0 6px"><span>${l}</span><span>${S.vm === 'on' ? a : '—'}</span></div>${S.vm === 'boot' ? progress(null, l) : progress(S.vm === 'on' ? v : 0, l)}</div>`;
  return `<div class="card"><div class="head"><div><h3>Изолированная среда</h3><small class="muted">Программы и файлы агента, отдельно от вашей системы.</small></div>${st}</div>
    <div class="grid2" style="margin-top:16px">${m('Процессор', 18, '18 %')}${m('Память', 26, '2,1 из 8 ГБ')}</div>
    <div class="vm-state">${S.vm === 'on' ? btn(icon('stop', 'ic') + 'Остановить', '', 'data-vm') : btn(icon('play', 'ic') + (S.vm === 'boot' ? 'Запуск…' : 'Запустить'), 'primary', `data-vm ${S.vm === 'boot' ? 'disabled' : ''}`)}</div></div>`;
}
function pluginList(q) {
  q = q.toLowerCase().trim();
  const items = PLUGINS.filter(p => (S.tab === 0 || p.cat === S.tab) && (!q || p.t.toLowerCase().includes(q) || p.d.toLowerCase().includes(q)));
  if (!items.length) return list([empty('search', 'Ничего не найдено', q ? `По запросу «${esc(q)}» плагинов нет. Попробуйте другое слово.` : 'В этой категории пока пусто.')]);
  return list(items.map(p => row({ i: p.i, t: p.t, s: esc(p.d), cls: 'plugin', end: S.installed.includes(p.id) ? check(true) : btn('Установить', 'primary sm', `data-install="${p.id}" aria-label="Установить: ${esc(p.t)}"`) })));
}
function memPanel() {
  if (S.memTab === 1) return list([empty('quiet', 'Пока ничего не изучено', 'Включите «Учиться по моему использованию», и здесь появятся наблюдения.')]);
  return list([...(S.facts.length ? S.facts.map(f => row({ i: 'facts', t: esc(f) })) : [row({ t: 'Пока ничего не сохранено', s: 'Скажите «запомни…» в любом чате или добавьте ниже.' })]),
    `<form class="row-form" id="factform"><div class="field" style="flex:1;height:36px;box-shadow:none;background:var(--pill);min-width:180px"><input placeholder="Например: предпочитает ответы на русском" aria-label="Новый факт"></div>${btn('Добавить', 'primary sm', 'type="submit"')}</form>`]);
}

/* ---------- Секреты: список, валидация, сортировка перетаскиванием ---------- */
function secretRow(s) {
  return `<div class="row plain" data-id="${s.id}"><button class="grip" aria-label="Переместить «${esc(s.name)}». Стрелки вверх и вниз меняют порядок" data-tip="Перетащите или нажмите ↑ ↓">${icon('grip', 'ic')}</button>
    <div><b class="secret-name">${esc(s.name)}</b><small class="mono">${maskKey(s)} · ${esc(s.when)}</small></div>
    <div class="end">${ibtn('copy', `Скопировать имя ${s.name}`, `data-copy="${esc(s.name)}"`)}${ibtn('trash', `Удалить ${s.name}`, `data-del="${s.id}"`)}</div></div>`;
}
function drawSecrets(root) {
  const box = $('#slist', root);
  box.innerHTML = S.secrets.length ? list(S.secrets.map(secretRow), 'sortable') : list([empty('keys', 'Пока нет ключей', 'Агент попросит ключ, когда он понадобится. Или добавьте первый ниже.')]);
}
function mountSecrets(root) {
  drawSecrets(root);
  const box = $('#slist', root), form = $('#skey', root), kn = $('#kn', form), kv = $('#kv', form);
  /* валидация */
  const rules = {
    kn: v => !v ? 'Введите название' : !/^[A-Z][A-Z0-9_]{2,}$/.test(v) ? 'Только A–Z, цифры и «_», начинается с буквы, от 3 знаков' : S.secrets.some(s => s.name === v) ? 'Такой ключ уже есть' : '',
    kv: v => !v ? 'Вставьте значение ключа' : v.length < 12 ? `Нужно ещё ${12 - v.length} симв. (минимум 12)` : /\s/.test(v) ? 'Уберите пробелы' : '',
  };
  const check_ = (k, el) => { const msg = rules[k](el.value), f = $('#' + k + '-f', form), e = $('#' + k + '-e', form); f.classList.toggle('invalid', !!msg); el.setAttribute('aria-invalid', !!msg); e.hidden = !msg; e.innerHTML = msg ? icon('warn', 'ic').replace('class="', 'style="width:14px;height:14px;flex:none" class="') + esc(msg) : ''; el.setAttribute('aria-describedby', k + (msg ? '-e ' : '-h ') + (msg ? '' : '')); return !msg; };
  const strength = v => { let s = 0; if (v.length >= 12) s++; if (v.length >= 20) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++; return v ? Math.max(1, s) : 0; };
  kn.addEventListener('input', () => { kn.value = kn.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''); if (kn.getAttribute('aria-invalid') === 'true') check_('kn', kn); });
  kn.addEventListener('blur', () => kn.value && check_('kn', kn));
  kv.addEventListener('input', () => { $('#meter', form).dataset.s = strength(kv.value); if (kv.getAttribute('aria-invalid') === 'true') check_('kv', kv); });
  kv.addEventListener('blur', () => kv.value && check_('kv', kv));
  form.addEventListener('reset', () => setTimeout(() => { ['kn', 'kv'].forEach(k => { $('#' + k + '-f', form).classList.remove('invalid'); $('#' + k + '-e', form).hidden = true; $('#' + k, form).removeAttribute('aria-invalid'); }); $('#meter', form).dataset.s = 0; }));
  form.addEventListener('submit', e => {
    e.preventDefault(); const a = check_('kn', kn), b = check_('kv', kv);
    if (!a || !b) { (a ? kv : kn).focus(); live('Форма содержит ошибки'); return; }
    const s = { id: 's' + Date.now(), name: kn.value, hint: kv.value.slice(-4), when: 'только что' };
    S.secrets.unshift(s); persistSecrets(); drawSecrets(root); form.reset();
    const r = $(`[data-id="${s.id}"]`, box); r.animate([{ background: '#e3f5ea' }, { background: 'transparent' }], { duration: 1400 });
    toast(`Ключ ${s.name} сохранён`, { action: 'Отменить', onAction: () => { S.secrets = S.secrets.filter(x => x.id !== s.id); persistSecrets(); drawSecrets(root); } });
    live(`Ключ ${s.name} добавлен`);
  });
  /* показать/скрыть, копировать, удалить */
  root.addEventListener('click', async e => {
    const rv = e.target.closest('[data-reveal]'), cp = e.target.closest('[data-copy]'), del = e.target.closest('[data-del]');
    if (rv) { const show = kv.type === 'password'; kv.type = show ? 'text' : 'password'; rv.innerHTML = icon(show ? 'eyeoff' : 'eye', 'ic'); rv.setAttribute('aria-label', show ? 'Скрыть значение' : 'Показать значение'); }
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); } catch {} toast('Имя скопировано'); }
    if (del) {
      const s = S.secrets.find(x => x.id === del.dataset.del);
      const okk = await confirmBox({ title: `Удалить ${s.name}?`, text: 'Ключ будет удалён из списка. Это действие можно отменить сразу после удаления.', ok: 'Удалить', danger: true });
      if (!okk) return;
      const el = $(`[data-id="${s.id}"]`, box), idx = S.secrets.indexOf(s); el.classList.add('removing'); await sleep(260);
      S.secrets.splice(idx, 1); persistSecrets(); drawSecrets(root); live(`Ключ ${s.name} удалён`);
      toast(`Ключ ${s.name} удалён`, { action: 'Отменить', onAction: () => { S.secrets.splice(idx, 0, s); persistSecrets(); drawSecrets(root); } });
    }
  });
  /* сортировка: мышь/тач */
  let d = null;
  box.addEventListener('pointerdown', e => {
    const g = e.target.closest('.grip'); if (!g || e.button) return;
    const rows = $$('.row', box), r = g.closest('.row'); if (rows.length < 2) return;
    d = { r, rows, i: rows.indexOf(r), y: e.clientY, h: r.offsetHeight, to: rows.indexOf(r) };
    r.classList.add('dragging'); rows.forEach(x => x !== r && x.classList.add('settle')); g.setPointerCapture(e.pointerId); e.preventDefault();
  });
  box.addEventListener('pointermove', e => {
    if (!d) return; const n = d.rows.length;
    const dy = Math.max(-d.i * d.h, Math.min((n - 1 - d.i) * d.h, e.clientY - d.y));
    d.r.style.transform = `translateY(${dy}px)`; d.to = Math.max(0, Math.min(n - 1, Math.round(d.i + dy / d.h)));
    d.rows.forEach((x, k) => { if (x === d.r) return; const sh = d.i < d.to && k > d.i && k <= d.to ? -d.h : d.i > d.to && k >= d.to && k < d.i ? d.h : 0; x.style.transform = sh ? `translateY(${sh}px)` : ''; });
  });
  const end = () => {
    if (!d) return; const { r, rows, i, to } = d; d = null;
    rows.forEach(x => { x.classList.remove('settle', 'dragging'); x.style.transform = ''; });
    if (to !== i) { const [m] = S.secrets.splice(i, 1); S.secrets.splice(to, 0, m); persistSecrets(); drawSecrets(root); $(`[data-id="${m.id}"] .grip`, box)?.focus(); live(`${m.name}: позиция ${to + 1} из ${S.secrets.length}`); }
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  /* сортировка: клавиатура */
  box.addEventListener('keydown', e => {
    const g = e.target.closest('.grip'); if (!g || !['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault();
    const id = g.closest('.row').dataset.id, i = S.secrets.findIndex(s => s.id === id), to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= S.secrets.length) return;
    const [m] = S.secrets.splice(i, 1); S.secrets.splice(to, 0, m); persistSecrets(); drawSecrets(root);
    $(`[data-id="${id}"] .grip`, box).focus(); live(`${m.name}: позиция ${to + 1} из ${S.secrets.length}`);
  });
}

/* ---------- Действия data-act ---------- */
export const ACTS = {
  tip: () => { S.tip = (S.tip + 1) % TIPS.length; $('#tiptext').textContent = TIPS[S.tip]; $('#tipn').textContent = `${S.tip + 1} из ${TIPS.length}`; },
  tipclose: () => ctx.toggleTip(false),
  chat: () => ctx.openChat(true),
  ok: () => toast('Отлично!'),
  wizard,
  stop: async () => { if (await confirmBox({ title: 'Остановить агента?', text: 'Он перестанет отвечать в чатах, пока вы его не запустите.', ok: 'Остановить', danger: true })) toast('Агент остановлен', { action: 'Отменить', onAction: () => toast('Агент снова работает') }); },
  forget: async () => { if (await confirmBox({ title: 'Забыть всё?', text: `Будет удалено сохранённых фактов: <strong>${S.facts.length}</strong>. Вернуть их не получится.`, ok: 'Забыть всё', danger: true })) { S.facts = []; store.set('facts', []); toast('Память очищена'); ctx.refresh(); } },
  'tg-off': async () => { if (await confirmBox({ title: 'Отключить Telegram?', text: 'Бот перестанет отвечать, а доступ к чатам будет закрыт.', ok: 'Отключить', danger: true })) { S.tg = false; store.set('tg', false); ctx.refresh(); toast('Telegram отключён', { action: 'Отменить', onAction: () => { S.tg = true; store.set('tg', true); ctx.refresh(); } }); } },
  'tg-on': () => { S.tg = true; store.set('tg', true); ctx.refresh(); toast('Telegram подключён'); },
};
