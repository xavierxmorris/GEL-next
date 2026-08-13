# gel-guidance — interactive canvas extension

The interactive companion to the Division 1 (Guidance & Taste) audit. `gel-guidance`
is a Copilot **canvas extension**: a brand- and theme-morphing dashboard that renders
this division's findings as something you can _drive_ rather than read. Switch brand
(`wbc` / `stg` / `bom` / `bsa`) and light/dark theme and the whole surface re-skins its
accent, hero gradient, palette ramps, and brand typeface in place — the "signature
moment" called for in [`../frontend-direction.md`](../frontend-direction.md).

It is a **standalone artifact**. It is not a pnpm workspace package and is not wired
into turbo, eslint, prettier (the `.mjs` sources are excluded — the repo's format glob
matches `*.js`, not `*.mjs`), or any build. Nothing here runs in CI.

## What it shows

Five tabs, all reacting live to the brand/theme switcher:

- **Overview** — the brand-morphing hero, plus P0/P1 counts and deliverable summary.
- **Palette Lab** — the full 50–950 ramps for every role (`primary` / `hero` / `pop` /
  `holler` / `muted`), the shared reserved feedback palette, and a dark-mode preview
  that previews the proposed dark-token remap. Hover a swatch to copy its hex.
- **Recommendations** — the five highest-impact findings as expandable P0/P1 cards
  (problem → direction → evidence).
- **Audit** — the six audited areas with `strong` / `mixed` / `weak` verdict chips.
- **Token Guidance** — the P0 / P1 / P2 recommendations for `@westpac/style-config`.

## Install

Teammates using the Copilot app/CLI can install from the shared gist:

<https://gist.github.com/xavierxmorris/4f283d744717592691e1c63c8d36535a>

Ask Copilot:

1. `Install this canvas extension: https://gist.github.com/xavierxmorris/4f283d744717592691e1c63c8d36535a`
2. `Open the gel-guidance canvas`

Alternatively, copy this folder into the Copilot user extensions directory and reload:

```
~/.copilot/extensions/gel-guidance/
  extension.mjs
  data.mjs
  renderer.mjs
```

Then reload extensions in Copilot and open the `gel-guidance` canvas. (The folder name
must be `gel-guidance` and the entry file must be named `extension.mjs`.)

## Architecture

Three files, no framework and no build step:

| File            | Role                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `extension.mjs` | SDK wiring: `joinSession` + `createCanvas`, the per-instance HTTP server, and the two agent actions. |
| `data.mjs`      | The audit content — brands, ramps, recommendations, audit groups, token guidance, meta.           |
| `renderer.mjs`  | Emits one self-contained HTML document (inline CSS + vanilla client JS).                           |

Runtime shape:

- **Per-instance loopback server.** On `open`, the extension starts a `node:http`
  server bound to `127.0.0.1` on an ephemeral port (port `0`), keyed by `instanceId`
  in a `Map`, and returns its URL to the host. On `onClose` the server is closed and
  the map entry deleted, so ports are never leaked. Routes: `/` (the dashboard HTML),
  `/state.json` (the raw audit data), and `/health`.
- **Data injection.** `renderHtml()` serialises the data to JSON and embeds it in a
  `<script type="application/json">` tag, escaping `<` as `\u003c` so the payload can
  never break out of the script element. The client parses it on load.
- **Rendering.** A tiny vanilla `el(tag, attrs, kids)` DOM helper builds the tree; a
  `state` object (`{ brand, mode, tab }`) plus a `render()` loop and a tab router
  redraw the active panel on every interaction. `applyBrandVars()` maps the selected
  brand/mode onto CSS custom properties, which is what produces the morph. No
  dependencies are loaded in the iframe.
- **Theme.** The chrome uses the documented canvas theme tokens (`--background-color-default`,
  `--text-color-default`, `--font-sans`, …) with fallbacks; the _showcased_ content uses
  the GEL brand hexes so the audit reads in its own colours.

## Agent actions

Two host/agent-facing actions (invoked via the Copilot SDK, not rendered as UI):

### `get_summary`

No input. Returns the Division 1 headline: the top-5 recommendations (each with
`priority`, `title`, `evidence`), the per-area audit verdicts, and pointers to the docs
and PR.

### `get_brand`

Input: `{ "brand": "wbc" | "stg" | "bom" | "bsa" }`. Returns that brand's identity
(name, font, font stack, weight note) and the full 50–950 ramps for every role. An
unknown brand throws `CanvasError('unknown_brand', …)`, which surfaces to the caller as
a structured error rather than a crash.

## Data provenance

Every hex in `data.mjs` is a real primitive lifted from the live theme files at
`packages/style-config/src/css/themes/theme-{wbc,stg,bom,bsa}.css`, and each
recommendation carries a `file:line` evidence pointer back into the repo. Nothing in the
palette is invented — the canvas shows the system as it actually ships.

## Zero dependencies

Node standard library (`node:http`) plus the Copilot SDK (`@github/copilot-sdk`, which
the CLI resolves automatically) — nothing else. No `package.json`, no `node_modules`, no
npm install, no bundler.
