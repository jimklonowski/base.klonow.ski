// The link-preview picture (scripts/suite-card.mjs). It cannot import this package's TypeScript
// (an app runs it from node_modules), so what it holds a second copy of is held equal here: the
// theme's colors, read back from themes.css, and the picture's size.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { CARD_HEIGHT, CARD_LEFT, CARD_WIDTH, cssColors, fitSize, measure, mix, setText, suiteCard, suiteColors, suiteMono, writeCard } from '../scripts/suite-card.mjs'
import { SUITE_CARD_HEIGHT, SUITE_CARD_WIDTH } from '../shared/utils/suiteCard.ts'
import { ACCENT_IDS, MODE_IDS, PRESETS, TOKEN_KEYS } from '../shared/utils/themePresets.ts'

test('the picture is the size the tags say it is', () => {
  assert.deepEqual([CARD_WIDTH, CARD_HEIGHT], [SUITE_CARD_WIDTH, SUITE_CARD_HEIGHT])
})

test('a card wears the colors of its accent and mode', () => {
  for (const accent of ACCENT_IDS) {
    for (const mode of MODE_IDS) {
      const color = suiteColors(accent, mode)
      for (const key of TOKEN_KEYS) assert.equal(color(key), PRESETS[accent][mode].tokens[key], `${accent} ${mode} ${key}`)
    }
    assert.equal(suiteColors(accent)('bg'), PRESETS[accent].dark.tokens.bg, 'dark when no mode is named')
  }
  assert.throws(() => suiteColors('plaid'), /No dark preset/)
  assert.throws(() => suiteColors('rose')('page'), /no --color-page/)
})

test('colors are read out of css by token name', () => {
  assert.deepEqual(cssColors(':root { --color-kin-a: #B5523A; --color-bg:#0a0908; --text-prose: 13px; --color-x: red; }'), { 'kin-a': '#B5523A', 'bg': '#0a0908' })
})

test('two colors mix as css mixes them in oklab', () => {
  assert.equal(mix('#b5523a', '#0a0908', 1), '#b5523a')
  assert.equal(mix('#b5523a', '#0a0908', 0), '#0a0908')
  assert.equal(mix('#ffffff', '#000000', 0.5), '#636363')
  assert.equal(mix('#336699', '#336699', 0.3), '#336699')
})

test('text is set as outlines, to measure', () => {
  const mono = suiteMono()
  // A mono: every letter as wide as the next, and tracking goes between letters only.
  assert.equal(measure(mono, 'family', 26), 6 * measure(mono, 'm', 26))
  assert.equal(measure(mono, 'ab', 26, 4), measure(mono, 'ab', 26) + 4)
  assert.equal(fitSize(mono, 'family', 100, 1e6), 100, 'never above the size asked for')
  assert.ok(measure(mono, 'family', fitSize(mono, 'family', 100, 200)) <= 200)

  const svg = setText(mono, 'a b', { x: 10, y: 20, size: 26, fill: '#ffffff' })
  assert.match(svg, /^<g fill="#ffffff">/)
  assert.equal(svg.match(/<path /g).length, 2, 'a space leaves no outline')
  assert.match(svg, /translate\(10 20\)/)
  // A letter the font lacks is an error, not a blank box in a picture nobody proofreads.
  assert.throws(() => setText(mono, '\u4E16', { x: 0, y: 0, size: 26, fill: '#ffffff' }), /no glyph/)
})

test('a card is drawn in the theme and written as a PNG of the right size', async () => {
  const color = suiteColors('rose', 'paper')
  const svg = suiteCard({ name: 'family', color, foot: 'Family only', body: '<rect id="own" width="1" height="1"/>' })
  assert.ok(svg.includes(`fill="${color('bg')}"`) && svg.includes(`fill="${color('accent')}"`))
  // The app's drawing sits over the page and under the words.
  assert.ok(svg.indexOf('id="own"') > svg.indexOf(`fill="${color('bg')}"`) && svg.indexOf('id="own"') < svg.indexOf(`fill="${color('accent')}"`))
  assert.match(svg, new RegExp(`translate\\(${CARD_LEFT} `))

  const dir = mkdtempSync(join(tmpdir(), 'suite-card-'))
  try {
    const file = pathToFileURL(join(dir, 'card.png'))
    const size = await writeCard(svg, file)
    const png = readFileSync(file)
    assert.equal(png.length, size)
    assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [CARD_WIDTH, CARD_HEIGHT])
  }
  finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
