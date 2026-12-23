# base.klonow.ski

This repository is `@klonowski/base`, the Nuxt layer that every app on `*.klonow.ski` extends
(README.md has the full picture). It is a package: apps install it from GitHub at a release tag.
Nothing here is deployed.

## What belongs here

Only what more than one app uses: the theme, the shell components, shared config. Anything about
one app stays in that app's repository. The list of apps is the portal's
(`portal.klonow.ski`, `shared/utils/suiteApps.ts`), not this package's.

## Rules for changes

- Every app picks up a change only after a release and a version bump in that app. Renaming or
  removing a component, prop, CSS class or token breaks apps at their next bump: avoid it, or
  call it out as a breaking release.
- Every color is a `--color-*` token. Never write a literal color in a component or class; a
  literal is a color the presets cannot reach.
- Both modes must work: `dark` (the terminal) and `paper` (light). Check both.
- Every font size is a `text-*` token of the type ramp (theme.css), or in CSS a
  `calc(<px> * var(--type-scale))`: the reader's text size (`SuiteSizePicker`) scales them.
  Never a literal pixel size. Check a layout at the largest size (`xl`) as well.
- The default preset exists twice: in `app/assets/css/theme.css` and as data in
  `shared/utils/themePresets.ts`. Change both together. `app/assets/css/themes.css` is generated:
  run `pnpm theme:css`, never edit it.
- Fonts are JetBrains Mono (everything) and Departure Mono (display figures and wordmarks,
  `.num-display` / `font-display`). No rounded corners.
- Files in `shared/utils` and `scripts` are loaded by plain node in tests: relative imports with
  the `.ts` extension, no Nuxt auto-imports.
- `scripts/suite-card.mjs` (`@klonowski/base/card`) is run by apps from `node_modules`, where
  node does not strip types: it stays plain JavaScript and imports no `.ts` file of this package.
  `fontkit` and `sharp` are optional peers, not dependencies.
- No `postinstall` or `prepare` script: pnpm would try to run it inside every app that installs
  this package.

## Commands

- `pnpm check`: lint, typecheck, tests. Run it before calling a change done.
- To see a change rendered, link this folder into an app beside it (`pnpm link ../base.klonow.ski`
  in the app) and run that app. Remove the link line from the app's `pnpm-workspace.yaml` afterwards.

## Git

Git flow: features branch from `develop`, releases are named by date (`2026.12.16`, then
`2026.12.16b`) and the tag is what apps install. Commit, push, tag or release only when asked.
