# Follow-up: cross-platform build scripts (shx)

Some package build scripts used Unix-only shell commands that fail on Windows
(`cp` is not a recognized command). This forced Windows contributors to copy
`src/css` → `dist/css` by hand. The repo already depends on `shx`
(`"shx": "^0.3.4"` in the root `package.json` devDependencies), so the fix is to
use `shx` equivalents.

## Scripts changed

### `packages/style-config/package.json` — `build:css:copy`

| | Script |
| --- | --- |
| Before | `cp -a ./src/css ./dist/` |
| After  | `shx cp -r ./src/css ./dist/` |

- `cp -a` (archive) has no exact `shx`/shelljs flag. `shx cp -r` (recursive) is
  the correct portable equivalent here — the intent is a recursive directory
  copy, not preservation of Unix ownership/permissions/symlinks (irrelevant for
  built CSS assets).
- Same source (`./src/css`) and target (`./dist/`) → produces `./dist/css`,
  identical to the previous behavior. `dist/` already exists at this point in the
  build chain (`pnpm clean && … && pnpm build:ts && pnpm build:css:copy`).

## Scripts reviewed and left unchanged (already cross-platform)

- `packages/ui/package.json` — `build:css` / `build:css:min` already use
  `shx mkdir -p …` plus `cross-env` + `postcss` with `&&` and `>` redirection,
  all of which work on Windows. No change needed.
- All `clean` scripts already use `shx rm -rf dist`.

## Out of scope (not build scripts; cannot be fixed with shx)

- Root `package.json` `nuke:node_modules` / `nuke:dist` / `nuke:next` use
  `find . … -exec rm -rf '{}' \;`. These are Unix-only maintenance/cleanup
  helpers, **not** part of the build pipeline. `shx` has no `find` equivalent, so
  they cannot be trivially ported without adding a new dependency or a Node
  script. Left untouched to keep the diff minimal and focused on build
  correctness. Windows users can use `pnpm -r exec shx rm -rf dist` or delete the
  folders manually if needed.

## Verification (Windows, Node v24, pnpm 10.30.2)

- `pnpm install` — OK (`shx@0.3.4` present).
- `pnpm build --filter=@westpac/style-config` — OK. `build:css:copy` ran
  `shx cp -r ./src/css ./dist/` with no error and **no manual copy step**.
  `packages/style-config/dist/css` populated with 13 files (matches `src/css`:
  `shared/`, `themes/`, `styles.css`).
- `pnpm build` (full) — OK, 2 tasks successful, no regressions.
- `prettier --check packages/style-config/package.json` — clean.
