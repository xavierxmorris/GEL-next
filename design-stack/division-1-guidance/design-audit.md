# GEL-next — Design Audit (Division 1: Guidance & Taste)

A taste and quality audit of the GEL-next design language: token system, palette,
typography, spacing, layout, component patterns, and multi-brand consistency.

Grounded in the current source. Every claim cites a file. This document is **analysis only** —
fixes belong to Divisions 2 & 3.

> Method note: this audit was produced against the installed skills `frontend-design`,
> `theme-factory`, `canvas-design`, `web-design-guidelines` (Vercel Web Interface Guidelines),
> and `vercel-react-best-practices`. The `impeccable` command suite named in the brief is **not
> installed in this environment**; its role (opinionated frontend critique) is covered here by
> `frontend-design` + `web-design-guidelines`.

---

## 0. TL;DR — the five things that matter most

1. **Dark mode is a ghost feature.** All four brands ship empty `[data-theme="dark"] {}` blocks
   (`packages/style-config/src/css/themes/theme-{wbc,stg,bom,bsa}.css:198-201`) and an empty
   `@variant dark {}` in `borders.css:33-35`, yet the `dark` variant is registered
   (`colors.css:5`), a `useDarkMode()` hook exists (`packages/ui/src/hook/dark-mode.hook.ts`),
   and the docs still teach it (`light-dark-mode/content.mdoc`). The result: `dark:` utilities
   compile to **the same values as light** — a silent no-op that looks supported but isn't.
2. **The token architecture is genuinely good** — a clean three tier flow (W3C source → CSS
   custom properties → Tailwind `@theme inline static`) with a brand-agnostic "reserved"
   feedback palette. This is the system's biggest asset and the foundation everything else
   should lean on.
3. **The docs site doesn't dogfood its own tokens.** `apps/site` runs a *parallel* design
   language on ad-hoc `--color-gel-*` variables and Guardian/Graphik fonts
   (`apps/site/src/app/styles/globals.css:20-39`), with a hero red (`#c80038`) that isn't even
   the Westpac brand red (`--wbc-primary-500: #da1710`). The showroom is painted a different
   colour than the paint it sells.
4. **Responsiveness is resolved in JavaScript, system-wide.** `useBreakpoint()` (Zustand +
   `matchMedia`) plus `resolveResponsiveVariant()` drive size/look variants in 40+ components.
   On the server and first paint the breakpoint is `'initial'`, then re-resolves after mount →
   hydration flicker and a resize re-render storm. Tailwind already does this in pure CSS for free.
5. **Typography is under-tokenised and unequal across brands.** One 11-step ramp, `body` and
   `brand` scales numerically identical (`typography.css`), and **no weight, tracking, or fluid
   tokens**. WBC and STG map *every* weight 100–900 to a single bold font file
   (`brand-fonts.css:45-63`) — so those brands effectively have one usable weight while BOM/BSA
   have three.

---

## 1. Token system & architecture

### What's there (and it's good)
`@westpac/style-config` implements a disciplined **three-tier token pipeline**:

