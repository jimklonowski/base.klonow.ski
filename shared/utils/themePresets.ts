// The suite's color presets: the Phosphor Terminal palette (app/assets/css/theme.css) as data, plus
// the others derived from it. One source for three consumers — app/assets/css/themes.css (the
// generated `[data-accent]` / `[data-mode]` overrides), useSuiteTheme() (the theme-color meta and
// the color-mode flip), and tests/theme.test.mjs (drift against theme.css, contrast gates).
// Plain TS so node can load it. Carried over from jim.klonow.ski's shared/utils/themePresets.ts.
//
// Two choices make a preset. The ACCENT is the app's: each app wears one (app.config.ts
// `suite.accent`), so a reader can tell which app they are in. The MODE is the reader's: the dark
// terminal or the light paper page, kept in a cookie shared by every app on the domain.
//
// Every color in the suite is a `--color-*` token, so a preset is nothing more than new values for
// these tokens; a switch is pure CSS.
import { contrast, hexToOklch, oklchToHex } from './oklch.ts'
import type { Oklch } from './oklch.ts'

export const ACCENT_IDS = ['phosphor', 'ice', 'teal', 'lime', 'amber', 'indigo', 'violet', 'rose'] as const
export type AccentId = (typeof ACCENT_IDS)[number]
export const DEFAULT_ACCENT: AccentId = 'phosphor'

export function isAccentId(v: unknown): v is AccentId {
  return typeof v === 'string' && (ACCENT_IDS as readonly string[]).includes(v)
}

export const MODE_IDS = ['dark', 'paper'] as const
export type ModeId = (typeof MODE_IDS)[number]
export const DEFAULT_MODE: ModeId = 'dark'

export function isModeId(v: unknown): v is ModeId {
  return typeof v === 'string' && (MODE_IDS as readonly string[]).includes(v)
}

/**
 * The tokens a preset sets, grouped as theme.css declares them. An app's own series-identity
 * colors (one chart line told from another) are left out on purpose: they must not move with the
 * theme.
 */
export const TOKEN_KEYS = [
  // Surfaces
  'bg', 'raised', 'inset', 'status', 'nav-active', 'row-hover',
  // Borders
  'line', 'line-soft', 'line-accent', 'line-input', 'line-field', 'line-row',
  // Accent and the status trio
  'accent', 'accent-hover', 'accent-bg', 'accent-bg-hover', 'warn', 'danger', 'ember', 'mark',
  // Range bands
  'band', 'band-outer',
  // Text ramp
  'hi', 'body', 'dim', 'muted', 'faint', 'ghost', 'nav-idle',
  // The sprite's darkest and lightest inks (TICKER's pupils and glints): the page and the text
  // colour on a dark preset, the other way round on a light one — see derive().
  'pupil', 'glint'
] as const
export type TokenKey = (typeof TOKEN_KEYS)[number]
export type Tokens = Record<TokenKey, string>

/** Nuxt UI's `primary` resolves through this scale (app.config.ts: `primary: 'phosphor'`). */
export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export type ScaleStep = (typeof SCALE_STEPS)[number]
export type Scale = Record<ScaleStep, string>

export interface ThemePreset {
  id: string
  /** Terminal-cased name. */
  label: string
  /** One line under the label. */
  blurb: string
  /** A light page. SuiteApp flips the color-mode module to match, for Nuxt UI's own internals. */
  light: boolean
  tokens: Tokens
  scale: Scale
  /** The floating panels' box-shadow (`--panel-shadow`): a glow on a dark page, a drop on paper. */
  shadow: string
}

/** The default. These are copies of theme.css; tests/theme.test.mjs holds them equal. */
const PHOSPHOR: ThemePreset = {
  id: 'phosphor',
  label: 'PHOSPHOR',
  blurb: 'green on near-black',
  light: false,
  shadow: '0 0 12px rgba(0, 0, 0, 0.5)',
  tokens: {
    'bg': '#070a09',
    'raised': '#0d1310',
    'inset': '#0a0f0c',
    'status': '#090d0b',
    'nav-active': '#12211a',
    'row-hover': '#101a15',

    'line': '#1a2620',
    'line-soft': '#16211b',
    'line-accent': '#24382f',
    'line-input': '#1e2d26',
    'line-field': '#33503f',
    'line-row': '#10160f',

    'accent': '#2ce8a4',
    'accent-hover': '#7df0c9',
    'accent-bg': '#0f2418',
    'accent-bg-hover': '#173125',
    'warn': '#e8b34b',
    'danger': '#e86a5e',
    'ember': '#e8834b',
    'mark': '#5d7a6d',

    'band': '#1e3a2e',
    'band-outer': '#152b21',

    'hi': '#e6f2ec',
    'body': '#c7d4cd',
    'dim': '#a7bcb0',
    'muted': '#7a9688',
    'faint': '#62806f',
    'ghost': '#4a6357',
    'nav-idle': '#6b8578',

    'pupil': '#070a09',
    'glint': '#e6f2ec'
  },
  scale: {
    50: '#eafff7',
    100: '#c8ffe9',
    200: '#9bf8d8',
    300: '#7df0c9',
    400: '#2ce8a4',
    500: '#1fce8f',
    600: '#17a674',
    700: '#147f5b',
    800: '#135f46',
    900: '#114d3a',
    950: '#062a1f'
  }
}

