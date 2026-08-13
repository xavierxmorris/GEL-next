# Design Stack — Division 1: Guidance & Taste

Design-direction and token/theme guidance for **GEL-next** (Westpac Global Experience Language).
This division is **analysis + written guidance** (plus small, illustrative, non-breaking token
snippets) — it does **not** rewrite component source or app pages. Fixes are owned by Divisions 2 & 3.

## Contents

| File | What it is |
|------|------------|
| [`design-audit.md`](./design-audit.md) | Taste/quality audit of the GEL-next design language — tokens, palette, typography, spacing, layout, component patterns, multi-brand consistency. Every claim cites a file. |
| [`token-theme-guidance.md`](./token-theme-guidance.md) | Prioritised (P0/P1/P2) recommendations for `@westpac/style-config`, framed with the `theme-factory` lens (colour+font pairings, semantic coverage, light/dark parity). |
| [`frontend-direction.md`](./frontend-direction.md) | Distinctive, non-templated UI direction for `apps/site` + component-usage patterns, per `frontend-design`, `web-design-guidelines`, and `vercel-react-best-practices`. |
| [`proposals/`](./proposals) | Illustrative, **non-imported**, non-breaking CSS snippets that make the guidance concrete (dark tokens, type weight/tracking, motion/elevation/z-index/opacity). |

## The five highest-impact recommendations

1. **Resolve the dark-mode contradiction.** All four brands ship empty `[data-theme="dark"]{}`
   blocks while the `dark` variant, a `useDarkMode()` hook, and the docs all imply support →
   `dark:` silently resolves to light. Ship real dark tokens (a remap of existing ramps) *or*
   remove the surface area. → `token-theme-guidance.md` P0-1.
2. **Make `apps/site` dogfood its own tokens.** The docs site runs a parallel `--color-gel-*` /
   Guardian+Graphik layer with a hero red that isn't even the brand red. Rebuild the chrome on the
   semantic tokens it ships, and make the brand switcher drive the whole page. →
   `frontend-direction.md` §1–§2.
3. **Retire the JS breakpoint engine.** `useBreakpoint()` + `resolveResponsiveVariant()` resolve
   responsiveness in JS across 40+ components → hydration flicker + resize re-render storms. Move
   to CSS `responsiveVariants`. → `frontend-direction.md` §3.
4. **Give typography weight & tracking tokens, and equalise brand fonts.** One size ramp, no weight
   or tracking tokens, and WBC/STG map every weight to one bold file. → `token-theme-guidance.md`
   P1-1.
5. **Fill the missing token families + document role intent.** Add elevation, motion, z-index, and
   opacity scales; publish an intent map for the evocative role names (`pop`/`holler`/`sing`/`dance`).
   → `token-theme-guidance.md` P1-2 / P1-3.

## Method & grounding

Produced against the installed skills **`frontend-design`**, **`theme-factory`**,
**`canvas-design`**, **`web-design-guidelines`** (Vercel Web Interface Guidelines, fetched fresh),
and **`vercel-react-best-practices`**. Every recommendation is grounded in what those skills
prescribe and in specific repo files.

> The **`impeccable`** command suite named in the brief is **not installed** in this environment.
> Its opinionated-frontend-critique role is covered here by `frontend-design` + `web-design-guidelines`.
> Flagged rather than silently degraded.

Scope respected: the diff for this division is confined to `design-stack/division-1-guidance/`.
