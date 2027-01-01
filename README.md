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
| `app/app.config.ts` | Nuxt UI overrides for the terminal look (fields, menus, modals, slideovers, notices, toasts, tooltips, sliders, tables, charts), and `suite.accent` |
| `app/assets/css/theme.css` | Color tokens, type ramp, `.tui-label`, `.tui-btn`, `.tui-btn-accent`, `.tui-chip`, `.tui-chip-fill`, `.tui-row-action`, `.num-display`, `.glow-dot`, `.chart-touch`, the `tap`, `tap-actions` and `scrollbar-none` utilities, the chart colors, the touch and print rules |
| `app/components` | The shell: `SuiteApp`, `SuiteSkipLink`, `SuiteHeader`, `SuiteStatusLine`, `SuiteFooter`, `SuiteWordmark`, `SuiteModeToggle`, `SuiteSizePicker`, `SuiteSwitcher`. The terminal pieces: `TuiHeader`, `TuiTabs`, `TuiToggle`, `TuiPager`, `TuiDataState`, `TapNote` |
| `app/composables` | `useSuiteTheme()`, `useSuiteCard()`, `useSuiteNow()`, `useSuitePoll()` |
| `shared/utils` | `SUITE_DOMAIN`, `SUITE_URL`, `suiteHost()`, `suiteUrl()`, the theme presets, the text size steps, the color math (`oklch.ts`), the `SuiteCard` type, `formatAge()`, `formatMinutes()` |
| `server/worker.ts` | The Worker's entry: the Cloudflare preset's own, plus one correction. A missing build file's 404 goes out as `no-store`, not with the year of `immutable` its path would give it, so a request that lands mid-deploy cannot break the page until a hard reload |
| `app/error.vue` | The error page, unless the app has its own |
| `public/` | Departure Mono |
| `@klonowski/base/card` | The link-preview picture, for a script of the app's (see Link previews) |

## The page's bars

`SuiteHeader`, `SuiteStatusLine` and `SuiteFooter` are the bars every app has, so they match
and line up. Each is the bar itself; what goes in it is the app's.

```vue
<SuiteHeader name="weather" :nav="sections">
  <template #logo><AppLogo class="size-6" /></template>
  <LocationSearch />                                   <!-- the field in the middle -->
  <template #actions><SettingsPanel /></template>
</SuiteHeader>
```

The header carries the dots back to the portal, the wordmark, the reader's text size and
DARK | PAPER. `nav` is the app's sections: a strip of links under the bar, or with `nav-inline`
in the bar itself from 1280px up (they drop to a row of their own below that). An item may set
`match` (the path prefix that lights it, when that is not its `to`).

The bars are as wide as `--ui-container` (120rem). An app whose pages run the full width of the
window sets `--ui-container: 100%` in its stylesheet, under the selector `:root, .dark,
[data-accent]`.

`SuiteSkipLink` goes first in the layout, before the header: a keyboard reader's way past the
bar to the page. It is out of sight until the Tab key lands on it, and points at `#main` (or
the id given as `target`), which the layout puts on its `<main>`:

```vue
<SuiteSkipLink />
<SuiteHeader name="weather" />
<main id="main"><slot /></main>
```

## Theme

Two choices make the colors of a page, and a third its text size.

- **Accent** belongs to the app, set in its `app/app.config.ts`:
  `export default defineAppConfig({ suite: { accent: 'ice' } })`. The accents are `phosphor`
  (green, the default), `ice` (blue), `teal`, `lime`, `amber`, `indigo`, `violet` and `rose`
  (rubric red on sepia-tinted surfaces).
- **Mode** belongs to the reader: `dark` (the terminal) or `paper`. It is kept in the
  `suite-mode` cookie for the whole domain, so a choice made in one app holds in all of them.
- **Size** belongs to the reader too: `s`, `m` (as designed), `l` or `xl`, chosen with the `Aa`
  button in `SuiteHeader` and kept the same way in `suite-scale`. Every font size is a `text-*`
  token of the type ramp, each a multiple of `--type-scale`, so set type with those and never
  with a pixel size: a literal is a size the reader cannot change.

`<SuiteApp>` puts all three on `<html data-accent data-mode data-scale>` and the CSS does the
rest: every color is a `--color-*` token, and `themes.css` redefines the tokens for each accent
in each mode. A printed page is always the accent's paper preset on a white sheet, without the
bars.
`data-accent` also works on any element inside a page, which is how a portal card wears its
app's colors.

The presets are data in `shared/utils/themePresets.ts`. To add an accent: add it there, run
`pnpm theme:css`, and `pnpm check` holds every preset to its contrast floor.

## The page's clock

`useSuiteNow()` is the time in milliseconds, as a ref every caller shares. A page that writes an
age ("9 min ago") or marks "now" counts from it:

```ts
const now = useSuiteNow()
const age = computed(() => now.value - fetchedAt)
```

The server stamps it as it renders and the client keeps that value through hydration, so both
write the same thing; after that it is the browser's time and ticks every 30 seconds. VueUse's
`useNow` is not a substitute: it starts from the browser's time, which the server did not have.

Two functions in `shared/utils/time.ts` write what is counted from it, the same way in every
app. Neither needs a time zone, so they are safe in a server render:

