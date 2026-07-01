# GEL-next — Penpot Design Spec

> A Penpot/Figma-style specification derived directly from the GEL-next repository
> (`@westpac/style-config` + `@westpac/ui`). Use this to rebuild the design system as
> Penpot **variable collections**, a **component library**, and **example page boards**.
>
> All values below are taken from the real source — not invented. Primary sources:
> - `packages/style-config/src/css/themes/theme-{wbc,stg,bom,bsa}.css` (resolved brand values)
> - `packages/style-config/src/css/shared/{colors,typography,borders,brand-fonts}.css`
> - `packages/style-config/src/constants/{brands.json,spacing.ts,breakpoints.ts}`
> - `packages/style-config/src/tokens/GEL-tokens-figma.json` (Tokens-Studio / DTCG export)
> - `packages/ui/src/components/**` (component variant definitions)

---

## 0. How tokens flow (so the Penpot model matches the code)

```
W3C DTCG JSON            Style Dictionary        Tailwind v4 @theme        React components
(tokens/w3c/*.json)  ──▶ (auto-generated CSS) ──▶ (--color-* / utilities) ──▶ (tailwind-variants)
      │                        │                         │
 Primitives          [data-brand=…] blocks       typography-body-* /        look / size / soft …
 + semantic aliases  set primitives + aliases     typography-brand-*         variant props
```

Brand + theme are selected by **HTML data attributes**:
`<html data-brand="wbc" data-theme="light">`. Dark mode tokens exist as empty
placeholders today (`TODO: TEMPORARILY DISABLED`), so **spec light mode only**.

### Recommended Penpot variable-collection structure

