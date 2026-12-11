// Страница-витрина #kit: все компоненты в состояниях default / hover / active / focus / disabled.
import { icon } from './icons.js';
import { $, toast, menu, popover, modal, confirmBox } from './ui.js';
import { row, list, btn, sw, head, tag, check, progress, seg, stepper, empty, skelRows } from './components.js';

const ST = ['', 'is-hover', 'is-active', 'is-focus', 'is-disabled'], LB = ['Default', 'Hover', 'Active', 'Focus', 'Disabled'];
/** Матрица состояний: строка = вариант, столбец = состояние */
const matrix = (title, makers) => `<div class="states rows" role="group" aria-label="${title}">${LB.map(l => `<span class="st-h">${l}</span>`).join('')}${makers.map(mk => ST.map((s, n) => mk(s, n)).join('')).join('')}</div>`;
const sec = (t, code, note, body) => `<section class="kit-sec"><h2>${t} <code>${code}</code></h2>${note ? `<p class="kit-note">${note}</p>` : ''}${body}</section>`;
const dis = n => n === 4 ? 'disabled' : '';
const swatch = (n, v, dark) => `<div class="sw" style="background:var(${v});color:${dark ? '#fff' : 'var(--ink)'}"><b>${n}</b>${v}</div>`;

export const kit = () => `${head('grid', 'Компоненты', 'Витрина всех компонентов в состояниях default, hover, active, focus и disabled. Состояния зафиксированы классами <code class="kbd" style="font-size:11px">.is-*</code>, чтобы их можно было сфотографировать.')}

${sec('Цвет', 'tokens.css', 'Один акцент — чёрный. Остальное — нейтральные серые и четыре статусных цвета.', `<div class="swatches">${swatch('Холст', '--bg-canvas')}${swatch('Карточка', '--bg-card')}${swatch('Пилюля', '--pill')}${swatch('Акцент', '--accent', 1)}${swatch('ОК', '--ok-bg')}${swatch('Внимание', '--warn-bg')}${swatch('Ошибка', '--danger-bg')}${swatch('Инфо', '--info-bg')}</div>`)}

${sec('Типографика', 'font', '', `<div class="demo col type-demo"><h1>Заголовок страницы 24/700</h1><h3>Подзаголовок 16/650</h3><p>Основной текст 14/1.45 — для строк списков и абзацев.</p><small class="muted">Вторичный текст 12 — контраст 7,4:1 на белом.</small><span class="mono">mono 12.5 · API_KEY_9f2c</span></div>`)}

${sec('Кнопки', '.btn', '', matrix('Кнопки', [
  (s, n) => btn('Кнопка', s, dis(n)), (s, n) => btn('Основная', 'primary ' + s, dis(n)), (s, n) => btn('Опасная', 'danger ' + s, dis(n)),
  (s, n) => btn(icon('plus', 'ic'), 'round ' + s, dis(n) + ' aria-label="Добавить"'), (s, n) => btn('Малая', 'sm ' + s, dis(n))]))}

${sec('Переключатель', '.switch', '', matrix('Переключатели', [
  (s, n) => `<button class="switch ${s}" role="switch" aria-checked="false" aria-label="Выключен, ${LB[n]}" ${dis(n)}></button>`,
  (s, n) => `<button class="switch ${s}" role="switch" aria-checked="true" aria-label="Включён, ${LB[n]}" ${dis(n)}></button>`]))}

${sec('Поле ввода', '.field', 'Валидация: aria-invalid, красная рамка и текст ошибки с role=alert.', matrix('Поля', [
  (s, n) => `<label class="field ${s}"><input placeholder="Текст" ${dis(n)} aria-label="Поле: ${LB[n]}"></label>`,
  (s, n) => `<label class="field invalid ${s === 'is-disabled' ? s : ''}"><input value="Ошибка" aria-invalid="true" ${dis(n)} aria-label="Поле с ошибкой: ${LB[n]}"></label>`]))}

${sec('Сегмент и вкладки', '.seg', 'Индикатор — пружинный. Роли: radiogroup для выбора значения, tablist для переключения панелей. Стрелки меняют выбор.', `<div class="demo">${seg('k-seg1', ['Слева', 'Любая', 'Справа'], 1, { label: 'Пример сегмента' })}${seg('k-seg2', [{ t: 'Список', i: 'list' }, { t: 'Сетка', i: 'grid' }, { t: 'Колонки', i: 'columns' }], 0, { icons: true, label: 'Вид' })}${seg('k-seg3', ['Для вас', 'Сервисы', 'Дополнения'], 0, { kind: 'tabs', label: 'Вкладки пример' })}</div>`)}

${sec('Строка списка', '.row', '', `<div class="states rows" style="padding:0;overflow:hidden;gap:0">${ST.map((s, n) => `<div style="min-width:0;border-right:1px solid var(--hair)">${row({ i: 'puzzle', t: LB[n], s: 'Описание', cls: s, tag: 'button', attrs: dis(n) })}</div>`).join('')}</div>`)}

${sec('Бейджи', '.tag .badge', '', `<div class="demo">${tag('Нейтральный')}${tag('Подключено', 'ok', 1)}${tag('Внимание', 'warn', 1)}${tag('Ошибка', 'danger', 1)}${tag('Инфо', 'info')}${tag('Новое', 'solid')}${tag('Beta', 'outline')}<span class="badge" style="margin:0">3</span>${check(true)}</div>`)}

${sec('Progress и Skeleton', '.progress .skel', '', `<div class="demo col" style="gap:16px">${progress(32, 'Прогресс 32%')}${progress(78, 'Прогресс 78%', 'ok')}${progress(null, 'Загрузка')}<div class="list" style="box-shadow:none">${skelRows(1).replace('<section class="list ">', '').replace('</section>', '')}</div></div>`)}

${sec('Stepper', '.stepper', '', `<div class="demo col" id="kstep">${stepper(['Разрешения', 'Клавиша', 'Проверка'], 1)}<div style="display:flex;gap:8px">${btn('Назад', 'sm', 'data-kstep="-1"')}${btn('Далее', 'primary sm', 'data-kstep="1"')}</div></div>`)}

${sec('Стеклянные слои', '.glass', 'Блик следит за курсором. Подведите указатель к карточкам.', `<div class="demo glassbg" style="gap:16px">
  <div class="glass" style="width:200px"><b>Sheet</b><br><small class="muted">blur · верхний блик · контур</small></div>
  <div class="glass tinted" style="width:200px"><b>Tinted</b><br><small class="muted">цветная кромка</small></div>
  <div class="glass strong" style="width:200px"><b>Strong</b><br><small class="muted">плотнее фон</small></div></div>`)}

${sec('Tooltip, Popover, Menu', '[data-tip] · popover() · menu()', '', `<div class="demo">${btn('Наведите', '', 'data-tip="Подсказка со стеклом" data-kbd="⌘K"')}${btn('Popover', '', 'data-kdemo="pop"')}${btn('Menu', '', 'data-kdemo="menu"')}</div>`)}

${sec('Modal, Sheet, Toast', 'modal() · toast()', 'На узких экранах окно выезжает снизу как sheet. Фон inert, Esc закрывает, фокус возвращается.', `<div class="demo">${btn('Modal', '', 'data-kdemo="modal"')}${btn('Подтверждение', '', 'data-kdemo="confirm"')}${btn('Опасное', 'danger', 'data-kdemo="danger"')}${btn('Toast', '', 'data-kdemo="toast"')}${btn('Toast + Отменить', '', 'data-kdemo="undo"')}</div>`)}

${sec('Пустые состояния', 'empty()', 'Иллюстрации — чистый SVG.', `<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${[['search', 'Ничего не найдено', 'Измените запрос.'], ['keys', 'Нет ключей', 'Добавьте первый.'], ['quiet', 'Пока тихо', 'Событий нет.']].map(([k, t, s]) => `<div class="list">${empty(k, t, s)}</div>`).join('')}</div>`)}
`;

