# Follow-up: `@westpac/ui` library a11y — Button icon-only + opened-state audit

**Scope:** Library-level (`packages/ui`) accessibility fixes. Part A: Button icon-only accessible
name (root cause). Part B: axe-core audit of the **opened/interactive** state of dropdown,
autocomplete, multiselect, modal, date-picker.

**Method:** Storybook (Vite, source) on `http://localhost:6009`. Axe-core 4.x via Playwright
(`files/a11y_audit.py`, `files/a11y_recheck.py`). Each component's story was loaded, opened
(menu/dialog/popover triggered), and scanned. Storybook-iframe artifacts
(`landmark-one-main`, `page-has-heading-one`, `region`) are environmental (no `<main>`/`<h1>` in the
isolated story iframe), **not** component defects, and are filtered out below.

---

## Summary of outcomes

| # | Component (state) | Violation | Impact | Status | Fix |
|---|---|---|---|---|---|
| A | Button — icon-only (×16) | `button-name` | critical | ✅ fixed | pass-through verified + dev warning + docs |
| B1 | Autocomplete — opened | `aria-hidden-focus` | serious | ✅ fixed | clear-button `tabIndex` tied to visibility |
| B2 | Multiselect — trigger | `button-name` | critical | ✅ fixed | forward `aria-label`/`aria-labelledby`, default to `placeholder` |
| B3 | Multiselect — opened | `aria-required-parent` | critical | ✅ fixed | "Select all" moved inside `<ul role=listbox>` as `<li>` |
| B4 | Date-picker — opened (calendar) | `select-name` (×2) | critical | ✅ fixed | `aria-label` on month/year `<select>` |
| — | Multiselect — trigger | `aria-allowed-role` | minor | ⚠ documented | needs input-based combobox refactor (out of scope) |
| — | Date-picker — opened (date field) | `aria-required-attr` (×3) | critical | ⚠ documented | react-aria placeholder spinbuttons (upstream design) |
| — | Dropdown — opened / `--open` | — | — | ✅ clean | no change needed |
| — | Modal — opened | — | — | ✅ clean | no change needed |

All five in-scope violations are resolved and re-verified with zero regressions (no new `list`,
`aria-*`, or role violations introduced).

---

## Part A — Button icon-only accessible name (root cause)

### Problem

When `Button` is used **icon-only** (an `iconBefore`/`iconAfter` and no text children), the icon is
rendered `aria-hidden` (icons carry a default label, but Button intentionally hides them) and the
text `<span>` is empty. Result: the `<button>` has **no accessible name** → axe `button-name`
(critical). Site-level examples were previously patched with `aria-label`, but the library itself
neither enforced nor guided this — the root cause was in `@westpac/ui`.

**Before (DOM):** icon-only button rendered as
`<button …><span aria-hidden="true"><svg …/></span></button>` — no `aria-label`, empty text →
accessible name = "" (16 instances on the Button "Icons" story).

**Before (axe):** `button-name` — critical — ×16 on `components-button--icons`.

### Decision: additive / non-breaking (no API change) ⭐

`aria-label` / `aria-labelledby` **already pass through** to the underlying element via
`{...mergeProps(props, focusProps)}` in `button.component.tsx`. This is proven by react-aria's own
icon-only calendar prev/next buttons, which receive names from `aria-label` and are **not** flagged.
So **no public API change is required**. The chosen approach is:

1. **Keep the pass-through** and lock it in with regression tests (accessible name from `aria-label`
   and from `aria-labelledby`).
2. **Dev-only console warning** — when a Button is icon-only (`hasIcon && !children`) and has **no**
   accessible name (`aria-label` / `aria-labelledby` / `title` all absent), emit a one-time
   `console.warn` guiding the consumer to add `aria-label`. Gated behind
   `process.env.NODE_ENV !== 'production'` and deduped via a module-level `Set`, so it never spams
   and has **zero** runtime/bundle impact in production.
3. **Document** the requirement — JSDoc on `iconBefore`/`iconAfter` and the Button section of
   `components.md`.

**Rejected alternatives (flagged):**
- *Forcing a required `aria-label` prop* — breaking API change; would fail existing consumers'
  builds. Not done.
