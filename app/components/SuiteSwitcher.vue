<template>
  <!-- A plain <a>: the portal is another origin, not a route of this app. -->
  <a
    :href="SUITE_URL"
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
</script>