- **Tier 1 — W3C source of truth.** `packages/style-config/src/tokens/w3c/*.json` in the
  [Design Tokens Format](https://www.designtokens.org/) (`$type`/`$value`/`$scopes`), compiled by
  Style Dictionary (`package.json:23` → `utils/transformers/style-dictionary.cjs`).
- **Tier 2 — semantic CSS variables per brand.** Each `theme-*.css` defines primitive ramps
  (`--wbc-primary-50…950`) then maps them to **intent-named semantic tokens**
  (`--surface-primary`, `--text-heading`, `--border-focus`) inside `[data-brand="wbc"]`.
- **Tier 3 — Tailwind theme.** `colors.css:69-166` re-exposes every semantic token as a
  Tailwind v4 `--color-*` via `@theme inline static`, so authors write `bg-surface-primary`,
  `text-text-body`, `border-border-focus`.

This is exactly the layering a mature multi-brand system wants: primitives never leak into
components, brand swaps happen at one attribute (`data-brand`), and Tailwind consumes semantics
not hexes. **Keep this. Everything below is refinement, not replacement.**

### Reserved (brand-agnostic) feedback palette — a real strength
Success / info / warning / danger / system live once at `:root` as `--reserved-*`
(`colors.css:10-65`) and are re-pointed by every brand
(`theme-wbc.css:117-126`). Feedback semantics stay identical across brands — the correct call.
A green means the same thing on Westpac and BankSA.

### The semantic surface is broad and legible
`colors.css` exposes a thorough set: `background`, `surface` (with `hover-`/`active-` interaction
states, `theme-wbc.css:181-192`), `text`, `border`, `data-a…f` for charts, and `pictogram`.
Interaction states as first-class tokens (`--surface-hover-primary`, `--surface-active-primary`)
is above-average maturity.

### Gaps & smells (token layer)

| # | Finding | Evidence |
|---|---------|----------|
| T1 | **Dark tokens absent for all brands** — the biggest gap. | `theme-{wbc,stg,bom,bsa}.css:198-201` empty; `borders.css:33-35` empty `@variant dark` |
| T2 | **No elevation/shadow tokens.** No `--shadow-*`. Depth is ad-hoc per component. | absent from `src/css/shared/*` |
| T3 | **No motion tokens.** One hardcoded utility only. | `utilities.css:8-12` (`300ms cubic-bezier(...)` inline) |
| T4 | **No z-index scale tokens.** Layering is arbitrary (`z-[999]` in `layout.tsx:25`). | `apps/site/src/app/layout.tsx:25` |
| T5 | **Opacity is baked per-brand as hex** (`--wbc-primary-opacity: #da171080`) rather than an opacity scale + `color-mix`. | `theme-wbc.css:34` |
| T6 | **Data-viz palette only 6 series** (`data-a…f`), some series (`sing`, `dance`) exist *only* to feed charts. | `theme-wbc.css:161-178` |
| T7 | **Poetic role names are undocumented.** `pop`, `holler`, `sing`, `dance` are memorable but carry no in-repo usage intent map. | `theme-wbc.css:47-94` |

On T7 — the names are a genuine brand asset (they evoke voice/energy), but a newcomer cannot tell
when to reach for `holler` vs `pop`. That's a documentation gap, not a naming mistake.

---

## 2. Palette & colour taste

- **WBC identity is coherent and confident:** red primary (`--wbc-primary-500: #da1710`) against a
  deep indigo "hero" (`--wbc-hero-500: #1f1c4f`) — a classic, trustworthy financial pairing with
  enough tension to feel current (`theme-wbc.css:23-46`). `text-heading` = hero indigo,
  `text-body` = near-black muted, `text-link` = primary red (`theme-wbc.css:129-135`). Sound.
- **Full 50→950 ramps** per role give real tonal room and support future dark mode without new
  primitives.
- **Focus colour is a deliberate, on-brand choice:** `--border-focus: var(--wbc-holler-300)`
  (violet, `theme-wbc.css:160`) — distinct from primary/hero so focus never blends into a
  primary button. Good accessibility instinct.
- **Watch-out — contrast of interaction states.** Active states step *lighter* on filled buttons
  (`--surface-active-primary: --wbc-primary-200`, `theme-wbc.css:182`) which on `text-mono`
  (white) buttons risks failing 4.5:1 on the active frame. Flagged for Division 2 to verify with a
  contrast pass; not assumed broken.

---

## 3. Typography

Defined in `packages/style-config/src/css/shared/typography.css`.

### Structure
- **One 11-step size ramp**, 3.75rem → 0.875rem, exposed twice as `typography-body-*` and
  `typography-brand-*` — **numerically identical**; the only difference is `font-family`
  (`typography.css:30-95`). Delivered as Tailwind utilities via `@utility typography-body-*`
  / `typography-brand-*` (`:98-108`).
- Three line-heights: `tight 1.2`, `normal 1.4`, `loose 1.428…` (`:12-15`).

### Taste findings
| # | Finding | Evidence |
|---|---------|----------|
| Y1 | **No font-weight tokens.** Weight is set ad-hoc in components; the scale has no `--font-weight-*`. | `typography.css` (none) |
| Y2 | **No letter-spacing / tracking tokens.** Display sizes (60px) get body tracking — large type reads loose. | `typography.css` (none) |
| Y3 | **No fluid/`clamp()` type.** 11 fixed steps only; responsive size = swapping utilities via the JS breakpoint system (§5). | `typography.css` |
| Y4 | **`body` and `brand` ramps duplicated.** Two names, one scale — invites drift if only one is edited. | `typography.css:30-95` |
| Y5 | **Loose line-height comment cites Bootstrap `1.428571429`** — a legacy artefact, not a considered rhythm choice. | `typography.css:14-15` |

### Brand font inequality (the sharp edge)
`packages/style-config/src/css/shared/brand-fonts.css`:
- **BOM (Brown Pro):** three real weight files — light/regular/bold (`:1-25`). ✅
- **BSA (Aller):** light + bold (`:27-43`). ✅
- **WBC (Westpac):** a single `Westpac-Bold` file mapped to `font-weight: 100 900` (`:55-63`). ⚠️
- **STG (Dragon Bold):** a single bold file mapped to `100 900` (`:45-53`). ⚠️

So on WBC and STG, *every* weight renders as the same bold cut — there is no light/regular/medium
distinction available to the type scale. That silently flattens hierarchy on two of four brands and
is invisible until you compare them side by side.

---

## 4. Spacing, radius, layout

- **Base spacing unit is 6px** (`--spacing: 0.375rem`, `layout.css:17`; `SPACING_UNIT = 6`,
  `constants/spacing.ts`). Unusual — most systems anchor on 4/8px. It's internally consistent, but
  the Button styles betray friction: a top-of-file comment concedes *"Current GEL design not using
  design tokens in some cases … we need specify numeric values such as `pb-[0.25rem]`"*
  (`packages/ui/src/components/button/button.styles.ts:3-5`). A 6px grid doesn't cleanly express
  common 4px-derived values, so authors drop to arbitrary values.
- **Radius scale is complete and sensible:** 0/3/4/5/6/8/12/16/24/full mapped to
  `--rounded-*`/`--radius-*` (`borders.css:8-48`). Radii are brand-neutral (defined on
  `[data-brand]` generically), which is fine but means brand personality can't flex via corner
  geometry.
- **Breakpoints & containers are coherent:** xsl 576 / sm 768 / md 992 / lg 1200 / xl 1584
  (`layout.css:2-7`, `constants/breakpoints.ts`) with matching container maxes. Solid.
- **Focus ring is tokenised well:** `@utility focus-outline` = 2px solid, 3px offset,
  `--border-focus` (`utilities.css:1-6`). Consistent, visible, on-brand.

---

## 5. Component patterns (`@westpac/ui`)

### Strengths
- **`tailwind-variants` slot model** is applied consistently. `button.styles.ts` is a clean
  exemplar: `slots` + `variants` (`size`, `look`, `soft`, `block`) + `compoundSlots` for
  icon spacing and link underlines (`button.styles.ts:6-130`). Readable, composable, token-driven
  (`bg-surface-primary`, `border-border-hero`).
- **Accessibility baseline is respectable.** `react-aria` `useFocusRing` gates the visible ring
  (`button.component.tsx:34`), decorative icons get `aria-hidden` (`:86,97`), and buttons keep a
  real `<button>`/`type` (`:29,79`). This aligns with the Web Interface Guidelines
  (focus-visible, semantic elements, `aria-hidden` on decorative icons).
- **`forwardRef` + polymorphic `tag`** on Button is the right ergonomics for a library primitive.

### The systemic smell — JS-driven responsiveness
`packages/ui/src/hook/breakpoints.hook.ts` + `utils/breakpoint.util.ts` implement a global
Zustand store that listens to `matchMedia` and exposes `useBreakpoint()`; components then call
`resolveResponsiveVariant(size, breakpoint)` to pick a variant
(`button.component.tsx:36-47`). This pattern appears in **40+ components** (grep:
`useBreakpoint|resolveResponsiveVariant`).

Consequences, measured against `vercel-react-best-practices`:
- **Hydration flicker.** `checkBreakpoint()` returns `'initial'` when `window` is undefined
  (`breakpoints.hook.ts:8-9`) and the store only initialises inside `useEffect`
  (`:57-75,85-88`). SSR and first client paint render the `initial` variant, then swap after mount
  → visible layout shift for any responsive prop (`rendering-hydration-no-flicker`).
- **Resize re-render storm.** Every subscribed component re-renders on breakpoint change because
  they read `breakpoint` from a shared store (`rerender-defer-reads`,
  `rerender-derived-state`).
- **Unnecessary client JS.** Tailwind's `md:`/`lg:` variants do the identical job at zero runtime
  cost and with no hydration gap. The JS layer is re-implementing CSS media queries in React.

This is the single highest-leverage architectural change available — but it's a **Division 2/3
implementation** call; here it's flagged as direction (see `frontend-direction.md §3`).

### Minor
- Button `iconColor` resolution is a `useMemo` with a `switch` (`button.component.tsx:50-76`) —
  fine, but reflects that "look → colour" mapping lives in TS rather than in the variant table.

---

## 6. Multi-brand consistency

| Layer | Consistency | Notes |
|-------|-------------|-------|
| Semantic tokens | **Strong** | Identical token *names* across brands; only values differ. Swap = one `data-brand`. `theme-*.css` |
| Feedback colours | **Strong** | Shared `--reserved-*`. `colors.css:10-65` |
| Radius / spacing | **Strong** | Brand-neutral scales. `borders.css`, `layout.css` |
| Typography weight range | **Weak** | WBC/STG single-weight vs BOM/BSA multi-weight. `brand-fonts.css` |
| Dark mode | **Absent (uniformly)** | Consistently unbuilt across all four. `theme-*.css:198-201` |
| Docs-site dogfooding | **Broken** | Site uses `--color-gel-*`, not brand tokens. `globals.css:20-39` |

Net: the **machine-level** brand system is well-engineered; the **experiential** consistency
(type weight, dark parity, and the site practising what it preaches) is where taste debt sits.

---

## 7. `apps/site` — the documentation website

The showroom for the system, and the place with the most taste debt.

- **Parallel token universe.** `globals.css:11-74` defines `--color-gel-primary: #c80038`,
  `--color-gel-text`, `--color-gel-link`, `--font-gel-serif: 'Guardian'`,
  `--font-gel-sans: 'Graphik'`, and a full `--typography-site-*` ramp — none of which are the
  design system's semantic tokens. The hero even hardcodes `bg-gel-primary`
  (`hero.component.tsx:9`). So the canonical example of "how to build with GEL" is largely built
  *not* with GEL.
- **`#c80038` ≠ brand red.** The site's signature red isn't `--wbc-primary-500` (`#da1710`). Two
  different "Westpac reds" in one repo.
- **Dead/duplicated CSS.**
  - `@utility typography-site-*` reads `--typography-body-size-*`, **not** the
    `--typography-site-size-*` it just defined (`globals.css:167-171` vs `:41-73`) — the site ramp
    is defined but unused (happens to match, so no visual bug, but it's confusing dead code).
  - `--typography-site-line-height-1` is declared twice (`globals.css:42-43`).
  - Every brand `@font-face` is **re-declared** in `globals.css:103-165`, duplicating
    `brand-fonts.css` → two places to keep in sync.
- **Light-only, fixed brand.** Chrome pins `data-brand="wbc"` (`(home)/page.tsx:28`,
  `articles/[article]/layout.tsx:7`, `access-denied/page.tsx:7`); `data-theme` is never set. The
  brand-aware section uses dynamic `data-brand` correctly
  (`design-system/[brand]/layout.tsx:31`), proving the pattern works — the chrome just doesn't use it.
- **Mixed styling registers in the hero.** `hero.component.tsx:37-47` combines a system token
  (`text-text-mono`) with a site token (`font-gel-serif`) and arbitrary values
  (`text-[1.125rem] leading-[1.33]`) in one element — three vocabularies for one paragraph.
- **Copy is competent but templated.** The hero paragraph
  (`hero.component.tsx:44-46`) is accurate and on-message but reads like generic design-system
  boilerplate; per `frontend-design`, the site's own voice is an opportunity (see
  `frontend-direction.md §5`).
- **Credit where due:** data fetching is parallelised (`(home)/page.tsx:13-25`, `Promise.all`),
  matching `vercel-react-best-practices` `async-parallel`. A `vision-filter` accessibility
  simulator ships in `apps/site/src/components/vision-filter` — a thoughtful inclusion.

---

## 8. Accessibility & Web Interface Guidelines snapshot

Measured against the Vercel Web Interface Guidelines (fetched fresh via `web-design-guidelines`).

**Passing / good:**
- Focus-visible via `useFocusRing`, not `:focus` (Button) — matches "use `:focus-visible`".
- Visible focus ring token exists and is applied (`focus-outline`).
- Decorative icons `aria-hidden` (Button).
- Semantic `<button>` with explicit `type`.
- `scroll-smooth` + heading anchors present (`layout.tsx:19`).

**Worth a Division 2/3 sweep (flagged, not assumed):**
- **`color-scheme` / `<meta name="theme-color">`** — not set (`layout.tsx`); needed once dark mode
  lands, and helpful now for native control theming.
- **Curly quotes / ellipsis / `nbsp`** — copy uses straight punctuation (e.g. hero paragraph);
  the guidelines call for `"…"`, `…`, and non-breaking spaces in brand/measure strings.
- **`tabular-nums`** — no numeric-column treatment tokenised; relevant for data tables and the
  `data-*` chart palette usage.
- **Reduced motion** — only one motion utility exists and it has no `prefers-reduced-motion`
  guard (`utilities.css:8-12`).

---

## 9. Overall verdict

GEL-next has a **strong engineering spine and a genuine brand voice**, held back by **unfinished
surfaces and a showroom that doesn't dogfood**. The token pipeline, semantic layer, and
`tailwind-variants` component model are the work of people who know what they're doing. The taste
debt is concentrated in four places, in priority order:

1. Finish (or honestly hide) **dark mode**.
2. Make **`apps/site` consume its own semantic tokens**.
3. Give typography **weight/tracking tokens** and equalise **brand font weight ranges**.
4. Retire the **JS breakpoint system** in favour of CSS variants.

Concrete, prioritised recommendations for #1 and #3 live in `token-theme-guidance.md`; #2 and #4
live in `frontend-direction.md`.
