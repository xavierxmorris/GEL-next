# GEL-next — Token & Theme Guidance (Division 1)

Concrete, prioritised recommendations for the token/theme layer in `@westpac/style-config`.

Framed with the `theme-factory` lens — **cohesive colour + font pairings, complete semantic
coverage, and light/dark parity** — but adapted to a **multi-brand production design system**
(four brands, W3C source of truth, Tailwind v4). theme-factory optimises a *single* deck's palette;
GEL's job is to keep *four* palettes coherent under one semantic contract. The recommendations
below preserve that contract.

Illustrative, **non-breaking** snippets live in `./proposals/` — they are not imported anywhere and
change no shipped output. They exist to make the guidance concrete.

Priorities: **P0** = correctness/trust, **P1** = quality/coherence, **P2** = polish/future-proofing.

---

## P0-1 — Resolve the dark-mode contradiction (pick one path, this release)

**Problem.** The system advertises dark mode it does not deliver: the `dark` custom-variant is
registered (`css/shared/colors.css:5`), a `useDarkMode()` hook ships (`packages/ui/src/hook/dark-mode.hook.ts`),
docs teach `data-theme="dark"` (`apps/site/.../light-dark-mode/content.mdoc`), yet every brand's
dark block is empty (`css/themes/theme-{wbc,stg,bom,bsa}.css:198-201`) and so is `borders.css:33-35`.
`dark:` utilities therefore compile and resolve to **light values** — worse than a missing feature,
because it looks wired up. This is a trust problem: the first thing a discerning adopter tests is
theme switching.

**Choose one:**

**Path A (recommended) — ship real dark tokens.** The tonal ramps already exist (50→950), so dark
is a *remapping*, not new primitives. Define the dark semantic layer inside the existing empty
selector. See `proposals/dark-mode-tokens.wbc.example.css` for a full, buildable WBC example that:
- inverts surface/background (deep `muted-950/900` grounds, `mono-white` → dark ink text),
- lifts on-brand accents one or two steps for contrast on dark (`primary-400`, `hero-300`),
- keeps `--reserved-*` feedback legible on dark,
- re-points `--border-focus` to a lighter violet (`holler-200`) so focus stays visible.

Do it for **all four brands in lockstep** — partial dark parity is worse than none because it
breaks the "swap one attribute" guarantee.

**Path B — honestly hide it until ready.** If dark can't be finished this release, remove the
surface area so nothing implies support: drop the `@custom-variant dark` registration, gate/remove
`useDarkMode()`, and replace the docs page with a short "Dark mode: coming in a future release"
note (not a tutorial with a disclaimer). Leaving a documented-but-dead feature is the current
state and should not persist.

**Do not** ship the middle ground you have now (registered + documented + empty).

**Also required for either path (pairs with `web-design-guidelines`):**
- Set `color-scheme` on the theming root when dark is active, and a matching
  `<meta name="theme-color">`, so native scrollbars/inputs/controls follow the theme.

---

## P0-2 — Add a dark-parity gate to the token build

Once dark tokens exist, protect them. The build is scripted
(`packages/style-config/package.json:23-27`, Style Dictionary + a CSS transformer). Add a tiny
post-build assertion that **every semantic token defined in a brand's light block also has a dark
value**, failing CI on drift. This is the mechanism that keeps four brands honest over time; without
it, dark parity rots the first time someone adds a token to light only. (Implementation is a
Division 2/3 task — this is the directive.)

---

## P1-1 — Tokenise typography weight & tracking; equalise brand fonts

`css/shared/typography.css` has size and line-height but **no weight and no letter-spacing**, and
two brands can't express weight at all.

1. **Add `--font-weight-*` tokens** (`light/regular/medium/semibold/bold`) and expose them as
   Tailwind theme vars. Components should reference `font-weight-*` semantics, not raw numbers. See
   `proposals/typography-scale-tokens.example.css`.
2. **Add `--tracking-*` tokens** and apply *negative* tracking to display sizes (≥ 2.25rem). At
   60px, default tracking reads loose; tightening ~-0.01 to -0.02em makes headlines feel crafted —
   a `frontend-design` fundamental ("type carries the personality"). Snippet included.
3. **Equalise brand font weight ranges (or document the constraint).** WBC (`Westpac`) and STG
   (`Dragon Bold`) map every weight to one bold file (`css/shared/brand-fonts.css:45-63`), so a
   `--font-weight-light` token would be a *lie* on those brands. Either source the missing weight
   files, or scope weight tokens so WBC/STG degrade predictably (e.g. cap at the available cut) and
   **write that constraint into the token docs** so hierarchy decisions don't silently collapse on
   two brands.
4. **Collapse the duplicated `body`/`brand` ramps.** They are numerically identical
   (`typography.css:30-95`); derive one from the other (or from a shared `--typography-size-*`
   source) so they can't drift.
5. **Optional fluid step (P2):** offer a small set of `clamp()`-based display sizes so hero
   headlines scale without depending on the JS breakpoint system (see `frontend-direction.md §3`).

---

## P1-2 — Fill the missing token families: elevation, motion, z-index, opacity

theme-factory themes are cohesive because *every* visual dimension is decided once. GEL tokenises
colour/type/space/radius well but leaves four dimensions to per-component improvisation.