| Penpot collection | Modes | Source |
| ----------------- | ----- | ------ |
| **Primitives / Color** | one mode per brand: `WBC`, `STG`, `BOM`, `BSA` | `theme-*.css` primitive block + shared `reserved-*` |
| **Primitives / Radius** | single | `borders.css` (`--border-radius-*`) |
| **Semantic / Color** | one mode per brand (aliases resolve to that brand's primitives) | `theme-*.css` semantic block |
| **Typography** | single | `typography.css` |
| **Spacing** | single | 6px base scale (`--spacing`) |
| **Layout** | single | breakpoints + container sizes (`layout.css`) |

> This mirrors the code exactly: **primitives are per-brand, semantic tokens are
> aliases** onto primitives, and everything non-color (radius, type, spacing) is
> brand-agnostic. In Penpot, semantic variables should reference primitive variables
> (Penpot supports variable → variable aliasing), so switching the collection mode
> re-themes every component automatically — the visual equivalent of flipping
> `data-brand`.

---

## 1. Color tokens → Penpot variables

### 1.1 Global / shared primitives (all brands)

```
--mono-white  #ffffff
--mono-black  #000000
```

**Reserved status ramps** (identical across all four brands — define once, not per brand):

| Ramp | 50 | 300 | 500 | 700 | 950 |
| ---- | -- | --- | --- | --- | --- |
| `reserved-success` | `#f2f9f2` | `#47a447` | **`#008000`** | `#005a00` | `#002000` |
| `reserved-info`    | `#f2f8fc` | `#459ad4` | **`#0074c4`** | `#005189` | `#001d31` |
| `reserved-warning` | `#fcf5f2` | `#d7784f` | **`#c53b00`** | `#8a2900` | `#310f00` |
| `reserved-danger`  | `#fcf2f2` | `#db6363` | **`#c40000`** | `#890000` | `#310000` |
| `reserved-system`  | `#fffff2` | `#ffff80` | **`#ffff00`** | `#b3b300` | `#404000` |

Each ramp has full 50/100/200/300/400/500/600/700/800/900/950 stops (see `colors.css`).

### 1.2 Brand primitive ramps

Every brand exposes the same **named accent families**, each a full 11-stop ramp
(`50`→`950`) plus an `-opacity` variant. Families:

`muted` · `primary` · `hero` · `pop` · `holler` · `sing` · `dance`

**WBC (Westpac) — full reference ramp** (from `theme-wbc.css`):

| Stop | muted | primary | hero | pop | holler | sing | dance |
| ---- | ----- | ------- | ---- | --- | ------ | ---- | ----- |
| 50  | `#f9f9fa` | `#fff0f0` | `#f1f0fa` | `#fff5fd` | `#faf1fd` | `#faf2f2` | `#fef4eb` |
| 100 | `#f5f5f6` | `#facccb` | `#e2e1f4` | `#ffecfb` | `#ebcdf9` | `#f5d9d9` | `#fde7d3` |
| 200 | `#dedee1` | `#f46e69` | `#a9a5df` | `#ffcff6` | `#ce84f0` | `#efa2a2` | `#fbcba2` |
| 300 | `#b6b6bc` | `#f1423c` | `#6f69c9` | `#ff9eed` | `#bc57eb` | `#e76969` | `#f9b071` |
| 400 | `#8e8d98` | `#ee221b` | `#423c97` | `#ff6ee4` | `#ad32e6` | `#cf2c2c` | `#f79540` |
| **500** | **`#706f7c`** | **`#da1710`** | **`#1f1c4f`** | **`#ff3ddb`** | **`#991ad6`** | **`#990000`** | **`#f57a0f`** |
| 600 | `#5b5b6a` | `#b9140e` | `#18144d` | `#d934ba` | `#8717ba` | `#860000` | `#ce6409` |
| 700 | `#464651` | `#99100b` | `#130f48` | `#b32b99` | `#70139b` | `#710000` | `#9d4c07` |
| 800 | `#323238` | `#780d09` | `#0d093e` | `#8c2278` | `#5c0f7f` | `#5d0000` | `#713705` |
| 900 | `#1c1c1f` | `#570906` | `#090538` | `#59154d` | `#450c5f` | `#4d0000` | `#401f03` |
| 950 | `#161619` | `#370604` | `#060236` | `#330c2c` | `#2e0840` | `#410000` | `#2c1502` |
| opacity | — | `#da171080` | `#3a349399` | `#ff3ddb73` | `#991ad680` | `#99000080` | `#f57a0f73` |

**Brand hue comparison** (the `-500` anchor of each family — this is what makes each
brand look different; muted/reserved stay ~constant):

| Family | WBC | STG (St.George) | BOM (Bank of Melbourne) | BSA (BankSA) |
| ------ | --- | --- | --- | --- |
| primary | `#da1710` | `#e30000` | `#d13900` | `#d81b2b` |
| hero    | `#1f1c4f` | `#008739` | `#534891` | `#002f6c` |
| pop     | `#ff3ddb` | `#78be20` | `#a094fc` | `#00adbd` |
| holler  | `#991ad6` | `#502d79` | `#685ac0` | `#a22269` |
| sing    | `#990000` | `#3fc3eb` | `#d17e15` | `#5cbb3e` |
| dance   | `#f57a0f` | `#ff7f29` | `#9e2a00` | `#f7921e` |
| muted   | `#706f7c` | `#727163` | `#706f7c` | `#706f7c` |

> In Penpot: create one **Primitives/Color** collection with 4 modes. Each family/stop
> is a variable (e.g. `primary/500`) whose value differs per mode using the table above
> (fill in all 11 stops from each `theme-{brand}.css`).

### 1.3 Semantic (alias) color tokens

These are brand-agnostic **names** that alias to primitives. Rebuild them as Penpot
semantic variables that reference the primitive variables. Full list (WBC resolution
shown; other brands resolve to their own primitives of the same family/stop):

**Background**
| Token | Alias → |
| ----- | ------- |
| `background-white` | `mono-white` |
| `background-pale` | `muted-100` |
| `background-faint` | `muted-50` |
| `background-primary` | `primary-500` |
| `background-hero` | `hero-500` |

**Surface** (subset — 40+ total)
| Token | Alias → | | Token | Alias → |
| ----- | ------- |-| ----- | ------- |
| `surface-muted` | `muted-500` | | `surface-primary` | `primary-500` |
| `surface-muted-soft` | `muted-200` | | `surface-primary-faint` | `primary-50` |
| `surface-muted-pale` | `muted-100` | | `surface-hero` | `hero-500` |
| `surface-muted-faint` | `muted-50` | | `surface-hero-faint` | `hero-50` |
| `surface-pop` | `pop-500` | | `surface-holler` | `holler-500` |
| `surface-success` | `reserved-success-500` | | `surface-danger` | `reserved-danger-500` |
| `surface-info` | `reserved-info-500` | | `surface-warning` | `reserved-warning-500` |
| `surface-mono` | `mono-white` | | `surface-reversed` | `mono-white` |

**Interaction states** (used by components for hover/active):
`surface-hover-primary → primary-400`, `surface-active-primary → primary-200`,
`surface-hover-hero → hero-400`, `surface-active-hero → hero-300`,
`surface-hover-primary-faint → primary-50`, `surface-active-primary-faint → primary-100`,
`surface-hover-muted-pale → muted-100`, `surface-active-muted-pale → muted-300`,
`surface-active-mono → muted-200`.

**Text**
| Token | Alias → (WBC) |
| ----- | ------------- |
| `text-body` | `muted-950` |
| `text-heading` | `hero-500` *(STG uses `hero-600`)* |
| `text-muted` | `muted-500` |
| `text-primary` | `primary-500` |
| `text-hero` | `hero-500` |
| `text-holler` | `holler-500` |
| `text-link` | `primary-500` |
| `text-success/info/warning/danger` | matching `reserved-*-500` (danger→`reserved-danger-500`, system-error→`reserved-system-950`) |
| `text-mono` | `mono-white` |
| `text-reversed` | `mono-white` |

**Border**
`border-muted → muted-500`, `border-muted-strong → muted-400`,
`border-muted-mild → muted-300`, `border-muted-soft → muted-200`,
`border-primary → primary-500`, `border-hero → hero-500`, `border-pop → pop-500`,
`border-holler → holler-500`, status borders → `reserved-*-500` (+ `-mild` → `-300`),
`border-mono → mono-white`, **`border-focus`** → `holler-300` (WBC/STG/BSA) / `holler-400` (BOM).

**Data-viz** (6 series a–f, each `solid` / `tint` / `opacity`):
`data-a → primary`, `data-b → hero`, `data-c → pop`, `data-d → holler`,
`data-e → sing`, `data-f → dance`.

**Pictogram**: `surface-pictogram-base → hero-500`, `surface-pictogram-accent → primary-500`.

---

## 2. Typography → Penpot text styles

Source: `typography.css`. Two families, each with an **11-step size scale** and a
line-height token. `rem` assumes 16px root.

| Step | Size (rem / px) | Line height | Typical use |
| ---- | --------------- | ----------- | ----------- |
| 1  | 3.75 / **60** | tight (1.2) | Display / hero |
| 2  | 3.375 / **54** | tight | Display |
| 3  | 3 / **48** | tight | H1 |
| 4  | 2.625 / **42** | tight | H1 |
| 5  | 2.25 / **36** | tight | H2 |
| 6  | 1.875 / **30** | tight | H2 |
| 7  | 1.5 / **24** | tight | H3 |
| 8  | 1.125 / **18** | normal (1.4) | H4 / large body |
| 9  | 1 / **16** | normal | Body (default) |
| 10 | 0.875 / **14** | normal | Small |
| 11 | 0.875 / **14** | loose (1.428) | Small, long-form |

- **`typography-body-*`** → font family = system sans stack
  (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif, …`).
- **`typography-brand-*`** → font family = **brand font** first, then the sans stack.

Line-height tokens: `tight 1.2` · `normal 1.4` · `loose 1.428571429`.

> In Penpot, create 22 text styles: `Body / 01…11` and `Brand / 01…11`, each pairing
> the size + line height above. Set the brand-font styles' family per active brand mode.

### Brand fonts (from `brand-fonts.css` + `brands.json`)

| Brand | `data-brand` | Brand font family | Weights |
| ----- | ------------ | ----------------- | ------- |
| Westpac | `wbc` | **Westpac** (`Westpac-Bold-v2.007`) | 100–900 |
| St.George | `stg` | **Dragon Bold** | 100–900 |
| BankSA | `bsa` | **Aller** | 100–600 / 700–900 (Bold) |
| Bank of Melbourne | `bom` | **Brown Pro** (lineto) | Light 100–300 / Regular 400–600 / Bold 700–900 |

Body text always uses the system sans stack; only headings/brand moments use the brand font.

---

## 3. Spacing, radius, layout → Penpot

### 3.1 Spacing scale — **6px base** (`--spacing: 0.375rem`)

GEL overrides Tailwind's default 4px base to **6px**. Every Tailwind spacing step = `n × 6px`.

| Step | px | | Step | px | | Step | px |
| ---- | -- |-| ---- | -- |-| ---- | -- |
| 0.5 | 3 | | 3 | 18 | | 8 | 48 |
| 1 | 6 | | 4 | 24 | | 10 | 60 |
| 1.5 | 9 | | 5 | 30 | | 12 | 72 |
| 2 | 12 | | 6 | 36 | | 16 | 96 |
| 2.5 | 15 | | 7 | 42 | | 20 | 120 |

> Build a Penpot **Spacing** collection with these named steps so auto-layout gaps/
> padding stay on the 6px grid.

### 3.2 Border radius (`borders.css`)

| Token | px | | Token | px |
| ----- | -- |-| ----- | -- |
| `rounded-none` | 0 | | `rounded-2xl` | 8 |
| `rounded-sm` | 3 | | `rounded-3xl` | 12 |
| `rounded-md` | 4 | | `rounded-4xl` | 16 |
| `rounded-lg` | 5 | | `rounded-5xl` | 24 |
| `rounded-xl` | 6 | | `rounded-full` | 999 |

### 3.3 Breakpoints & containers (`layout.css`)

| Breakpoint | min-width | Container max |
| ---------- | --------- | ------------- |
| `xsl` | 576px | `xs` 35.35rem (565px) |
| `sm` | 768px | `xsl` 47.25rem (756px) |
| `md` | 992px | `sm` 60.75rem (972px) |
| `lg` | 1200px | `md` 72.75rem (1164px) |
| `xl` | 1584px | `lg` 97.5rem (1560px) |

> Suggested Penbot artboard widths for responsive boards: **375** (mobile),
> **768** (sm), **1200** (lg desktop), **1584** (xl).

---

## 4. Component inventory (`@westpac/ui`)

49 components are exported from `packages/ui/src/components/index.ts`. Each is a
`tailwind-variants` (`tv`) config → in Penpot model each as a **main component** with
**variant properties** matching the `variants` keys, and boolean/enum props as Penpot
component variants where practical.

### 4.1 Detailed specs (build these as full Penpot components first)

#### Button  ·  `button.styles.ts`
- **Sizes** (height / padding-x / type step): `small` 30px / 9px / body-10(14px) · `medium` 36px / 12px / body-9(16px) · `large` 42px / 15px / body-9 · `xlarge` 48px / 18px / body-8(18px).
- **Looks:** `primary` (primary bg, mono text), `hero` (hero bg, mono text — **default**), `faint` (muted-pale bg, muted-strong border), `link` (no border, text-link, underline), `unstyled`.
- **`soft` variant:** removes fill, keeps border + colored text on white bg (per look). e.g. `primary+soft` = white bg, primary border, body text.
- **States:** default · hover (`surface-hover-*`) · active (`surface-active-*`) · disabled (`opacity-50`, no pointer) · focus-visible (`focus-outline`).
- **Radius by size:** small `sm`(3) · medium `md`(4) · large `lg`(5) · xlarge `xl`(6).
- **Extras:** `block` (full-width flex), `justify` (space-between), `iconBefore` / `iconAfter` (+margins), dropdown caret slot.
- Penpot variant props: `Look {primary|hero|faint|link}`, `Size {small|medium|large|xlarge}`, `Soft {true|false}`, `State {default|hover|active|disabled}`.

#### Alert  ·  `alert.types.ts` / `alert.styles.ts`
- **Looks:** `info` (default) · `success` · `warning` · `danger` — each maps to the matching `surface-*-faint` bg + `border-*` + status icon (auto-selected by look).
- **Modes:** `box` (default, bordered card) · `text` (inline, no box).
- **Sizes:** `small` · `medium` · `large` · `xlarge`.
- **Slots:** icon (auto per look; overridable for `info`), `heading` (h2 default, tag overridable), body, optional **dismiss** button (`dismissible`, `onClose`, `open`).

#### Badge  ·  `badge.styles.ts`
- **Colors:** `hero` (default) · `primary` · `info` · `success` · `warning` · `danger` · `faint`. Solid = `surface-*` bg + `text-mono` (faint = `muted-soft` bg + body text).
- **`type`:** `default` (h 20px, radius-sm, px 6px, 12px text) — plus other type(s) per styles.
- **`soft`:** tinted background + colored text variant for every color.

#### Input  ·  `input.styles.ts`
- **Sizes:** `small` · `medium` (default) · `large` · `xlarge` → shared `form-control-*` heights (matches Button heights: 30/36/42/48px).
- **Width:** `full` (default) or fixed.
- **States:** default · focus · **invalid** (`invalid` prop → danger border/ring) · disabled.
- Inset padding hooks for `input-group` add-ons (before/after).

### 4.2 Full component list & Penpot notes

| Component | Key variants / props | Penpot note |
| --------- | -------------------- | ----------- |
| accordion | items, single/multi expand | interactive states: collapsed/expanded |
| alert | look, mode, size, dismissible | see 4.1 |
| autocomplete | input + listbox, async | compose Input + Popover + List |
| badge | color, type, soft | see 4.1 |
| bottom-sheet | open, drag handle | mobile board pattern |
| breadcrumb | items, separator | text + link tokens |
| button | look, size, soft, block, icons | see 4.1 |
| button-group | orientation, joined | compound of Button |
| checkbox-group | options, invalid, disabled | selection control set |
| circle | size, color | avatar/logo container |
| collapsible | open/closed | show/hide |
| compacta | dense list layout | data-dense variant |
| date-picker | calendar popover, range | Input + Popover + calendar grid |
| dropdown | trigger + menu | Button + Popover + List |
| error-message | text | `text-danger` |
| field | label + control + hint + error | **form composition wrapper** — model as layout |
| filter | chips/facets | selectable Badge set |
| flexi-cell | flexible row cell | table/list building block |
| footer | brand footer, links | see page spec §5.3 |
| grid | 12-col, responsive | layout primitive (breakpoints §3.3) |
| header | brand header, nav | see page spec §5.1 |
| heading | size (11-step type scale), tag | maps to `typography-*` |
| hint | helper text | `text-muted` small |
| icon | size, look(filled/outlined), color | build as Penpot icon set |
| input | size, width, invalid | see 4.1 |
| input-group | inset add-ons before/after | wraps Input |
| label | for-control, required | form label |
| link | text-link, underline states | inline nav |
| list | ordered/unordered, spacing | content |
| modal | open, size, header/body/footer | overlay board + scrim |
| multi-select | token input + listbox | Input + Popover + tokens |
| pagination | pages, prev/next, current | Button/Link set |
| panel | header/body, look | content container |
| pass-code | segmented digit input | grouped Inputs |
| pass-code-view | masked display | read-only variant |
| pictogram | base/accent surfaces | 2-tone illustration |
| popover | anchored floating panel | Penpot overlay + arrow |
| progress-bar | value %, look | determinate bar |
| progress-indicator | steps, current | stepper |
| progress-rope | vertical steps | timeline |
| radio-group | options, invalid, disabled | selection set |
| repeater | dynamic add/remove rows | form array |
| select | native select, size, invalid | form control |
| selector | card-style choice | large radio/checkbox |
| skip-link | a11y skip nav | visually-hidden until focus |
| switch | on/off, disabled | toggle |
| symbol | brand logos/symbols | asset set |
| table | header/row/cell, striped, responsive | data grid |
| tabs | list + panels, active | navigation |
| textarea | size, invalid, rows | form control |
| tooltip | anchored hint | overlay |
| visually-hidden | a11y utility | non-visual |
| well | inset container | grouped content |

> **Composition components** (`field`, `input-group`, `button-group`, `dropdown`,
> `autocomplete`, `date-picker`, `multi-select`) are best built in Penpot as
> **assemblies** of the atomic components rather than standalone shapes.

### 4.3 Component states checklist (apply per interactive component)
default · hover · active/pressed · focus-visible (`border-focus` = `holler-300`) ·
disabled (`opacity-50`) · invalid/error (form controls) · loading (where applicable).

---

## 5. Example page / layout specs (`apps/site`)

Derived from the real route tree in `apps/site/src/app`. Build each as a Penpot board
set at desktop **1200px** with a mobile **375px** companion. Use `header` + `footer`
components as shared frames.

### 5.1 Home / landing (`app/(home)`)
Real building blocks in `app/(home)/components`: `hero`, `action-bar`, `article-tile`,
`brand-select`, `circle-logo`, `footer`.

```
┌───────────────────────────────────────────────┐  1200×—
│ Header (brand logo · nav · Brand Select)       │  header comp, hero-500 bg
├───────────────────────────────────────────────┤
│                HERO                            │  typography-brand-3/4 heading
│   Big brand heading + subhead + CTA (Button    │  Button look=hero size=xlarge
│   look=hero) · circle-logo motif               │  background-hero surface
├───────────────────────────────────────────────┤
│  Action bar (quick links row)                  │  action-bar, faint buttons
├───────────────────────────────────────────────┤
│  Article grid  ┌─────┐ ┌─────┐ ┌─────┐          │  article-tile ×N in `grid`
│                │tile │ │tile │ │tile │          │  panel + heading + link
│                └─────┘ └─────┘ └─────┘          │  gap = spacing-4 (24px)
├───────────────────────────────────────────────┤
│ Footer (link columns · legal · brand)          │  footer comp
└───────────────────────────────────────────────┘
```
- **Brand Select** (`brand-select` → list-box + popover): a real pattern to model as an
  overlay — trigger button + Popover + List with per-brand `circle-logo` swatches. This
  is the visual control that flips the whole page between WBC/STG/BOM/BSA.

### 5.2 Design-system component browser (`app/design-system/[brand]` + `design-system/components`)
```
┌──────────┬────────────────────────────────────┐  1200×—
│ Sidebar  │ Header (title + Brand Select)        │
│ (nav     │────────────────────────────────────│
│  240px)  │ Component name  ·  H1 (type step 3)  │
│ ┌──────┐ │ Description (body-9)                  │
│ │found-│ │────────────────────────────────────│
│ │ation │ │  Live preview panel (Well/Panel)     │  well comp, surface-faint
│ │tokens│ │   [ rendered component variants ]    │
│ │compo-│ │────────────────────────────────────│
│ │nents │ │  Props table (`table` comp)          │  table striped
│ │…     │ │  name · type · default · description │
│ └──────┘ │────────────────────────────────────│
│          │  Code sample (mono, surface-muted)   │
└──────────┴────────────────────────────────────┘
```
- Left nav mirrors `content/design-system/` sections: `foundation`, `design-tokens`,
  `components`, `patterns`, `accessibility`, `get-started`, `guides`, `downloads`.
- Preview panel should show each component's variant matrix (e.g. Button look × size).

### 5.3 Article / long-form content (`app/articles/[article]`)
Building blocks: `article-page`, `header`, `heading`, `image`, `layout`.
```
┌───────────────────────────────────────────────┐  760px reading column
│ Header + Breadcrumb                            │  breadcrumb comp
│ Article title  (typography-brand-4, text-heading)
│ Meta (author · date, text-muted body-10)       │
├───────────────────────────────────────────────┤
│ Hero image (image comp, rounded-3xl)           │
│ Body: heading(step 7) + list + link + alert    │  content components
│ Inline Alert (look=info, mode=box)             │
│ Related articles (article-tile grid)           │
├───────────────────────────────────────────────┤
│ Footer                                         │
└───────────────────────────────────────────────┘
```
Reading column ≈ `container-xsl` (756px); body text `typography-body-9` (16px) with
`line-height-loose` for readability.

---

## 6. Accessibility notes for the Penpot build
- **Contrast:** body text `text-body` (`muted-950`) on white = ~16:1 (AAA). Verify each
  `surface-*` + `text-mono` pairing hits **AA 4.5:1** (solid brand surfaces with white
  text generally pass at 500 stops).
- **Focus:** every interactive component shows `border-focus` (holler-300/400) ring —
  model as a visible Penpot focus state, never rely on color alone.
- **Touch targets:** smallest control (Button `small`) is 30px tall — below the 44px
  mobile guideline; on mobile boards prefer `large`/`xlarge` (42/48px) for primary CTAs.
- **Type minimum:** smallest token is 14px (steps 10/11) — do not go below.

---

## 7. Build order (once Penpot MCP is live)
1. Create the 6 variable collections (§0) — primitives first, then semantic aliases.
2. Create 22 text styles (§2) + spacing/radius variables (§3).
3. Build atomic components (§4.1) with variant props; then composition assemblies (§4.2).
4. Lay out the three example boards (§5) using the components + tokens.
5. Export boards via `mcp__penpot__export_shape` and cross-check against
   `design-system-preview.html` in this folder.
