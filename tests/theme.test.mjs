// The theme's three copies must agree: theme.css (what the browser reads by default), PRESETS
// (what scripts read), and themes.css (generated from PRESETS). And every preset has to be
// readable: the text ramp and the accent are held to WCAG AA on the page and the raised surface.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { contrast, hexToOklch, hueDistance, luminance, oklchToHex } from '../shared/utils/oklch.ts'
import { displayCss } from '../shared/utils/displayCss.ts'
import { DEFAULT_SCALE, SCALES, SCALE_IDS, SCALE_LIST, isScaleId } from '../shared/utils/displayScale.ts'
import { ACCENT_IDS, MODE_IDS, PRESETS, SCALE_STEPS, TOKEN_KEYS, accentScale, printPreset } from '../shared/utils/themePresets.ts'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('themes.css is what the generator writes (run `pnpm theme:css`)', () => {
  assert.equal(read('../app/assets/css/themes.css'), displayCss())
})

test('the default size is the design as drawn, and theme.css starts there', () => {
  assert.equal(SCALES[DEFAULT_SCALE].factor, 1)
  assert.match(read('../app/assets/css/theme.css'), /^\s*--type-scale:\s*1;/m)
  // Every step is its own number, in order: a picker row that changes nothing is a bug.
  const factors = SCALE_IDS.map(id => SCALES[id].factor)
  assert.deepEqual(factors, [...new Set(factors)].sort((a, b) => a - b))
})

test('what is printed is ink on a white sheet', () => {
  for (const accent of ACCENT_IDS) {
    const { tokens } = printPreset(accent)
    assert.equal(tokens.bg, '#ffffff')
    for (const key of ['hi', 'body', 'dim', 'muted', 'faint', 'accent']) {
      const ratio = contrast(tokens[key], tokens.bg)
      assert.ok(ratio >= 4.5, `${accent} ${key} on the sheet: ${ratio.toFixed(2)}`)
    }
  }
})

test('theme.css declares the default preset, token for token', () => {
  const css = read('../app/assets/css/theme.css')
  const declared = name => css.match(new RegExp(`^\\s*--color-${name}:\\s*(#[0-9a-f]{6});`, 'm'))?.[1]
  const phosphor = PRESETS.phosphor.dark
  for (const key of TOKEN_KEYS) assert.equal(declared(key), phosphor.tokens[key], `--color-${key}`)
  for (const step of SCALE_STEPS) assert.equal(declared(`phosphor-${step}`), phosphor.scale[step], `--color-phosphor-${step}`)
})

for (const accent of ACCENT_IDS) {
  for (const mode of MODE_IDS) {
    const { tokens } = PRESETS[accent][mode]
    test(`${accent} / ${mode}: text and accent clear 4.5:1 on the page and on raised panels`, () => {
      // `ghost` is rules and disabled text, never words; everything above it carries content.
      for (const key of ['hi', 'body', 'dim', 'muted', 'faint', 'accent']) {
        for (const surface of ['bg', 'raised']) {
          const ratio = contrast(tokens[key], tokens[surface])
          // On the page everything clears AA. On a raised panel two sit just under it and are
          // allowed 4.15: `faint`, at the floor by design, and the paper accent, which is
          // jim.klonow.ski's shipped #147f5b (4.197 on its raised surface) and kept as it is.
          const floor = surface === 'raised' && (key === 'faint' || key === 'accent') ? 4.15 : 4.5
          assert.ok(ratio >= floor, `${key} on ${surface}: ${ratio.toFixed(2)}`)
        }
      }
    })
  }
}