/**
 * The accent scale's shape, read off the hand-picked phosphor one: per step, how far the
 * lightness sits from the accent toward white (steps under 400) or toward the 950 floor (over),
 * and the chroma as a share of the accent's. Step 400 is the accent itself.
 */
const SCALE_SHAPE: Record<ScaleStep, [lightness: number, chroma: number]> = {
  50: [1, 0.14],
  100: [0.83, 0.37],
  200: [0.55, 0.58],
  300: [0.32, 0.70],
  400: [0, 1],
  500: [0.126, 0.93],
  600: [0.322, 0.79],
  700: [0.518, 0.62],
  800: [0.688, 0.48],
  900: [0.788, 0.40],
  950: [1, 0.27]
}
const SCALE_TOP_L = 0.982
const SCALE_FLOOR_L = 0.256

/** The 50–950 scale for an accent, in the phosphor scale's shape. */
export function accentScale(accent: string): Scale {
  const a = hexToOklch(accent)
  const scale = {} as Scale
  for (const step of SCALE_STEPS) {
    const [t, c] = SCALE_SHAPE[step]
    const L = step < 400 ? a.L + (SCALE_TOP_L - a.L) * t : a.L - (a.L - SCALE_FLOOR_L) * t
    scale[step] = step === 400 ? accent : oklchToHex({ L, C: a.C * c, h: a.h })
  }
  return scale
}

/** The status trio keeps its own hues in every preset, so a flag reads as a flag whatever the theme. */
const STATUS: readonly TokenKey[] = ['warn', 'danger', 'ember']

/** Tokens that mean "the accent": its hover, the faces behind accent text, and the range bands
 * (inside the range is what the accent stands for). They take the accent's hue. */
const ACCENT_TINTED: readonly TokenKey[] = ['accent-hover', 'accent-bg', 'accent-bg-hover', 'band', 'band-outer']

/** The sprite inks are not derived by hue: they are whichever of the page and text colours is
 * darkest and lightest, assigned at the end of derive(). */
const SPRITE: readonly TokenKey[] = ['pupil', 'glint']

/** Everything else — surfaces, lines, the text ramp, mark — takes the surface hue: the accent's,
 * or a second brand hue when the preset names one. */
const SURFACE_TINTED = TOKEN_KEYS.filter(k => k !== 'accent' && !STATUS.includes(k) && !ACCENT_TINTED.includes(k) && !SPRITE.includes(k))

interface PresetSpec {
  id: string
  label: string
  blurb: string
  accent: string
  /** A second hue for the surfaces, lines and text — a brand pair like EMKAY's purple under its
   * orange. The accent's own when omitted. */
  tint?: string
  /** A light page: phosphor's lightness mirrored, so the near-black page becomes near-white and
   * the text ramp inverts. The accent must then be a DARK color (it is link and label text). */
  light?: boolean
  /** Tokens set by hand instead of derived — the status trio, when the accent lands on one. */
  tokens?: Partial<Tokens>
  /** A hand-picked scale; generated from the accent when omitted. */
  scale?: Scale
  /** The panels' box-shadow; the default's glow when omitted. */
  shadow?: string
}

/** The two surfaces the text ramp was tuned against; derived first so the rest can be held to them. */
const SURFACES: readonly TokenKey[] = ['bg', 'raised']

/**
 * A preset from an accent (and optionally a surface hue). Every tinted phosphor token moves to
 * its new hue at the same perceptual lightness, with its chroma scaled by the new hue's share of
 * the phosphor accent's — so a grey accent gives neutral surfaces and a saturated one tinted
 * ones. Lightness alone does not carry WCAG contrast across hues exactly (a warm grey is a shade
 * dimmer than a cool one at the same OKLCH L), so each token is then lifted until it clears, on
 * both surfaces, the ratio its phosphor original had — the contrast the ramp was tuned for is the
 * invariant, not the number. A light preset mirrors the lightness first (1.12 − L puts the page
 * at 0.98 and `hi` at 0.17) and lifts the other way, darker. Phase B tunes by eye through `tokens`.
 */
