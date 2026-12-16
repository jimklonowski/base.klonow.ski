import { printCss, themesCss } from './themePresets.ts'
import { scalesCss } from './displayScale.ts'

/**
 * app/assets/css/themes.css in full: the color blocks (one per accent and mode), then the text
 * size steps' `html[data-scale]` blocks, then the print palette (last, and with heavier
 * selectors, so it outranks every block above on paper).
 * scripts/build-themes-css.mjs writes it and tests/theme.test.mjs holds the file to it.
 */
export function displayCss(): string {
  return `${themesCss()}\n${scalesCss()}\n${printCss()}`
}