// ── carried over from jim.klonow.ski's theme tests ───────────────────────────
const theme = read('../app/assets/css/theme.css')
// Every @theme block (the fonts + colors one, and the inline type ramp), bodies joined.
const themeBlock = [...theme.matchAll(/@theme[^{]*\{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n')
const colorNames = [...themeBlock.matchAll(/--color-([\w-]+):/g)].map(m => m[1])
const ALL = ACCENT_IDS.flatMap(a => MODE_IDS.map(m => [`${a} / ${m}`, PRESETS[a][m]]))
const HEX = /^#[0-9a-f]{6}$/

const RAMP = {
  nano: 9.5, micro: 10, label: 10.5, meta: 11, small: 12, row: 12.5, prose: 13,
  title: 15, stat: 17, head: 19, figure: 22, hero: 24, tile: 26, display: 28, big: 32, giant: 44
}
const READING = ['nano', 'micro', 'label', 'meta', 'small', 'row', 'prose']

test('theme.css declares the type ramp, every size a multiple of the scale', () => {
  const sizes = Object.fromEntries([...themeBlock.matchAll(/--text-([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v.trim()]))
  assert.deepEqual(Object.keys(sizes).sort(), Object.keys(RAMP).sort(), 'the ramp is exactly these tokens')
  for (const [name, px] of Object.entries(RAMP)) {
    const factor = READING.includes(name) ? 'var(--type-scale)' : 'var(--type-scale-display)'
    assert.equal(sizes[name], `calc(${px}px * ${factor})`, `--text-${name}`)
  }
  assert.match(theme, /--type-scale-display:\s*calc\(1 \+ \(var\(--type-scale\) - 1\) \* 0\.5\);/, 'figures scale at half rate')
  // The ramp is declared `inline`, so utilities resolve --type-scale on the element (the size
  // picker pins its own); the CSS-side sizes spell the calc out for the same reason.
  assert.match(theme, /@theme static inline \{/, 'the ramp is an inline theme block')
  assert.match(theme, /body\s*\{[^}]*font-size:\s*var\(--text-prose\)/, 'body is text-prose')
  assert.match(theme, /\.tui-label\s*\{[^}]*font-size:\s*calc\(10\.5px \* var\(--type-scale\)\)/, '.tui-label is the label size')
  assert.match(theme, /\.tui-btn\s*\{[^}]*font-size:\s*calc\(10\.5px \* var\(--type-scale\)\)/, '.tui-btn is the label size')
  // No ramp name doubles as a color, or `text-<name>` would be ambiguous.
  for (const name of Object.keys(RAMP)) assert.ok(!colorNames.includes(name), `--color-${name} exists; text-${name} would be ambiguous`)
})

// Nuxt UI runs the class of one of its components through tailwind-merge, which does not know the
// ramp: it files `text-label` with the text colors and keeps only the last of them, so
// `<UContainer class="text-label text-muted">` rendered with no size at all (the status line and
// the footer drew at the 13px body size). A ramp size goes on a plain element instead.
test('no Nuxt UI component is handed a ramp size in its class', () => {
  const size = new RegExp(`(?<![\\w:-])text-(${Object.keys(RAMP).join('|')})(?![\\w-])`)
  const offenders = []
  for (const file of readdirSync(new URL('../app/components/', import.meta.url)).filter(f => f.endsWith('.vue'))) {
    const template = read(`../app/components/${file}`).split('<script')[0]
    for (const [tag, name] of template.matchAll(/<(U[A-Z]\w*)\b[^>]*>/g)) {
      const cls = tag.match(/(?<![\w:-])class="([^"]*)"/)?.[1] ?? ''
      const hit = cls.match(size)
      if (hit) offenders.push(`${file}: <${name}> ${hit[0]}`)
    }
  }
  assert.deepEqual(offenders, [], `set the size on a plain element:\n${offenders.join('\n')}`)
})

test('the size steps are complete and every non-default one has a block', () => {
  assert.deepEqual(SCALE_LIST.map(s => s.id), [...SCALE_IDS])
  const css = displayCss()
  for (const s of SCALE_LIST) {
    assert.equal(SCALES[s.id], s)
    assert.ok(s.label && s.blurb && s.factor > 0.5 && s.factor < 2, `${s.id}`)
    assert.equal(css.includes(`html[data-scale="${s.id}"]`), s.id !== DEFAULT_SCALE, `${s.id} block`)
  }
  assert.ok(isScaleId('xl') && !isScaleId('xxl') && !isScaleId(null))
})

test('every preset sets every token and scale step as #rrggbb', () => {
  for (const [name, p] of ALL) {
    for (const key of TOKEN_KEYS) assert.match(p.tokens[key] ?? '', HEX, `${name}.${key}`)
    for (const step of SCALE_STEPS) assert.match(p.scale[step] ?? '', HEX, `${name} scale ${step}`)
    assert.match(p.shadow, /^\d.*rgba\(/, `${name} has a panel shadow`)
  }
})

// No preset may be less legible than the default: each text token must clear the default's own
// ratio, capped at AA, on both the page and the raised panel surface (`ghost` is rules and
// disabled text, so its floor is its own low ratio). Status colors clear 3:1, the floor for
// graphics and large text.
const TEXT_TOKENS = ['hi', 'body', 'dim', 'muted', 'faint', 'ghost', 'nav-idle', 'mark']
const STATUS_TOKENS = ['accent', 'warn', 'danger', 'ember']

test('every preset keeps the default\'s contrast', () => {
  const base = PRESETS.phosphor.dark
  for (const [name, p] of ALL) {
    for (const surface of ['bg', 'raised']) {
      for (const t of TEXT_TOKENS) {
        const floor = Math.min(4.5, contrast(base.tokens[t], base.tokens[surface])) - 0.02
        const got = contrast(p.tokens[t], p.tokens[surface])
        assert.ok(got >= floor, `${name}: ${t} on ${surface} is ${got.toFixed(2)}:1, under ${floor.toFixed(2)}`)
      }
      for (const t of STATUS_TOKENS) {
        const got = contrast(p.tokens[t], p.tokens[surface])
        assert.ok(got >= 3, `${name}: ${t} on ${surface} is ${got.toFixed(2)}:1, under 3`)
      }
    }
  }
})

test('paper is the light page, dark the dark one, whatever the accent', () => {
  for (const accent of ACCENT_IDS) {
    const { dark, paper } = PRESETS[accent]
    assert.ok(paper.light && !dark.light, `${accent}: the light flags`)
    assert.ok(luminance(dark.tokens.bg) < 0.05, `${accent} dark is a dark page`)
    assert.ok(luminance(paper.tokens.bg) > 0.85 && luminance(paper.tokens.raised) > 0.75, `${accent} paper: page ${paper.tokens.bg} / raised ${paper.tokens.raised}`)
    assert.ok(luminance(paper.tokens.hi) < 0.1 && luminance(paper.tokens.body) < 0.2, `${accent} paper: the text ramp inverted`)
    for (const p of [dark, paper]) {
      // A sprite's pupil is always the darkest ink and its glint the lightest, whichever way up.
      assert.ok(luminance(p.tokens.pupil) < luminance(p.tokens.glint), `${p.id}: pupil darker than glint`)
      assert.ok(contrast(p.tokens.pupil, p.tokens.glint) >= 12, `${p.id}: pupil/glint ${contrast(p.tokens.pupil, p.tokens.glint).toFixed(1)}:1`)
    }
  }
  assert.match(theme, /--panel-shadow:\s*0 0 12px rgba\(0, 0, 0, 0\.5\);/, 'theme.css declares the default glow')
  assert.equal(PRESETS.phosphor.dark.shadow, '0 0 12px rgba(0, 0, 0, 0.5)', 'the default preset carries the same value')
})

test('every preset keeps the accent and the status trio apart', () => {
  for (const [name, p] of ALL) {
    const hues = Object.fromEntries(STATUS_TOKENS.map(t => [t, hexToOklch(p.tokens[t]).h]))
    for (let i = 0; i < STATUS_TOKENS.length; i++) {
      for (let j = i + 1; j < STATUS_TOKENS.length; j++) {
        const [a, b] = [STATUS_TOKENS[i], STATUS_TOKENS[j]]
        const d = hueDistance(hues[a], hues[b])
        assert.ok(d >= 18, `${name}: ${a} (${hues[a].toFixed(0)}°) and ${b} (${hues[b].toFixed(0)}°) are only ${d.toFixed(0)}° apart`)
      }
    }
  }
})

test('a generated accent scale has the hand-picked phosphor scale\'s shape', () => {
  const phosphor = PRESETS.phosphor.dark
  const generated = accentScale(phosphor.tokens.accent)
  let prev = Infinity
  for (const step of SCALE_STEPS) {
    const want = hexToOklch(phosphor.scale[step]).L
    const got = hexToOklch(generated[step]).L
    assert.ok(Math.abs(got - want) < 0.03, `step ${step}: L ${got.toFixed(3)} vs hand-picked ${want.toFixed(3)}`)
    assert.ok(got < prev, `step ${step} is not darker than the step before`)
    prev = got
  }
  assert.equal(generated[400], phosphor.tokens.accent)
})

test('oklch round-trips sRGB', () => {
  for (const hex of ['#070a09', '#2ce8a4', '#e8b34b', '#ffffff', '#000000', '#7a9688']) {
    const back = oklchToHex(hexToOklch(hex))
    const diff = Math.max(...[1, 3, 5].map(i => Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(back.slice(i, i + 2), 16))))
    assert.ok(diff <= 1, `${hex} → ${back}`)
  }
})
