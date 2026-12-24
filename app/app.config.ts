// Nuxt UI's `outline` fields default to `bg-default`, which is the same near-black as the
// page — so a field only became visible on hover. Giving them the raised surface makes them
// read as wells; the brighter ring comes from --ui-border-accented in theme.css.
const FIELD_OUTLINE = 'text-highlighted bg-raised ring ring-inset ring-accented'

// Every floating panel (modals, menus, popovers, select dropdowns) is the raised surface with
// the accent border. Nuxt UI's default is `bg-default`, the page's own near-black, plus a soft
// ring, so an open menu barely separated from the page behind it.
const PANEL = 'bg-raised border border-line-accent ring-0'

// The .tui-label look (theme.css) spelled out as utilities for component themes. The class itself
// sits in the components layer, so the theme's own utilities outrank it: on form labels Nuxt UI's
// `text-default` won and every label rendered in body color instead of faint.
const TUI_LABEL = 'text-label font-medium tracking-[0.14em] uppercase text-faint'

// Nuxt UI sizes its own text with Tailwind's default scale (`text-sm` is 14px, a size the type
// ramp in theme.css does not have, and larger than the page's 13px body). Titles and descriptions
// inside its components are put back on the ramp with these.
const TITLE = 'text-prose font-medium'
const DESCRIPTION = 'text-small'

// A chart's tooltip container is transparent and unpadded: what a chart puts in its `#tooltip`
// slot paints its own raised panel (`bg-raised border border-line-accent`), so the panel is as
// wide as its rows and no wider.
const CHART_TOOLTIP = 'flex-col items-stretch gap-0 h-auto min-w-0 p-0 bg-transparent border-0 ring-0 shadow-none pointer-events-none'

export default defineAppConfig({
  // The app's accent: one of ACCENT_IDS (shared/utils/themePresets.ts). An app sets its own in
  // its app.config.ts; the reader's dark/paper mode is not set here (useSuiteTheme).
  suite: {
    accent: 'phosphor'
  },
  ui: {
    // `phosphor` is the accent's scale whatever the accent is: every preset redefines its steps.
    colors: {
      primary: 'phosphor',
      secondary: 'indigo',
      warning: 'amber',
      error: 'red',
      neutral: 'mist',
      success: 'phosphor'
    },
    // Notices keep Nuxt UI's tinted variants (their colors are the tokens already); only the
    // density and the type sizes change.
    alert: { slots: { root: 'p-3 gap-2.5', title: TITLE, description: `${DESCRIPTION} opacity-100`, icon: 'size-4 mt-0.5' } },
    // Axis labels and ticks take the root's text color and font: the mark color, in the active
    // preset's tokens. Their size is set in theme.css (`.ts-chart text`), not here: a ramp size
    // next to a text color in one class is dropped by tailwind-merge.
    chart: { slots: { root: 'relative w-full text-mark', tooltip: CHART_TOOLTIP } },
    // The page gutter, tighter than Nuxt UI's. Every band of a page takes it (SuiteHeader,
    // SuiteFooter, the app's own <UContainer>s), so they line up; the width is --ui-container
    // (theme.css).
    container: { base: 'px-3.5 sm:px-5 lg:px-5' },
    contextMenu: { slots: { content: PANEL } },
    // Menus read at 12px across the suite; the md size's text-sm lives in the size variant.
    dropdownMenu: { slots: { content: PANEL }, variants: { size: { md: { item: 'text-small' } } } },
    // Every form label is the uppercase TUI label.
    formField: { slots: { label: TUI_LABEL } },
    input: { variants: { variant: { outline: FIELD_OUTLINE } } },
    // Its options read at 12px, like the other menus.
    inputMenu: {
      slots: { content: PANEL },
      variants: {
        variant: { outline: FIELD_OUTLINE },
        size: { md: { item: 'text-small', empty: 'text-small' }, lg: { item: 'text-small', empty: 'text-small' } }
      }
    },
    inputNumber: { variants: { variant: { outline: FIELD_OUTLINE } } },
    // The modal's ring comes from its `fullscreen: false` variant, which lands after the slot
    // classes, so `ring-0` has to be restated there or the variant's `ring` would win.
    modal: { slots: { content: PANEL, description: DESCRIPTION }, variants: { fullscreen: { false: { content: 'ring-0' } } } },
    popover: { slots: { content: PANEL } },
    select: { slots: { content: PANEL }, variants: { variant: { outline: FIELD_OUTLINE } } },
    selectMenu: { slots: { content: PANEL }, variants: { variant: { outline: FIELD_OUTLINE } } },
    // A slideover is a floating panel too. Its ring and shadow come in at `sm`, so they are
    // turned off there; the accent border is drawn on the edge that faces the page only.
    slideover: {
      slots: { content: 'bg-raised divide-line sm:ring-0 sm:shadow-(--panel-shadow)', title: TITLE, description: DESCRIPTION },
      variants: {
        side: {
          top: { content: 'border-b border-line-accent' },
          right: { content: 'border-l border-line-accent' },
          bottom: { content: 'border-t border-line-accent' },
          left: { content: 'border-r border-line-accent' }
        }
      }
    },
    // Square, like everything else: Nuxt UI rounds the track and the thumb with `rounded-full`,
    // which the theme's zero radius does not reach.
    slider: { slots: { track: 'rounded-none bg-line-accent', range: 'rounded-none', thumb: 'rounded-none' } },
    // Terminal tables: TUI-label headers, compact 12.5px rows, zebra striping on the inset surface.
    table: {
      slots: {
        th: `px-2.5 py-1.5 text-start ${TUI_LABEL} [&:has([role=checkbox])]:pe-0`,
        td: 'px-2.5 py-1.5 text-row text-body whitespace-nowrap [&:has([role=checkbox])]:pe-0',
        tbody: 'divide-y divide-line-soft [&>tr:nth-child(even)]:bg-inset',
        separator: 'bg-line'
      },
      variants: { sticky: { true: { thead: 'bg-inset backdrop-blur-none' } } }
    },
    textarea: { variants: { variant: { outline: FIELD_OUTLINE } } },
    toast: { slots: { root: `${PANEL} p-3 shadow-(--panel-shadow)`, title: `${TITLE} text-hi`, description: DESCRIPTION, icon: 'size-4 mt-0.5' } },
    // Nuxt UI fixes a tooltip at one 24px line and cuts its text with an ellipsis. In a mono face
    // a sentence is wider than a phone, so here it wraps instead, inside the viewport.
    tooltip: {
      slots: {
        content: `${PANEL} h-auto max-w-[min(24rem,calc(100vw-1rem))] text-meta text-body shadow-(--panel-shadow)`,
        text: 'text-clip whitespace-normal'
      }
    }
  }
})