function derive(spec: PresetSpec): ThemePreset {
  const light = !!spec.light
  const base = hexToOklch(PHOSPHOR.tokens.accent)
  const hue = { accent: hexToOklch(spec.accent), surface: hexToOklch(spec.tint ?? spec.accent) }
  const mirror = (L: number) => (light ? Math.min(0.985, Math.max(0.1, 1.12 - L)) : L)
  const shift = (key: TokenKey, to: Oklch, lift = 0) => {
    const o = hexToOklch(PHOSPHOR.tokens[key])
    return oklchToHex({ L: mirror(o.L) + (light ? -lift : lift), C: o.C * Math.min(1.3, to.C / base.C), h: to.h })
  }
  const tokens = { ...PHOSPHOR.tokens }
  for (const key of SURFACES) tokens[key] = shift(key, hue.surface)
  const held = (key: TokenKey, to: Oklch) => {
    const clears = (hex: string) => SURFACES.every(s => contrast(hex, tokens[s]) >= contrast(PHOSPHOR.tokens[key], PHOSPHOR.tokens[s]))
    let lift = 0
    let hex = shift(key, to)
    while (!clears(hex) && lift < 0.05) hex = shift(key, to, lift += 0.002)
    return hex
  }
  for (const key of SURFACE_TINTED) if (!SURFACES.includes(key)) tokens[key] = held(key, hue.surface)
  for (const key of ACCENT_TINTED) tokens[key] = held(key, hue.accent)
  tokens.accent = spec.accent
  if (light) {
    // The status trio at a lightness that reads as text on paper, keeping each one's hue and
    // chroma (the phosphor values are tuned for black and sit under 2:1 on white).
    for (const key of STATUS) {
      const o = hexToOklch(PHOSPHOR.tokens[key])
      tokens[key] = oklchToHex({ L: 0.56, C: o.C, h: o.h })
    }
  }
  // A pupil is the darkest thing on the page and a glint the lightest, whichever way up it is.
  tokens.pupil = light ? tokens.hi : tokens.bg
  tokens.glint = light ? tokens.bg : tokens.hi
  Object.assign(tokens, spec.tokens)
  return {
    id: spec.id,
    label: spec.label,
    blurb: spec.blurb,
    light,
    tokens,
    scale: spec.scale ?? accentScale(spec.accent),
    shadow: spec.shadow ?? PHOSPHOR.shadow
  }
}

const PAPER_SHADOW = '0 2px 10px rgba(0, 0, 0, 0.12)'

/** Phosphor on paper. The accent is the dark end of the phosphor scale (its 700 step, 4.9:1 on
 * the page), since on paper the accent is text; the panels cast a drop shadow instead of glowing. */
const PHOSPHOR_PAPER = derive({
  id: 'phosphor-paper',
  label: 'PAPER',
  blurb: 'phosphor on paper',
  light: true,
  accent: PHOSPHOR.scale[700],
  shadow: PAPER_SHADOW
})

/** Ice-blue phosphor on cool black — the VT220 look. Derived, not yet tuned by eye. */
const ICE = derive({
  id: 'ice',
  label: 'ICE',
  blurb: 'ice blue on cool black',
  accent: '#6ec8ff'
})

/** Ice on paper: the same step of the ice scale that phosphor's paper accent is of its own. */
const ICE_PAPER = derive({
  id: 'ice-paper',
  label: 'ICE PAPER',
  blurb: 'ice blue on paper',
  light: true,
  accent: ICE.scale[700],
  shadow: PAPER_SHADOW
})

/** Teal on blue-green black: halfway round from phosphor's green (162 degrees) to ice's blue (238),
 * 38 degrees of hue from each, and as light as both. For vector.klonow.ski. Derived, not yet tuned
 * by eye. */
const TEAL = derive({
  id: 'teal',
  label: 'TEAL',
  blurb: 'teal on blue-green black',
  accent: '#3ae0e8'
})

/** Teal on paper: the same step of the teal scale that phosphor's paper accent is of its own. */
const TEAL_PAPER = derive({
  id: 'teal-paper',
  label: 'TEAL PAPER',
  blurb: 'teal on paper',
  light: true,
  accent: TEAL.scale[700],
  shadow: PAPER_SHADOW
})