export function mountKit(root) {
  root.addEventListener('click', async e => {
    const d = e.target.closest('[data-kdemo]')?.dataset.kdemo;
    if (d === 'pop') popover(e.target.closest('button'), `<h4>Поповер</h4><p>Небольшая панель рядом с элементом. Закрывается по Esc и клику снаружи.</p><div class="stack"><div><div class="kv"><span>Загрузка</span><b>64%</b></div>${progress(64, 'Загрузка')}</div></div>`);
    if (d === 'menu') menu(e.target.closest('button'), [['Первый', 1], ['Второй'], '-', ['Третий']], v => toast('Выбрано: ' + v));
    if (d === 'modal') modal({ title: 'Окно', body: '<p>Содержимое окна. Нажмите Esc или тапните вне окна, чтобы закрыть.</p>', actions: [{ label: 'Отмена', value: false }, { label: 'Сохранить', value: true, primary: true, focus: true }] }).then(v => v && toast('Сохранено'));
    if (d === 'confirm') confirmBox({ title: 'Продолжить?', text: 'Это безопасное действие.', ok: 'Продолжить' }).then(v => toast(v ? 'Подтверждено' : 'Отменено'));
    if (d === 'danger') confirmBox({ title: 'Удалить проект?', text: 'Файлы удалить нельзя вернуть.', ok: 'Удалить', danger: true }).then(v => v && toast('Удалено (демо)'));
    if (d === 'toast') toast('Короткое уведомление');
    if (d === 'undo') toast('Элемент удалён', { action: 'Отменить', onAction: () => toast('Возвращено') });
    const ks = e.target.closest('[data-kstep]');
    if (ks) { const w = $('#kstep', root); const cur = +(w.dataset.n ?? 1) + +ks.dataset.kstep; const n = Math.max(0, Math.min(2, cur)); w.dataset.n = n; w.querySelector('.stepper').outerHTML = stepper(['Разрешения', 'Клавиша', 'Проверка'], n); }
  });
}
