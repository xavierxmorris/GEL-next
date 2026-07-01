# GEL-next — Frontend Direction (Division 1)

A distinctive, non-templated UI direction for `apps/site` and for component-usage patterns across
`@westpac/ui`. Grounded in `frontend-design`, the Vercel **Web Interface Guidelines**
(`web-design-guidelines`), and `vercel-react-best-practices`.

> `impeccable` (the frontend-design command suite in the brief) is not installed here; its
> opinionated-critique role is carried by `frontend-design` + `web-design-guidelines`. Flagged for
> transparency.

This is **direction, not a rewrite.** It tells Divisions 2 & 3 *what good looks like* and *why*,
with the smallest changes that move the needle.

---

## 1. The thesis: the docs site should be the design system, performing

`frontend-design`'s first rule is *ground it in the subject*. The subject here is unusually literal:
**a design system whose entire job is consistency and multi-brand coherence.** The site's hero and
chrome should therefore *be a live demonstration of the system*, not a bespoke micro-site sitting
beside it.

Today it's the opposite. `apps/site` runs a parallel language on `--color-gel-*` and
Guardian/Graphik (`apps/site/src/app/styles/globals.css:20-39`), with a hero red (`#c80038`) that
isn't even the Westpac brand red (`--wbc-primary-500: #da1710`). That's a credibility gap: the
storefront for "single source of truth" is built off-token.

**Direction:** rebuild the site's *chrome* on the semantic tokens it ships
(`bg-background-*`, `text-text-*`, `text-heading`, `surface-*`, `typography-brand-*`), and let the
**brand switcher drive the whole page**, not just the component previews. The one place a bespoke
`gel-*` layer is justified is a thin "editorial" skin for long-form article typography (Guardian
serif) — and even that should be expressed as documented site tokens, not ad-hoc arbitrary values.

### The signature moment (the one thing to be remembered by)
Per `frontend-design`, spend boldness in exactly one place. For a *multi-brand* system that place is
obvious and owned by no competitor: **make brand-morphing the hero.** A single headline and layout
that visibly re-skins — colour, and crucially **typeface** (Westpac → Dragon Bold → Brown Pro →
Aller) — as the brand changes, driven by the real `data-brand` attribute and real tokens. It proves
the system's core promise in one gesture, uses the subject's own materials (the four brand fonts
already loaded in `brand-fonts.css`), and is impossible to mistake for a generic design-system
template. Keep everything around it quiet so the morph is the star.

**Avoid the AI defaults** `frontend-design` calls out: no cream-and-terracotta serif, no
single-acid-accent-on-near-black, no hairline-broadsheet. GEL already has a distinctive asset — the
indigo/red WBC pairing and the four brand voices. Use *that*.

---

## 2. Fix the site's token & CSS hygiene (small, high-signal)

These are precise, low-risk corrections (Division 2/3 to implement) that make the site coherent:

1. **Retire `--color-gel-primary: #c80038`** in favour of the brand token, or — if an editorial
   accent distinct from product UI is intended — rename it `--color-site-editorial-*` and
   **document that it is deliberately not a brand token**. Two unlabelled "Westpac reds" is the
   worst outcome. (`globals.css:21`)
2. **Delete the dead `typography-site-*` indirection.** The utility reads `--typography-body-size-*`,
   not the `--typography-site-size-*` it defines (`globals.css:167-171` vs `:41-73`). Either wire it
   to the site ramp or remove the unused ramp — right now it's confusing dead code.
3. **De-duplicate `@font-face`.** Brand fonts are declared in both `brand-fonts.css` and
   `globals.css:103-165`. Import the package's font CSS once; don't maintain two copies.
4. **Remove the doubled declaration** `--typography-site-line-height-1` (`globals.css:42-43`).
5. **Stop mixing three vocabularies in one element.** The hero paragraph combines a system token,
   a site token, and arbitrary values in one `className` (`hero.component.tsx:37-47`). Pick the
   system utility (`typography-brand-*` / `typography-body-*`) and a documented site font var.

None of these change rendered output materially; all of them make the reference implementation
trustworthy.

---

## 3. Kill the JS breakpoint engine — let CSS be responsive

The highest-impact frontend change in the whole stack. `useBreakpoint()` (Zustand + `matchMedia`,
`packages/ui/src/hook/breakpoints.hook.ts`) + `resolveResponsiveVariant()`
(`utils/breakpoint.util.ts`) resolve responsive variants **in JavaScript** across **40+ components**
(e.g. `button.component.tsx:36-47`).

Measured against `vercel-react-best-practices`:
- **Hydration flicker** — SSR/first paint render the `'initial'` variant
  (`breakpoints.hook.ts:8-9,85-88`), then swap post-mount (`rendering-hydration-no-flicker`).
- **Resize re-render storm** — shared-store subscribers all re-render on breakpoint change
  (`rerender-defer-reads`, `rerender-derived-state`).
- **Dead-weight client JS** re-implementing CSS media queries.

**Direction:** move responsiveness to CSS. `tailwind-variants` supports `responsiveVariants`, so a
prop like `size={{ initial: 'medium', md: 'large' }}` can emit `md:`-prefixed classes and let the
browser resolve it — **zero JS, zero hydration gap, SSR-correct.** Keep `useBreakpoint()` only for
the rare cases that genuinely need the value in JS (e.g. conditional rendering of entirely different
trees), and there prefer a CSS/container-query approach first.

This is a cross-cutting refactor and squarely a **Division 2/3** deliverable; Division 1's role is
to set the target: **CSS-first responsive variants, JS breakpoints as the documented exception.**