/** Lime on olive-black: the yellow-green in the middle of the widest gap left on the wheel, between
 * amber (76 degrees) and phosphor's green (162), about 42 degrees of hue from each and 39 from
 * `warn` (81), so beside a flag it still reads as the accent. A shade lighter than the other
 * accents: a yellow-green that is any darker turns to olive. For lightcraft.klonow.ski. Derived,
 * not yet tuned by eye. */
const LIME = derive({
  id: 'lime',
  label: 'LIME',
  blurb: 'lime on olive-black',
  accent: '#c0e030'
})

/** Lime on paper: a moss green picked by hand, at the dark accent's hue. The scale's 700 step,
 * which the other paper presets take, is too light at this hue to be text on a raised panel
 * (4.1:1; this is 4.5:1 there and 5.1:1 on the page). The surfaces, lines and text keep that step
 * as their hue (`tint`), so the page is the one the step would have made. */
const LIME_PAPER = derive({
  id: 'lime-paper',
  label: 'LIME PAPER',
  blurb: 'moss green on paper',
  light: true,
  accent: '#607200',
  tint: LIME.scale[700],
  shadow: PAPER_SHADOW
})

/**
 * `warn` for the amber presets. The default `warn` is itself an amber (81°, the accent is 76°),
 * so beside an amber accent it would be the same color with a different meaning. It moves round
 * to yellow, keeping its lightness and chroma: clear of the accent on one side as `ember` is on
 * the other. `danger` and `ember` are far enough already and stay as they are.
 */
const AMBER_WARN_HUE = 104
function amberWarn(light: boolean): string {
  const o = hexToOklch(PHOSPHOR.tokens.warn)
  // 0.56 is the lightness derive() gives the status trio on paper.
  return oklchToHex({ L: light ? 0.56 : o.L, C: o.C, h: AMBER_WARN_HUE })
}

/** Amber phosphor on warm black — the other classic tube. Derived, not yet tuned by eye. */
const AMBER = derive({
  id: 'amber',
  label: 'AMBER',
  blurb: 'amber on warm black',
  accent: '#ffb000',
  tokens: { warn: amberWarn(false) }
})

/** Amber on paper: the same step of the amber scale that phosphor's paper accent is of its own. */
const AMBER_PAPER = derive({
  id: 'amber-paper',
  label: 'AMBER PAPER',
  blurb: 'amber on paper',
  light: true,
  accent: AMBER.scale[700],
  shadow: PAPER_SHADOW,
  tokens: { warn: amberWarn(true) }
})

/** Indigo on blue-black: between ice's blue and violet, 40 degrees of hue from each. As light as
 * the other accents, and as saturated as a blue-violet that light can be on a screen. Derived, not
 * yet tuned by eye. */
const INDIGO = derive({
  id: 'indigo',
  label: 'INDIGO',
  blurb: 'indigo on blue-black',
  accent: '#9ba9ff'
})

/** Indigo on paper: an ink blue picked by hand, at the dark accent's hue. The scale's 700 step,
 * which the other paper presets take, has a third of this chroma and read as slate: on a page of
 * blue-greys the accent could not be told from the text. The surfaces, lines and text keep that
 * step as their hue (`tint`), so the page stays as quiet as it was and only what means "the
 * accent" (it, its hover, the fills behind it, the bands) takes the color. */
const INDIGO_PAPER = derive({
  id: 'indigo-paper',
  label: 'INDIGO PAPER',
  blurb: 'ink blue on paper',
  light: true,
  accent: '#484dbb',
  tint: INDIGO.scale[700],
  shadow: PAPER_SHADOW
})

/** Violet on plum-black: the purple side of indigo, clear of `danger`'s red on its far side.
 * Derived, not yet tuned by eye. */
const VIOLET = derive({
  id: 'violet',
  label: 'VIOLET',
  blurb: 'violet on plum-black',
  accent: '#cd93ff'
})

/** Violet on paper: the same step of the violet scale that phosphor's paper accent is of its own. */
const VIOLET_PAPER = derive({
  id: 'violet-paper',
  label: 'VIOLET PAPER',
  blurb: 'violet on paper',
  light: true,
  accent: VIOLET.scale[700],
  shadow: PAPER_SHADOW
})

/** The surface hue under rose: a warm sepia, so its pages are brown-black and cream. */
const ROSE_TINT = '#d5b993'

/** Rose on brown-black: rubric red, the ink of old register headings, for family.klonow.ski. The
 * one accent with a second hue under it (`tint`): rose surfaces would be pink, and the page is
 * meant to read as old paper. At 5 degrees it is clear of `danger` (28) by more than the 18 the
 * tests ask for. Derived, not yet tuned by eye. */
const ROSE = derive({
  id: 'rose',
  label: 'ROSE',
  blurb: 'rose on brown-black',
  accent: '#fc9eb4',
  tint: ROSE_TINT
})

