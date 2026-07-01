# Design Stack — Division 2: `apps/site` Review + Fixes

**Surface reviewed:** `apps/site` only (Next.js 15 documentation site for the Westpac GEL design system).
**Out of scope (owned by Divisions 1 & 3):** `packages/ui`, design tokens, `packages/style-config`.

## Method

- **Environment:** ran the site locally (`apps/site`, `next dev`, http://localhost:3000) after building the
  `@westpac/style-config` and `@westpac/ui` `dist` outputs (the site can't compile without them).
- **Skills:** `ui-screenshots` (visual screenshot loop) and `web-design-reviewer` (inspect → fix → re-verify).
- **Tooling:** Playwright (Chromium) for navigation + screenshots; **axe-core 4.11.2** WCAG 2.0/2.1 A & AA scan
  injected via `page.evaluate` (to bypass the site's `strict-dynamic` CSP); a custom heading/landmark audit.
- **Coverage:** home (`/`), design-system landing (`/design-system/wbc`, `+ stg/bom`), and representative
  component pages (`/components/button`, `/components/alert`) at desktop (1440px) and mobile (390px).

## Summary

| Item | Value |
|------|-------|
| Target | `apps/site` @ http://localhost:3000 |
| Framework / styling | Next.js 15 (App Router), React 19, Tailwind v4 |
| Viewports tested | Desktop 1440px, Mobile 390px |
| Brands checked | wbc, stg, bom |
| Issues found | 4 |
| Issues fixed | 4 |
| Files changed | 4 (`+10 / −7`) |
| Visual regression | **None** — before/after screenshots pixel-identical |
| axe A/AA violations after fixes | **0** across all scanned pages |

The site has a strong baseline: axe found **no colour-contrast violations** anywhere scanned, focus styles use
`focus-visible:focus-outline` consistently, and mobile layouts render cleanly with no overflow/overlap. The issues
found were all **semantic accessibility** defects (document outline + accessible names) plus one **event-listener
leak**, none of which are visible on screen — so all fixes are zero-visual-change.

---

## Issues found & fixed

### [P1 · a11y] Component/pattern doc pages had no `<h1>`, and the page title was hidden

- **Pages:** every component & pattern page under `/design-system/[brand]/…` (dozens of routes share one header).
- **Problem:** the visible page title (e.g. "Buttons") was rendered as
  `<h2 … id="header" aria-hidden tabIndex={-1}>`. Because it was `aria-hidden`, screen-reader users got **no page
  title at all**, and the page had **no `<h1>`**. Worse, the SPA navigation focuses `#header` after each route
  change (`navigation.component.tsx`), so keyboard/AT focus was being moved onto a **hidden** element.
- **Fix:** changed the title to `<h1 … id="header" tabIndex={-1}>` (removed `aria-hidden`; kept `id`, `ref`,
  styles, `tabIndex`). This mirrors the sibling design-system landing header, which already uses a visible
  `<h1 id="header" tabIndex={-1}>`. Every component/pattern page now has exactly one real, announced `<h1>`, and
  the post-navigation focus target is a meaningful heading.
- **File:** `src/app/design-system/[brand]/(client)/[...component]/components/header/header.component.tsx`
- **Verified:** heading audit now reports `h1 count: 1` with text = page title, `aria-hidden: None`; focus lands on
  `<h1>Buttons</h1>` after simulated nav.

### [P1 · a11y] Home page (`/`) had no `<h1>` and the outline started at `<h4>`

- **Problem:** the home page led with the logo hero (an `<svg role="img">`, not a heading), so there was **no
  `<h1>`**, and the first headings on the page were the article tiles rendered as `<h4>` — skipping h1→h3 and
  producing an invalid document outline.
- **Fix (two parts):**
  1. Added a visually-hidden page title `<h1 className="sr-only">Global Experience Language</h1>` as the first
     child of `<main>` (preserves the logo-led hero visual exactly; `sr-only` is already used elsewhere in the
     site).
  2. Bumped the article-tile heading from `<h4>` to `<h2>` (the `title` style slot is pure `className`, so the
     rendering is byte-for-byte identical). The outline is now `h1 → h2`.
- **Files:** `src/app/(home)/page.tsx`, `src/app/(home)/components/article-tile/article-tile.component.tsx`
- **Verified:** home audit now `h1 count: 1` ("Global Experience Language") followed by a clean run of `<h2>`s.

### [P1 · a11y] Icon-only example buttons on the Button page had no accessible name

- **Page:** `/design-system/wbc/components/button` (live "Design" preview).
- **Problem:** axe flagged **5 critical `button-name` violations**. The "Buttons with icons" example rendered five
  **icon-only** buttons — `<Button look="faint" iconBefore={SearchIcon} />` (Search/Play/Pause/Close/Add Circle) —
  with **no text and no `aria-label`**. The icon `<svg>` is `aria-hidden="true"` (correct for decorative icons), so
  each button was left with **no accessible name** — invisible to screen readers and a poor example to ship in the
  design-system docs.
- **Fix:** added a descriptive `aria-label` to each icon-only button in the authored example. This both clears the
  violation and makes the documentation model the correct icon-button pattern for consumers.
- **File:** `src/content/design-system/components/button/design/button-styles/content.mdoc`
- **Verified:** button page re-scan (fully settled) → **0** violations.

### [P2 · bug] Scroll-listener memory leak in the component-page header

- **Problem:** the header's `useLayoutEffect` cleanup called
  `window.addEventListener('scroll', handleScroll)` instead of `removeEventListener`, so a **new scroll listener was
  added on every mount/cleanup** rather than being torn down — a leak that accumulates across SPA navigations. The
  sibling hero header cleans up correctly, so this was also a same-file/consistency defect.
- **Fix:** `return () => window.removeEventListener('scroll', handleScroll);`
- **File:** `src/app/design-system/[brand]/(client)/[...component]/components/header/header.component.tsx`

---

## Verification

- **axe-core 4.11.2 (WCAG 2.0/2.1 A & AA)** — after fixes: **0 violations** on home, `/design-system/wbc`,
  `/design-system/stg`, `/components/button`, `/components/alert`.
- **Heading/landmark audit** — every reviewed page now has **exactly one `<h1>`**, no `aria-hidden` on the title,
  and a valid heading outline.
- **Visual regression** — before/after full-page screenshots (9 shots, desktop + mobile, wbc/stg/bom) are
  **pixel-identical** (verified with a PIL `ImageChops` diff — every image reported `identical`). All fixes are
  semantic only.
- **Keyboard focus** — focus indicators remain clearly visible (`focus-visible` outline); see
  `screenshots/focus-button-page.png`.
- **Static checks** — `eslint` and `tsc --noemit` both pass on the changed files.

## Screenshots

| Screenshot | Notes |
|------------|-------|
| `screenshots/home-desktop.png` | Home (wbc), desktop — unchanged visually; now has an `sr-only` `<h1>`. |
| `screenshots/button-desktop.png` | Button page (wbc), desktop — icon buttons now labelled; visually identical. |
| `screenshots/focus-button-page.png` | Keyboard focus ring visible on the "Page content" nav; title is now a real `<h1>`. |

> Full before/after sets (home / ds-home wbc·stg·bom / button / alert, desktop + mobile) were captured during the
> review and confirmed pixel-identical; only a representative subset is committed here to keep the PR lean.

## Deliberately out of scope / not changed

- **Root cause of the icon-button naming** (the `@westpac/ui` `Button`/`Icon` pairing renders an `aria-hidden` icon
  with no fallback name when used icon-only) lives in `packages/ui` — owned by Divisions 1 & 3. The site-level fix
  here labels the example correctly without touching the library.
- **`packages/style-config` `build:css:copy`** uses the Unix `cp -a`, which fails on Windows. Worked around locally
  during setup; it's a pre-existing cross-platform build-script issue in a package this division doesn't own.
- **Dark mode** is intentionally disabled in the site (explicit `TODO` comments in the layout/header); not touched.
- The thin magenta strip on the design-system hero left edge is intentional brand background art, not a bug.