| Family | Add | Why |
|--------|-----|-----|
| **Elevation** | `--shadow-{0,sm,md,lg,xl}` (brand-tunable tint) | Depth is currently ad-hoc; modals/popovers/dropdowns need one shared ladder. No `--shadow-*` exists today. |
| **Motion** | `--duration-{fast,base,slow}` + `--ease-{standard,emphasized}` | Only one inline utility exists (`utilities.css:8-12`, hardcoded `300ms cubic-bezier`). Tokenise it + add a `prefers-reduced-motion` story. |
| **Z-index** | `--z-{base,dropdown,sticky,overlay,modal,toast}` | Layering is arbitrary (`z-[999]` in `apps/site/.../layout.tsx:25`). A named ladder prevents wars. |
| **Opacity** | `--opacity-{0…100}` + build accents via `color-mix()` | Today opacity accents are baked hexes (`--wbc-primary-opacity: #da171080`, `theme-wbc.css:34`). A scale + `color-mix` derives them from the source colour, so they update automatically. |

See `proposals/motion-elevation-tokens.example.css`. All four are additive and non-breaking.

---

## P1-3 — Document the semantic intent map (especially `pop`/`holler`/`sing`/`dance`)

The role names are a **brand asset** — evocative, voice-driven, distinctly Westpac (not the generic
"primary/secondary/accent"). But intent is undocumented, so authors guess. Ship a short **token
intent table** in `style-config/README.md` (or a `TOKENS.md`) that states, per role, *what it's for
and when to reach for it*, e.g.:

| Role | Intent (author guidance) | Example use |
|------|--------------------------|-------------|
| `primary` | Primary actions & key brand moments | Primary button, active nav |
| `hero` | Large brand surfaces / headings | Hero band, H1/H2 (`--text-heading`) |
| `pop` | High-energy highlight, sparingly | Promo badge, "new" flag |
| `holler` | Attention/emphasis + focus rings | `--border-focus`, callouts |
| `sing` / `dance` | Data-viz series only | Chart series E/F (`--data-e/f-*`) |

(Values above inferred from usage — `theme-wbc.css:160,173-178`; confirm intent with brand owners
before publishing.) Documenting intent is what turns clever names from a liability into a strength.

---

## P1-4 — Verify interaction-state contrast, then tokenise the rule

Filled buttons use *lighter* active fills (`--surface-active-primary: --wbc-primary-200`,
`theme-wbc.css:182`) under white text (`--text-mono`). Per `web-design-guidelines` ("interactive
states increase contrast; hover/active more prominent than rest") active should not *reduce*
legibility. Two directives:
1. Run a contrast pass on hover/active for every filled `look` across all four brands (Division 2).
2. Encode the outcome as a **stated rule** in the intent docs (e.g. "active = one step darker for
   filled, one step lighter for soft") so future brands inherit it rather than re-deciding.

---

## P2-1 — Reserved feedback palette: keep shared, but verify dark + AA

`--reserved-*` (`colors.css:10-65`) is correctly brand-agnostic — keep it. When dark tokens land,
re-check success/info/warning/danger against dark backgrounds (the mid-500s that read on white
often fail on `muted-900`); provide dark-tuned reserved values if needed. This is the one place
where "shared across brands" must also mean "shared across *themes*".

---

## P2-2 — Anchor spacing on a documented rationale

The 6px base (`layout.css:17`, `constants/spacing.ts`) is unusual and already causes authors to
escape to arbitrary values (`button.styles.ts:3-5` self-comment). Don't churn it this release, but:
- Document *why* 6px (it appears to derive from the type/line-height rhythm) so it reads as a choice.
- Provide a short "common values" reference (multiples of the base) so authors stop reaching for
  `pb-[0.25rem]`.
If a future major is on the table, evaluate a 4px base for cleaner interop with the wider ecosystem
— but that's a breaking change and out of scope here.

---

## Theme-factory framing: the four brands as four "themes"

theme-factory judges a theme on **palette cohesion + font pairing + contrast/readability**. Scored
that way, GEL today:

| Brand | Accent pairing | Font | theme-factory read |
|-------|----------------|------|--------------------|
| **wbc** | Red `#da1710` + indigo `#1f1c4f` | Westpac (bold-only) | Cohesive, confident. Weakness: single font weight flattens hierarchy. |
| **stg** | (St.George green ramp) | Dragon Bold (bold-only) | Same single-weight limitation. |
| **bom** | (Bank of Melbourne) | Brown Pro (3 weights) | Best-equipped typographically. |
| **bsa** | (BankSA) | Aller (2 weights) | Good. |

The colour system is theme-factory-grade; the **font pairing dimension is where two brands
under-deliver**. The highest-value "theme" improvement is therefore typographic (P1-1), not
chromatic. That's the theme-factory verdict: the palettes are done, the type pairings are not.

---

## Sequencing

1. **P0-1 / P0-2** — dark mode decision + build gate (trust).
2. **P1-1** — typography weight/tracking + brand font equalisation (biggest quality lift).
3. **P1-2 / P1-3** — missing token families + intent docs (coherence & adoption).
4. **P1-4 / P2** — contrast rule, reserved-on-dark, spacing rationale (polish).

Every P0/P1 item is either additive or a remap of existing ramps — **none require touching
component source**, which keeps them squarely inside Division 1's remit and safe for Divisions 2/3
to implement.
