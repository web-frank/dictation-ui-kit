# Dictation UI Kit

**English** · [Русский](README.ru.md)

A light macOS Tahoe-style UI shell: **liquid glass** on the sidebar, chat, menus and dialogs; flat white list cards; pill buttons with a single black accent; spring animations; a particle-cloud logo; a glass mascot; a ⌘K command palette. **Plain HTML + CSS + JS — no build step, no dependencies.**

**Demo:** https://web-frank.github.io/dictation-ui-kit/ (the demo interface text is in Russian)

> **A design look-alike of [Telegram's Dictator for macOS](https://macos.telegram.org/dictator/).** This is an independent re-creation of the look in plain HTML/CSS/JS, with no code or assets from the original. If the rights holder asks, I will remove the repository or change the styling.

![Home](docs/screenshots/home.png)

| Chat panel and mascot | Voice-input setup wizard | ⌘K palette |
|---|---|---|
| ![](docs/screenshots/chat.png) | ![](docs/screenshots/wizard.png) | ![](docs/screenshots/palette.png) |

| Secrets: validated form, drag-to-sort | Component gallery `#kit` |
|---|---|
| ![](docs/screenshots/secrets.png) | ![](docs/screenshots/kit-1.png) |

## Run
```sh
python3 -m http.server 8765
# open http://127.0.0.1:8765
```
ES modules do not work over `file://`, so use any static server. GitHub Pages needs no configuration.

Demo links: `?chat` — chat panel open, `?tip` — tip expanded, `?open=wizard|confirm|palette` — open a dialog, `#kit` — gallery of all components.

## What's inside
- **Liquid glass** (`css/glass.css`): `backdrop-filter`, top highlight, inner outline, coloured edge, and a highlight that follows the cursor (`--mx/--my`). Glass is used only on layers above content; everything else is flat.
- **Animations:** springs via `linear()` (with a `cubic-bezier` fallback), View Transitions between pages (with a fade fallback), magnetic buttons, a self-drawing checkmark, skeletons on tab change, logo particles that follow the cursor.
- **Components:** Tooltip, Popover, Menu, Modal / Sheet (bottom sheet on mobile), Toast with "Undo", Progress, Skeleton, Segmented (including icon variant), Stepper, Badge variants, empty states in pure SVG.
- **Example pages:** Home, Voice input (3-step wizard), Model, Computer, Plugins, Memory, Telegram, Mac, Secrets, Updates, Components.
- **Accessibility:** focus rings, `aria-live`, `tablist` / `radiogroup` / `menu` / `dialog` with arrow keys, focus return, `inert` background under the modal (native `<dialog>`), `prefers-reduced-motion`, `prefers-reduced-transparency`, text contrast ≥ 4.5:1.
- **Responsive:** 320–1440 px, bottom bar on mobile, chat as a bottom sheet, safe-area insets.

| File | Purpose |
|---|---|
| `css/tokens.css` | colours, radii, spacing scale, springs — all values as variables |
| `css/base.css` | window, sidebar, typography, mobile bar |
| `css/glass.css` | glass material, mascot |
| `css/components.css` | list, buttons, switch, segmented control, fields, tags, progress, empty states |
| `css/overlays.css` | menu, popover, tooltip, modal/sheet, toast, palette, chat, stepper |
| `css/pages.css` | pages and gallery |
| `js/app.js` | router (View Transitions), events, chat, palette |
| `js/pages.js` | example pages |
| `js/components.js`, `js/ui.js`, `js/kit.js` | component templates, overlays, gallery |
| `js/glass.js`, `js/particles.js`, `js/icons.js` | highlight and magnet, logo, icons |

More in [docs/tokens.md](docs/tokens.md) and [docs/components.md](docs/components.md).

## Theme
Light only. Change the look in `css/tokens.css`: `--accent`, radii, `--glass-*`, `--spring`.

## Icons and third-party material
All icons are drawn for this project (`js/icons.js`); there are no third-party icons or fonts. The system font stack is used: SF Pro / Inter / Segoe UI from the OS.

## Disclaimer
This project is not affiliated with Apple, Telegram, Dictator or any other product mentioned. The texts, graphics and mascot are original; the mascot is drawn in SVG.

## License
MIT — see [LICENSE](LICENSE).
