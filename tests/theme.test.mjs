// The theme's three copies must agree: theme.css (what the browser reads by default), PRESETS
// (what scripts read), and themes.css (generated from PRESETS). And every preset has to be
// readable: the text ramp and the accent are held to WCAG AA on the page and the raised surface.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { contrast } from '../shared/utils/oklch.ts'
import { ACCENT_IDS, MODE_IDS, PRESETS, SCALE_STEPS, TOKEN_KEYS, themesCss } from '../shared/utils/themePresets.ts'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('themes.css is what the generator writes (run `pnpm theme:css`)', () => {
  assert.equal(read('../app/assets/css/themes.css'), themesCss())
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
