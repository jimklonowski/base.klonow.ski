// Relative, not `#shared/…`: that alias is the app's own shared/ directory, and this file is the layer's.
import { SUITE_CARD_HEIGHT, SUITE_CARD_WIDTH } from '../../shared/utils/suiteCard'
import type { SuiteCard } from '../../shared/utils/suiteCard'

/**
 * The page's title and description, and the card a messaging app shows when a link to it is
 * shared: the same two lines and a picture (drawn by the app with `@klonowski/base/card`).
 *
 * Call it once, in app.vue, with a getter that answers the card of the current route; the tags
 * follow the route. They are rendered on the server, which is where a preview reads them: it
 * does not run the page's scripts.
 *
 * The picture's address is made absolute with the host the request came to, as the tags
 * require. The site's name in the card is that host (`jim.klonow.ski`).
 *
 * Indexing is not this composable's business: an app that wants `noindex` sets it itself.
 */
export function useSuiteCard(card: MaybeRefOrGetter<SuiteCard>) {
  const url = useRequestURL()
  const now = computed(() => toValue(card))

  useSeoMeta({
    title: () => now.value.title,
    description: () => now.value.description,
    ogType: 'website',
    ogSiteName: url.hostname,
    ogTitle: () => now.value.title,
    ogDescription: () => now.value.description,
    ogImage: () => new URL(now.value.image, url.origin).href,
    ogImageType: 'image/png',
    ogImageWidth: SUITE_CARD_WIDTH,
    ogImageHeight: SUITE_CARD_HEIGHT,
    ogImageAlt: () => now.value.alt ?? now.value.title,
    twitterCard: 'summary_large_image'
  })
}
