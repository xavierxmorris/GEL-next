# Division 3 — `@westpac/ui` Review + Fixes

Active visual + accessibility review of the GEL component library (`packages/ui`) and its
Storybook, with concrete source-level fixes. Scope was limited to `packages/ui` (plus this
report); no changes to `apps/site` (Division 2) or `packages/style-config` tokens (Division 1).

## Summary

| Item | Value |
|------|-------|
| Target | `packages/ui` Storybook — `http://localhost:6006` |
| Framework | React 18 + Storybook 8 (Vite), Tailwind v4, tailwind-variants, react-aria |
| Brands verified | WBC (navy) + STG (green) |
| Themes | Light only — dark is a disabled/empty future feature (see Out of scope) |
| Method | Playwright screenshots (22 components ×3 brand/theme) + keyboard-focus captures + axe-core 4.11.2 on all 306 Component stories |
| Component-level issues found | 2 |
| Issues fixed | 2 |

## Components reviewed

Button, ButtonGroup, Alert, Badge, Input, InputGroup, Textarea, Checkbox, Radio, Select,
Switch, Selector, Link, Tabs, Accordion, Pagination, Table, List, Breadcrumb, ProgressBar,
Well, Panel, plus the Focus-outline / Typography / Colours foundation stories. axe-core was
additionally run against **every** Component story (306 total).

### What's healthy (no change needed)

- **Focus system is solid.** The token-based `focus-outline` utility (`var(--border-focus)`)
  renders a consistent, clearly visible ring on every interactive component reviewed — button,
  link, input, checkbox, radio, switch, select, pagination, tabs, selector, accordion.
  See `screenshots/focus_*.png` and `screenshots/focus-outline__WBC__light.png`.
- **Brand theming resolves correctly.** WBC vs STG swap palettes as expected via
  `data-brand` — e.g. `screenshots/button__WBC__light.png` vs `screenshots/button__STG__light.png`,
  `alert__WBC__light.png` vs `alert__STG__light.png`.
- **Default/closed component states are axe-clean** apart from harness-only rules
  (`landmark-one-main`, `region`, `page-has-heading-one`), which fire because each story renders
  in isolation with no page `<main>`/`<h1>` — not component defects. These were excluded from
  the analysis.

## Issues found & fixed

### [P1 — Critical] Tabs: broken `aria-controls` + duplicate panel ids

**Rule:** axe-core `aria-valid-attr-value` (critical) on `Tabs` default, justify, color,
vertical, and keep-tab-panel-mounted stories.

**Root cause.** `tabs.component.tsx` renders each panel as
`<TabsTabPanel id={item.key} … />`, but `TabsTabPanel` destructured `id` out of its props and
called react-aria's `useTabPanel({ ...props }, …)` **without forwarding `id`**. react-aria
derives the panel DOM id as `generateId(state, props.id ?? state.selectedKey, 'tabpanel')`;
with `id` dropped it collapsed to `…-tabpanel-null`, while the selected tab's `aria-controls`
(set by `useTab`) pointed at `…-tabpanel-<key>`. Result: the `aria-controls` target didn't
exist. In **keep-mounted** mode every retained panel received the *same* `…-tabpanel-null` id
(duplicate ids), compounding the failure.

**Fix** — forward the key `id` to react-aria
(`packages/ui/src/components/tabs/components/tabs-tab-panel/tabs-tab-panel.component.tsx`):

```diff
- const { tabPanelProps } = useTabPanel({ ...props }, state, ref);
+ const { tabPanelProps } = useTabPanel({ ...props, id }, state, ref);
```

**Before / after (DOM, WBC `Tabs/Default`):**

| | Selected tab `aria-controls` | Panel `id` | Match? |
|---|---|---|---|
| Before | `…-tabpanel-FoR` | `…-tabpanel-null` | ✗ broken reference |
| After | `…-tabpanel-FoR` | `…-tabpanel-FoR` | ✓ |

Keep-mounted panels — before: two panels both `…-tabpanel-null` (duplicate id); after: unique
`…-tabpanel-FoR` (visible) and `…-tabpanel-MaR` (hidden). Post-fix DOM check reports
`tabsWithBadControls: []`.

**Verification:** axe `aria-valid-attr-value` no longer present on any Tabs story; 5/5 Tabs unit
tests pass. Screenshots: `screenshots/tabs__WBC__light.png`, `tabs__STG__light.png`,
`focus_tabs__WBC.png` (change is non-visual — evidence is the DOM/axe above).

> Note: react-aria intentionally sets each panel's `aria-labelledby` to the currently *selected*
> tab (a library behaviour, visible on the hidden keep-mounted panel). This is not an axe
> violation and is out of scope for this fix.

### [P3 — Low risk] Input stories ship inputs with no accessible name

**Rule:** axe-core `label` (critical) on `Input` `Invalid`, `Disabled`, `ReadOnly` stories.

**Analysis.** This is a **story-authoring** gap, not a component bug. `Input` is a low-level
primitive that in real usage is wrapped by `Field` (which associates a `<label>`); the `Default`
story only passes because it sets a `placeholder`. But shipping the library's own Storybook with
form controls that have no accessible name is a poor a11y exemplar and trips axe.

**Fix** — add an `aria-label` to the three bare stories
(`packages/ui/src/components/input/input.stories.tsx`); `aria-label` is already a valid
`InputProps` attribute and is forwarded to the `<input>` via `mergeProps`:

```diff
 export const Invalid: Story = {
-  args: { invalid: true },
+  args: { invalid: true, 'aria-label': 'Invalid input example' },
 };
 export const Disabled: Story = {
-  args: { disabled: true },
+  args: { disabled: true, 'aria-label': 'Disabled input example' },
 };
 export const ReadOnly: Story = {
-  args: { readOnly: true },
+  args: { readOnly: true, 'aria-label': 'Read-only input example' },
 };
```

**Verification:** axe `label` no longer present on any Input story; Input unit tests pass.
Screenshots: `screenshots/input__WBC__light.png`, `input__STG__light.png`, `focus_input__WBC.png`.

## Verification (all green)

- **axe-core** targeted re-scan of the five affected stories — all clean of component-level rules
  (only harness landmark/region/heading noise remains).
- **Unit tests:** `vitest run src/components/tabs src/components/input` → 33 passed (Tabs 5,
  Input 1, InputGroup 27).
- **Lint:** `eslint` on both changed files → clean.
- **Types:** `tsc --noemit` on `packages/ui` → clean.

## Out of scope / deliberately not changed

- **Dark mode.** The `@vueless/storybook-dark-mode` addon is commented out in
  `.storybook/main.ts`, and the `[data-theme="dark"]` token blocks in style-config are
  intentionally empty — dark renders identically to light. This is Division 1 / future work.
- **Opened/interactive states** of dropdown, autocomplete, multi-select, modal and date-picker.
  Their default/closed states are axe-clean; a deep interaction audit was deferred to keep this
  diff small and reviewable.
- **style-config** tokens and its Windows-incompatible `cp -a` build step (Division 1).

## Files changed

| File | Change |
|------|--------|
| `packages/ui/src/components/tabs/components/tabs-tab-panel/tabs-tab-panel.component.tsx` | Forward `id` to `useTabPanel` (fixes broken `aria-controls` + duplicate panel ids) |
| `packages/ui/src/components/input/input.stories.tsx` | Add `aria-label` to Invalid/Disabled/ReadOnly stories |

Screenshots referenced above live in `design-stack/division-3-ui/screenshots/`.
