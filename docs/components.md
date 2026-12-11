# Компоненты

Живая витрина всех компонентов в состояниях default / hover / active / focus / disabled — страница `#kit`. Состояния зафиксированы классами `.is-hover`, `.is-active`, `.is-focus`, `.is-disabled`.

| Компонент | Разметка / API | Примечания |
|---|---|---|
| Список и строка | `list([row({i,t,s,end,go})])` | разделитель смещён на колонку иконки |
| Кнопка | `.btn` `.primary` `.danger` `.round` `.sm` `.loading` | магнитное наведение, пружинный `:active` |
| Переключатель | `sw(key, on, label)` | `role=switch`, «растягивается» при нажатии |
| Segmented | `seg(name, items, cur, {kind, icons})` | `radiogroup` или `tablist`, стрелки/Home/End, пружинный индикатор |
| Поле | `.field`, `.field.invalid` | `aria-invalid`, ошибка с `role=alert` |
| Tooltip | атрибут `data-tip="…"` (`data-kbd`) | по hover и клавиатурному фокусу, `aria-describedby` |
| Popover | `popover(anchor, html)` | Esc, клик снаружи, возврат фокуса |
| Menu | `menu(anchor, items, onPick)` | `role=menu`, стрелки, Esc |
| Modal / Sheet | `modal({title, body, actions})`, `confirmBox({…})` | нативный `<dialog>`: фон inert, на узком экране — снизу |
| Toast | `toast(text, {action, onAction})` | `aria-live`, пауза при наведении, «Отменить» |
| Progress | `progress(value?, label)` | без значения — неопределённый |
| Skeleton | `skelRows(n)` | показывается при смене вкладки |
| Stepper | `stepper(steps, current)` | мастер «Настройка голосового ввода» |
| Tag | `tag(text, 'ok'｜'warn'｜'danger'｜'info'｜'solid'｜'outline')` | |
| Empty state | `empty('search'｜'keys'｜'quiet', title, text)` | SVG без файлов |

Страницы описаны в `js/pages.js`: объект `{ html(), mount(root) }`; чтобы добавить раздел, добавьте его в `NAV` и `PAGES`.
