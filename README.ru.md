# Dictation UI Kit

[English](README.md) · **Русский**

Светлый интерфейс-шаблон в стиле macOS Tahoe: **жидкое стекло** на сайдбаре, чате, меню и окнах; плоские белые карточки-списки; кнопки-«пилюли» с одним чёрным акцентом; пружинные анимации; облако точек вместо логотипа; стеклянный маскот; палитра команд ⌘K. **Чистые HTML + CSS + JS, без сборки и зависимостей.**

*A light macOS Tahoe-style UI shell in plain HTML/CSS/JS — liquid-glass overlays, spring animations, no build step, no dependencies.*

**Демо:** https://web-frank.github.io/dictation-ui-kit/

> **Аналог дизайна [Dictator для macOS от Telegram](https://macos.telegram.org/dictator/).** Это независимая реплика внешнего вида на чистых HTML/CSS/JS, без кода и ресурсов оригинала. Если правообладатель попросит удалить репозиторий или изменить оформление, я сделаю это.

*An independent look-alike of the design of Telegram's Dictator for macOS. No original code or assets. Will be removed or changed on request from the rights holder.*

![Главная](docs/screenshots/home.png)

| Чат-панель и маскот | Мастер «Настройка голосового ввода» | Палитра ⌘K |
|---|---|---|
| ![](docs/screenshots/chat.png) | ![](docs/screenshots/wizard.png) | ![](docs/screenshots/palette.png) |

| Секреты: форма с валидацией, сортировка перетаскиванием | Витрина компонентов `#kit` |
|---|---|
| ![](docs/screenshots/secrets.png) | ![](docs/screenshots/kit-1.png) |

## Запуск
```sh
python3 -m http.server 8765
# открыть http://127.0.0.1:8765
```
ES-модули не работают с `file://`, нужен любой статический сервер. Для GitHub Pages настройки не нужны.

Демо-ссылки: `?chat` — открытая чат-панель, `?tip` — раскрытый совет, `?open=wizard|confirm|palette` — открыть окно, `#kit` — витрина всех компонентов.

## Что внутри
- **Жидкое стекло** (`css/glass.css`): `backdrop-filter`, верхний блик, внутренний контур, цветная кромка и блик, следящий за курсором (`--mx/--my`). Стекло — только у слоёв поверх контента, остальное плоское.
- **Анимации:** пружины на `linear()` (с откатом на `cubic-bezier`), View Transitions между страницами (с откатом на fade), «магнитные» кнопки, рисующаяся галочка, скелетоны при смене вкладки, частицы логотипа тянутся к курсору.
- **Компоненты:** Tooltip, Popover, Menu, Modal / Sheet (снизу на мобильном), Toast с «Отменить», Progress, Skeleton, Segmented (в т. ч. с иконками), Stepper, Badge-варианты, пустые состояния на чистом SVG.
- **Страницы-примеры:** Главная, Голосовой ввод (мастер из 3 шагов), Модель, Компьютер, Плагины, Память, Telegram, Mac, Секреты, Обновления, Компоненты.
- **Доступность:** фокус-кольца, `aria-live`, `tablist` / `radiogroup` / `menu` / `dialog` со стрелками, возврат фокуса, фон `inert` под модалкой (нативный `<dialog>`), `prefers-reduced-motion`, `prefers-reduced-transparency`, контраст текста ≥ 4,5:1.
- **Адаптив:** 320 – 1440 px, нижняя панель на мобильном, чат как bottom sheet, safe-area.

| Файл | Назначение |
|---|---|
| `css/tokens.css` | цвета, радиусы, сетка отступов, пружины — все значения в переменных |
| `css/base.css` | окно, сайдбар, типографика, мобильная панель |
| `css/glass.css` | материал стекла, маскот |
| `css/components.css` | список, кнопки, переключатель, сегмент, поля, теги, прогресс, пустые состояния |
| `css/overlays.css` | меню, поповер, tooltip, модалка/sheet, toast, палитра, чат, stepper |
| `css/pages.css` | страницы и витрина |
| `js/app.js` | роутер (View Transitions), события, чат, палитра |
| `js/pages.js` | страницы-примеры |
| `js/components.js`, `js/ui.js`, `js/kit.js` | шаблоны компонентов, оверлеи, витрина |
| `js/glass.js`, `js/particles.js`, `js/icons.js` | блик и магнит, логотип, иконки |

Подробнее — в [docs/tokens.md](docs/tokens.md) и [docs/components.md](docs/components.md).

## Тема
Только светлая. Облик меняется в `css/tokens.css`: `--accent`, радиусы, `--glass-*`, `--spring`.

## Иконки и сторонние материалы
Все иконки нарисованы для проекта (`js/icons.js`), сторонних иконок и шрифтов нет. Системный шрифт: SF Pro / Inter / Segoe UI из ОС.

## Отказ от прав
Проект не связан с Apple, Telegram, Dictator и другими упомянутыми продуктами. Тексты, графика и маскот — собственные; маскот нарисован SVG.

## Лицензия
MIT — см. [LICENSE](LICENSE).