- *Auto-deriving the name from the icon* (e.g. the icon's default label) — produces meaningless
  names like "Burger"/"ArrowRight" that mislead AT users. Not done.

### After

- **DOM:** `<button aria-label="Menu" …>` (story updated to demonstrate the required pattern).
- **axe:** `button-name` — **0** violations on `components-button--icons`.
- **Dev warning** fires only when an icon-only button is genuinely unnamed; silent when
  `aria-label`/`aria-labelledby`/`title` present, when it has text children, and in production.

### Files
- `components/button/button.utils.ts` — new `warnIfMissingAccessibleName(...)` (dev-only, deduped).
- `components/button/button.component.tsx` — calls the warning; pass-through unchanged.
- `components/button/button.types.ts` — JSDoc on `iconBefore`/`iconAfter`.
- `components/button/button.spec.tsx` — +6 tests (2 accessible-name, 4 dev-warning).
- `components/button/button.stories.tsx` — icon-only examples get `aria-label` + explanatory note.

---

## Part B — opened-state fixes

### B1. Autocomplete — `aria-hidden-focus` (serious)

**Root cause:** react-aria's `ariaHideOutside` sets `aria-hidden="true"` on the clear `<button>`
(a sibling of the input, outside the popover) when the listbox opens. The clear button had a
hard-coded `tabIndex={0}`, so it stayed **focusable while hidden** — the exact
"focusable content inside aria-hidden" pattern axe flags.

- **Before (DOM):** `<button aria-hidden="true" tabindex="0" aria-label="Clear search">…`
- **Fix:** drive `tabIndex` from visibility —
  `tabIndex={state.inputValue !== '' && !state.isOpen ? 0 : -1}`. The clear button is only
  keyboard-focusable when it is actually visible (input has a value and the listbox is closed);
  when react-aria hides it, `tabIndex` is `-1`, so it is never hidden-and-focusable.
- **After (DOM):** `<button aria-hidden="true" tabindex="-1" aria-label="Clear search">…`
- **After (axe):** `aria-hidden-focus` — **0**.
- **File:** `components/autocomplete/autocomplete.component.tsx`.

### B2. Multiselect trigger — `button-name` (critical)

**Root cause:** the trigger is a `<button role="combobox">`. A combobox's accessible name comes from
`aria-label`/`aria-labelledby` (**not** its text contents), and none was supplied → no accessible
name.

- **Fix (additive, non-breaking):** added optional `aria-label` / `aria-labelledby` to
  `MultiSelectProps` and forwarded them through to the trigger `<button>`. When **neither** is
  supplied, the trigger's `aria-label` defaults to the `placeholder`, so the combobox always has a
  name.
- **After (DOM):** `<button role="combobox" aria-label="Select" …>` (defaulted from placeholder).
- **After (axe):** `button-name` — **0**.
- **Files:** `multi-select.types.ts`, `multi-select.component.tsx`,
  `components/multi-select-list-box-trigger/*` (types + component).

### B3. Multiselect opened — `aria-required-parent` (critical)

**Root cause:** `MultiSelectSelectAllOption` rendered a `<div role="option">` as a **sibling** of the
`<ul role="listbox">` (before it), so the `option` had no `listbox`/`group` parent.

- **Fix:** render "Select all" **inside** the `<ul role="listbox">` as its **first child**, and
  change its root element from `<div>` to `<li>` (a bare `<div>` directly inside a `<ul>` would
  itself trip axe `list`). Ref type updated `RefObject<HTMLInputElement>` → `RefObject<HTMLLIElement>`
  and the keyboard handler event type `KeyboardEvent<HTMLDivElement>` → `HTMLLIElement`. All existing
  `selectAllRef.focus()` call-sites remain valid. Visual layout is unchanged (see screenshot).
- **After (DOM):** select-all is `LI[role=option]` whose parent is `UL[role=listbox]`.
- **After (axe):** `aria-required-parent` — **0**, and **no new** `list` violation.
- **Files:** `components/multi-select-list-box/multi-select-list-box.component.tsx`,
  `components/multi-select-list-box/components/multi-select-select-all-option/*`,
  `multi-select.types.ts`, `multi-select.component.tsx`.

### B4. Date-picker calendar — `select-name` (critical ×2)

**Root cause:** the calendar's month and year `<select>` elements had no accessible name.

- **Fix:** `aria-label="Month"` / `aria-label="Year"` on the two `<Select>`s (`Select` spreads
  `...props` to the underlying `<select>`).
- **After (DOM):** `<select aria-label="Month">`, `<select aria-label="Year">`.
- **After (axe):** `select-name` — **0**.
- **File:** `components/date-picker/components/calendar/calendar.component.tsx`.

---

## Documented but not fixed (out of scope, with rationale)

- **Multiselect trigger `aria-allowed-role` (minor):** `role="combobox"` is not strictly allowed on a
  `<button>`. A correct fix requires refactoring the trigger to an input-based combobox pattern,
  which changes semantics and focus behaviour across the component — out of scope for a focused a11y
  pass and higher-risk than the value of resolving a *minor* finding. Flagged for a future dedicated
  change.
- **Date-picker date-field `aria-required-attr` (×3):** the placeholder date segments render as
  `role="spinbutton"` with `aria-valuetext="Empty"` and **no** `aria-valuenow`, produced entirely by
  react-aria's `useDateSegment` for the empty/placeholder state. This is intentional upstream
  react-aria behaviour (a known axe/react-aria disagreement), not a GEL source defect. Fixing it
  would mean hacking react-aria internals. Documented, not changed.

---

## Verification

- **axe re-scan** after every fix — all five in-scope violations gone; Dropdown & Modal remain clean;
  no regressions. Multiselect opened state re-scanned via `a11y_recheck.py` (explicitly opens the
  listbox) — only the documented `aria-allowed-role` (minor) remains.
- **Unit tests:** `pnpm --filter @westpac/ui test` for button, multi-select, autocomplete,
  date-picker → **52 passed / 52** (5 files).
- **Lint:** `pnpm --filter @westpac/ui lint` → clean (0 errors; 1 pre-existing unrelated `no-explicit-any`
  warning in `utils/breakpoint.util.ts`).
- **Types:** `pnpm --filter @westpac/ui check-types` (`tsc --noEmit`) → clean.

## Screenshots (after)

`design-stack/followup-ui-a11y/screenshots/`:
- `button-icons.png` — icon-only buttons (now named via `aria-label`).
- `autocomplete-opened.png` — opened combobox with clear button.
- `multiselect-opened.png` — opened listbox; "Select all" is the first `<li role=option>` inside the
  `<ul role=listbox>` (layout unchanged).
- `datepicker-opened.png` — calendar with named month/year selects.

## Docs updated

- `.agents/skills/consumer/using-westpac-ui/reference/components.md` — Button section: icon-only
  accessible-name requirement + dev-warning note; MultiSelect section: `aria-label`/`aria-labelledby`
  forwarding (defaults to `placeholder`).

## Scope guard

Only `packages/ui/src` (components, types, tests, stories) + this report + the `components.md` doc
sync were touched. No apps, no `style-config` tokens, no build scripts. No breaking API changes —
all additions are backward-compatible.