---

## 4. Component-usage patterns to standardise (per Web Interface Guidelines)

`@westpac/ui` has a good a11y baseline (`useFocusRing`, `aria-hidden` icons, semantic
`<button>`; `button.component.tsx`). Codify these into **usage guidance** so consumers keep the bar:

**Accessibility & semantics**
- Icon-only controls **must** pass `aria-label` (guideline: icon buttons need a label). Document it
  on `Button`/`Icon` usage; consider a dev-time warning when a `Button` has an icon and no children
  and no `aria-label`.
- Actions are `<button>`, navigation is `<a>`/`<Link>` — Button already supports polymorphic `tag`
  (`button.component.tsx:21`); make "use `tag`/`Link` for navigation" an explicit rule, never a
  `div`+`onClick`.
- Async UI (toasts, inline validation) needs `aria-live="polite"`. Audit `Alert`, form
  `error-message`, and the `sticky-footer` patterns.
- Every form control pairs with a real `<label>` sharing one hit target; the `field`/`label`/`hint`
  components exist for this — direct consumers to compose them, not raw inputs.

**Focus & motion**
- Never `outline-none` without a `focus-visible` replacement. The `soft/false` Button state applies
  `outline-none` while relying on `useFocusRing` for the visible state (`button.styles.ts:60-63`) —
  document that the two are a *pair* and must not be separated.
- Any component animation must ship a `prefers-reduced-motion` variant. Tokenise motion first
  (see `token-theme-guidance.md P1-2`), then apply it with a reduced-motion guard.
- Animate `transform`/`opacity` only; never `transition: all`. The one motion utility transitions
  `background` explicitly (`utilities.css:8-9`) — good; keep that discipline as components grow.

**Content & typography (guideline "Typography" + `frontend-design` on copy)**
- Use `…` not `...`, curly quotes, and non-breaking spaces in brand strings and measures. Bake this
  into MDX/authoring lint for `apps/site/src/content`.
- Loading/empty states end with `…` ("Loading…", "Saving…") and empty states are an *invitation to
  act*, not blank UI.
- `tabular-nums` for any numeric column or comparison (tables, the `data-*` chart usage).
- Truncation-safe containers: `min-w-0` on flex children, `truncate`/`line-clamp-*` on
  user/content-driven text — call this out for `flexi-cell`, `table`, and article tiles.

**Performance (Vercel React rules) — consumer-facing guidance**
- Import components **directly**, not through a barrel, in app code (`bundle-barrel-imports`); note
  which entry points are optimised in the usage docs.
- Heavy, below-the-fold widgets (`date-picker`, `multi-select`, `modal`, code viewers) → lazy via
  `next/dynamic` (`bundle-dynamic-imports`).
- Reflect stateful UI (filters, tabs, expanded panels) in the **URL**, not just `useState`
  (`Navigation & State`): a direct win for a docs site where deep-linking a component tab matters.
- Images need explicit `width`/`height`; below-fold `loading="lazy"`, above-fold `priority`
  (CLS + `Images` rules). Audit `logos`, `country-flags`, `pictogram`, article imagery.

---

## 5. Voice & copy direction

`frontend-design`: *words are design material.* The hero paragraph
(`hero.component.tsx:44-46`) is accurate but reads like generic design-system boilerplate ("single
source of truth… consistent, coherent customer experiences…"). Direction:

- **Lead with the promise the site can prove on screen:** one system, four brands, one line of
  code. Then *demonstrate it* with the brand-morph signature (§1) rather than asserting it in prose.
- **Second person, active voice, specific labels:** buttons say exactly what happens ("Copy token",
  "View in Storybook"), and the same verb carries through to the resulting toast — the guideline's
  cohesion rule. Avoid "Continue"/"Submit" placeholders.
- **Treat empty/error states as direction, in the interface's voice** — e.g. a component page with
  no examples yet should invite ("No examples yet — add one in the CMS"), not show broken UI.
- Keep register conversational and tuned to a *developer + designer* audience: plain verbs, sentence
  case, no filler.

---

## 6. A quality floor to hold (build to it without announcing it)

Per `frontend-design`, ship these as non-negotiable baseline — they should already be true and stay
true through any Division 2/3 work:

- Responsive to mobile with **no hydration flicker** (follows directly from §3).
- **Visible keyboard focus** on every interactive element (already tokenised — protect it).
- **`prefers-reduced-motion` respected** everywhere motion is added.
- `color-scheme` + `<meta name="theme-color">` set once dark mode lands
  (`token-theme-guidance.md P0-1`).
- Layout via flex/grid, not JS measurement; no unwanted horizontal scroll; safe-area insets on any
  full-bleed header/footer (`sticky-header`, `sticky-footer`, `footer`).

---

## 7. What Divisions 2 & 3 should pick up from this

| Item | Owner | Source of truth |
|------|-------|-----------------|
| Rebuild site chrome on semantic tokens; brand-morph hero | Site/frontend division | §1, §2 |
| Retire JS breakpoints → CSS `responsiveVariants` | Component division | §3 |
| a11y usage rules (aria-label, live regions, focus pairing) | Component division | §4 |
| MDX copy lint (typographic punctuation) | Site division | §4, §5 |
| Dark tokens + `color-scheme`/`theme-color` | Token division | `token-theme-guidance.md` P0 |

Division 1's position: **the engineering is strong; the taste debt is finishable.** Make the
showroom sell the paint, let CSS do the responsive work, finish dark mode, and give typography the
weight it's missing — and GEL-next reads as a system built by a team at the top of its field, which
the token architecture already proves it is.
