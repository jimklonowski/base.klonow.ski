<template>
  <!-- A plain <a>: the portal is another origin, not a route of this app. -->
  <a
    :href="SUITE_URL"
    data-suite-prefetch
    class="tap inline-flex items-center gap-2 text-nav-idle hover:text-accent transition-colors"
    :aria-label="`All apps on ${SUITE_DOMAIN}`"
    :title="`All apps on ${SUITE_DOMAIN}`"
  >
    <UIcon
      name="i-lucide-grip"
      class="size-4"
    />
    <span
      v-if="label"
      class="text-label font-medium tracking-[0.14em] uppercase"
    >{{ SUITE_DOMAIN }}</span>
  </a>
</template>

<script setup lang="ts">
// The way back to the portal from any app: nine dots in the app's header.
import { SUITE_DOMAIN, SUITE_URL } from '../../shared/utils/suite'

withDefaults(defineProps<{
  /** Spell the domain out beside the dots. */
  label?: boolean
}>(), {
  label: false
})

// The portal's page is fetched when the pointer rests on the dots, or a press on them begins, so
// the click that follows opens it without waiting: the portal is a Worker of its own, and the move
// to it is a whole new page. A speculation rule, which Chrome and Edge act on and other browsers
// ignore. `prefetch`, not `prerender`: the page's HTML only. The portal does the same for the
// apps (its app/pages/index.vue). One rule however many switchers a page has (`key`).
useHead({
  script: [{
    key: 'suite-prefetch-portal',
    type: 'speculationrules',
    innerHTML: JSON.stringify({ prefetch: [{ where: { selector_matches: 'a[data-suite-prefetch]' }, eagerness: 'moderate' }] })
  }]
})
</script>