| Function | Writes |
| --- | --- |
| `formatAge(at, now)` | How long ago, both in milliseconds: `now`, `14m`, `3h`, `2d` |
| `formatMinutes(minutes)` | A wait or a span: `45m`, `2h 14m`, `2d 3h` |

```vue
<span>updated {{ formatAge(fetchedAt, now) }}</span>
```

A time of day or a date is the app's to write: it depends on whose time zone and which clock
(12 or 24 hours) the page is in.

## Asking again

`useSuitePoll(run, intervalMs)` repeats a request while the tab is the one being looked at. A
tab in the background asks for nothing; when the reader comes back it catches up at once if a
turn was missed, and otherwise waits for the next one.

```ts
const { data, refresh } = useFetch('/api/quotes')
useSuitePoll(refresh, 15_000)
```

The first load is the caller's own; this only repeats it, in the browser. Call it in a
component's setup, and in a composable before anything is awaited: it stops with the component.

## Charts

A chart is Nuxt UI's `<UChart>`, which draws with TanStack Charts and renders on the server.
The library is an optional peer of Nuxt UI, so an app that draws a chart installs it:
`pnpm add @tanstack/charts`. The layer gives every chart the terminal look:

- **Axes and grid.** Labels are in the mark color at the micro size, so they follow the
  reader's text size; grid lines and axis lines use the line tokens.
- **Series colors.** A series that names no color is painted from `--ui-chart-1` to
  `--ui-chart-6`: accent, warn, danger, ember, then two grays. A series whose color means
  something names its token (`stroke: 'var(--color-warn)'`). An app with series colors of its
  own restates the list in its stylesheet, under the selector `:root, .dark, [data-accent]`.
- **Tooltip.** The tooltip's container is transparent and unpadded. The chart's `#tooltip`
  slot paints the panel, so the panel is as wide as its rows:

  ```vue
  <UChart :definition="definition" :height="240" :ui="{ root: 'chart-touch' }">
    <template #tooltip="{ points }">
      <div class="border border-line-accent bg-raised px-2.5 py-1.5 text-meta text-body shadow-(--panel-shadow)">
        ...
      </div>
    </template>
  </UChart>
  ```

- **Touch.** `chart-touch` on the chart's root lets a finger scrub along the chart without
  selecting text, and leaves vertical scrolling to the page. The class is not a Tailwind
  utility, so an app whose lint checks class names adds `'^chart-touch$'` to
  `ui.eslint.ignore` in its `nuxt.config.ts`.

## Link previews

A link sent in a message shows a card: a title, a line of description and a picture. Two parts
make one, and an app uses both or neither.

**The tags.** `useSuiteCard()`, called once in `app/app.vue` with a getter that answers the
current route's card:

```ts
const route = useRoute()
useSuiteCard(() => ({
  title: 'Forecast · weather.klonow.ski',
  description: 'The week ahead, hour by hour.',
  image: `/og${route.path === '/' ? '/home' : route.path}.png`
}))
```

It sets the page's title and description, and the `og:` and `twitter:` tags with the picture's
address made absolute. Whether a page may be indexed is the app's own to say.

**The pictures.** PNGs of 1200 by 630 in the app's `public/`, drawn by a script of the app's with
`@klonowski/base/card` and committed. The module gives the frame every app's card shares (the
page color, a hairline, the app's name as the header sets it, a line at the foot) and the tools
to draw the rest: the theme's colors, text set as outlines, and the PNG.

```js
// scripts/make-og.mjs, run as `node scripts/make-og.mjs`
import { CARD_LEFT, openFont, setText, suiteCard, suiteColors, suiteMono, writeCard } from '@klonowski/base/card'

const color = suiteColors('ice')                    // or suiteColors('ice', 'paper')
const body = setText(suiteMono(), 'Forecast', { x: CARD_LEFT, y: 350, size: 88, fill: color('hi') })
const svg = suiteCard({ name: 'weather', color, foot: 'The week ahead', body })
await writeCard(svg, new URL('../public/og/forecast.png', import.meta.url))
```

`body` is any svg: it is drawn over the page color and under the name and the foot. `setText`
refuses a letter its font lacks. Also there: `measure` and `fitSize` (to fit a title to a
column), `openFont` (a font of the app's own), `mix` (CSS's `color-mix(in oklab, ...)`) and
`cssColors` (the `--color-*` tokens of the app's own stylesheet).

The app that draws pictures installs `fontkit` and `sharp` as dev dependencies; they are optional
peers here, so an app without cards carries neither. Run the script again after a release of
this package that changes the app's accent colors: the pictures are files, and do not follow the
theme by themselves.

The module is plain JavaScript and reads the colors back from `themes.css`, because an app runs
it from `node_modules`, where node does not strip types. `tests/card.test.mjs` holds what it
reads equal to the presets.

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

Git flow, with the date as the release name (a letter after it for a second release that day:
`2026.12.16b`). The tag is what apps install.

```sh
git flow release start 2026.12.16
# set "version" in package.json to 2026.12.16, commit
git flow release finish 2026.12.16
git push origin master develop --tags
```

Then, in each app, change the tag in `package.json`, run `pnpm install`, and deploy. An app keeps
the version it has until that is done, so a release here changes nothing by itself.

When a release needs a change in the apps (a renamed component, a removed token), say what in
the release notes.
