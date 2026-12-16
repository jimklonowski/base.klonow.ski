<template>
  <!-- One line, no whitespace between the two parts: it is a single word. -->
  <span class="num-display">{{ head }}<span
    class="text-muted"
    :class="domainClass"
  >{{ tail }}</span></span>
</template>

<script setup lang="ts">
// A suite address as a wordmark: the app's name in the display face, the domain muted after it
// (`weather` + `.klonow.ski`). Without a name it is the suite's own: `klonow` + `.ski`.
// The size is the caller's (`class="text-figure"`); so is the link around it.
import { SUITE_DOMAIN } from '../../shared/utils/suite'

const props = defineProps<{
  /** The app's subdomain. Omit for the bare domain. */
  name?: string
  /** Classes for the muted part, e.g. to hide it where a row runs out of room. */
  domainClass?: string
}>()

const dot = SUITE_DOMAIN.indexOf('.')
const head = computed(() => props.name ?? SUITE_DOMAIN.slice(0, dot))
const tail = computed(() => (props.name ? `.${SUITE_DOMAIN}` : SUITE_DOMAIN.slice(dot)))
</script>
