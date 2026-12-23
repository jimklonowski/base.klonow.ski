// A link-preview card: what a messaging app shows for a shared link. useSuiteCard() writes the
// tags, scripts/suite-card.mjs draws the picture.

/** What a page says about itself in a preview. */
export interface SuiteCard {
  /** Also the browser tab's title. */
  title: string
  description: string
  /** The picture's path on this site (`/og/page.png`), a PNG of the size below. */
  image: string
  /** The picture in words; the title when left out. */
  alt?: string
}

/**
 * The picture's size. The script that draws it says the same (it cannot read this file: an app
 * runs it from node_modules, where node does not strip types); tests/card.test.mjs holds the two
 * equal.
 */
export const SUITE_CARD_WIDTH = 1200
export const SUITE_CARD_HEIGHT = 630