/** Rose on paper: a wine red picked by hand. The scale's 700 step, which the other paper presets
 * take, has lost too much chroma at this hue and reads as a dusty mauve. */
const ROSE_PAPER = derive({
  id: 'rose-paper',
  label: 'ROSE PAPER',
  blurb: 'wine red on cream paper',
  light: true,
  accent: '#90314e',
  tint: ROSE_TINT,
  shadow: PAPER_SHADOW
})

/** Every preset, by the two choices that make it. A new accent is a new row here (and in
 * ACCENT_IDS), then `pnpm theme:css`. */
export const PRESETS: Record<AccentId, Record<ModeId, ThemePreset>> = {
  phosphor: { dark: PHOSPHOR, paper: PHOSPHOR_PAPER },
  ice: { dark: ICE, paper: ICE_PAPER },
  teal: { dark: TEAL, paper: TEAL_PAPER },
  lime: { dark: LIME, paper: LIME_PAPER },
  amber: { dark: AMBER, paper: AMBER_PAPER },
  indigo: { dark: INDIGO, paper: INDIGO_PAPER },
  violet: { dark: VIOLET, paper: VIOLET_PAPER },
  rose: { dark: ROSE, paper: ROSE_PAPER }
}

/** A preset as declarations: every color token, the accent scale, the panel shadow. */
function themeVars(p: ThemePreset, indent = '  '): string[] {
  return [
    ...TOKEN_KEYS.map(k => `${indent}--color-${k}: ${p.tokens[k]};`),
    ...SCALE_STEPS.map(s => `${indent}--color-phosphor-${s}: ${p.scale[s]};`),
    `${indent}--panel-shadow: ${p.shadow};`
  ]
}

/**
 * The selector one preset answers to. The accent goes on `<html>` (the app's) but may also sit on
 * any element inside the page — the portal sets it on each app's card, which then wears that
 * app's colors. The mode is only ever on `<html>`; a paper selector names both, so it outranks
 * the dark block for the same accent wherever the accent is set.
 */
export function themeSelector(accent: AccentId, mode: ModeId): string {
  return mode === 'paper'
    ? `[data-mode="paper"][data-accent="${accent}"],\n[data-mode="paper"] [data-accent="${accent}"]`
    : `[data-accent="${accent}"]`
}

/** The block for one preset. */
export function themeCss(accent: AccentId, mode: ModeId): string {
  return `${themeSelector(accent, mode)} {\n${themeVars(PRESETS[accent][mode]).join('\n')}\n}\n`
}

/**
 * What a page is printed in: the accent's paper preset on a white sheet, whichever mode is on
 * screen. Browsers drop background colors on paper, so a dark page printed its near-white text on
 * white; the paper text ramp and status colors were tuned as ink on a light page.
 */
export function printPreset(accent: AccentId): ThemePreset {
  const paper = PRESETS[accent].paper
  return { ...paper, tokens: { ...paper.tokens, bg: '#ffffff' } }
}

/**
 * The `@media print` block that closes themes.css. Its selectors name `html` as well as both
 * attributes, so they outrank every screen block above, dark or paper, wherever the accent sits.
 */
export function printCss(): string {
  const blocks = ACCENT_IDS.map(a =>
    `  html[data-mode][data-accent="${a}"],\n  html[data-mode] [data-accent="${a}"] {\n${themeVars(printPreset(a), '    ').join('\n')}\n  }\n`
  )
  return `@media print {\n  html[data-mode] {\n    color-scheme: light;\n  }\n\n${blocks.join('\n')}}\n`
}

/** The color blocks of app/assets/css/themes.css (shared/utils/displayCss.ts adds the rest). The
 * default (phosphor, dark) is in theme.css already, but gets a block here too: a phosphor card
 * inside an ice page has to be able to ask for it. */
export function themesCss(): string {
  const header = [
    '/* GENERATED by scripts/build-themes-css.mjs from shared/utils/themePresets.ts — do not edit.',
    '   Regenerate with `pnpm theme:css`; tests/theme.test.mjs fails while this file is stale.',
    '   Each block overrides the @theme color tokens in theme.css for one accent in one mode; they',
    '   are unlayered, so they outrank Tailwind\'s `:root` and the utilities follow. After them, the',
    '   text size steps (shared/utils/displayScale.ts), and at the foot the print palette: each',
    '   accent\'s paper preset on a white sheet, whatever is on screen. */',
    ''
  ].join('\n')
  return header + ACCENT_IDS.flatMap(a => MODE_IDS.map(m => themeCss(a, m))).join('\n')
}
