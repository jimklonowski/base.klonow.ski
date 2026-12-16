# base.klonow.ski

The Nuxt layer every app on `*.klonow.ski` extends: the terminal theme, the fonts, the shell
components, the Cloudflare Workers setup and the lint rules. It is a package, `@klonowski/base`,
that each app installs from this repository at a release tag. It is never deployed by itself.

## Using it in an app

Install it at a tag (no npm registry involved; pnpm fetches it from GitHub):

```json
"dependencies": {
  "@klonowski/base": "github:jimklonowski/base.klonow.ski#2026.12.16",
  "@nuxt/ui": "^4.13.2",
  "tailwindcss": "^4.3.5"
}
```

Extend it in `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  extends: ['@klonowski/base'],
  css: ['~/assets/css/main.css'],
  // Equal to wrangler.jsonc compatibility_date.
  compatibilityDate: '2026-10-01'
})
```

Start `app/assets/css/main.css` with these three lines, in this order. The theme's tokens are
Tailwind `@theme` declarations, which only work in the stylesheet that imports Tailwind, so the
layer cannot add them through its config:

```css
@import "tailwindcss";
@import "@nuxt/ui";
@import "@klonowski/base/theme.css";
```

Wrap the app in `<SuiteApp>` in `app/app.vue`:

```vue
<template>
  <SuiteApp>
    <NuxtPage />
  </SuiteApp>
</template>
```

Copy the `overrides` from this repository's `pnpm-workspace.yaml` into the app's: pnpm applies
overrides from the project being installed only, so they are not inherited.

[portal.klonow.ski](https://github.com/jimklonowski/portal.klonow.ski) is the smallest complete
example.

## What an app gets

Everything here behaves as if it were in the app, and the app wins wherever the two disagree.

| From | What |
| --- | --- |
| `nuxt.config.ts` | Nuxt UI, ESLint and VueUse modules; fonts; bundled icons; the `cloudflare_module` preset; the dev server's host and TLS from the environment; lint style |
| `app/app.config.ts` | Nuxt UI overrides for the terminal look (fields, menus, modals, slideovers, notices, toasts, tooltips, sliders, tables), and `suite.accent` |
| `app/assets/css/theme.css` | Color tokens, type ramp, `.tui-label`, `.tui-btn`, `.tui-btn-accent`, `.num-display`, `.glow-dot`, the `tap` and `scrollbar-none` utilities |
| `app/components` | `SuiteApp`, `SuiteHeader`, `SuiteFooter`, `SuiteWordmark`, `SuiteModeToggle`, `SuiteSwitcher`, `TuiHeader`, `TuiTabs` |
| `app/composables` | `useSuiteTheme()` |
| `shared/utils` | `SUITE_DOMAIN`, `SUITE_URL`, `suiteHost()`, `suiteUrl()`, the theme presets |
| `app/error.vue` | The error page, unless the app has its own |
| `public/` | Departure Mono |

## Theme

Two choices make the colors of a page.

- **Accent** belongs to the app, set in its `app/app.config.ts`:
  `export default defineAppConfig({ suite: { accent: 'ice' } })`. The accents are `phosphor`
  (green, the default) and `ice` (blue).
- **Mode** belongs to the reader: `dark` (the terminal) or `paper`. It is kept in the
  `suite-mode` cookie for the whole domain, so a choice made in one app holds in all of them.

`<SuiteApp>` puts both on `<html data-accent data-mode>` and the CSS does the rest: every color
is a `--color-*` token, and `themes.css` redefines the tokens for each accent in each mode.
`data-accent` also works on any element inside a page, which is how a portal card wears its
app's colors.

The presets are data in `shared/utils/themePresets.ts`. To add an accent: add it there, run
`pnpm theme:css`, and `pnpm check` holds every preset to its contrast floor.

## Working on it

| Command | Does |
| --- | --- |
| `pnpm install` | Installs dependencies |
| `pnpm check` | Lint, typecheck and tests |
| `pnpm theme:css` | Regenerates `app/assets/css/themes.css` after editing the presets |

There is no page to run here. To see a change, link this folder into an app that sits beside it:

```sh
# in the app
pnpm link ../base.klonow.ski
pnpm dev
```

The link is one `overrides` line that pnpm adds to the app's `pnpm-workspace.yaml`. Do not commit
it: delete the line and run `pnpm install` to go back to the released package.

## Releasing

Git flow, with the version as the release name. The tag is what apps install.

```sh
git flow release start 0.2.0
# set "version" in package.json to 0.2.0, commit
git flow release finish 0.2.0
git push origin master develop --tags
```

Then, in each app, change the tag in `package.json`, run `pnpm install`, and deploy. An app keeps
the version it has until that is done, so a release here changes nothing by itself.

Raise the first number when a release needs a change in the apps (a renamed component, a removed
token), and say what in the release notes.
