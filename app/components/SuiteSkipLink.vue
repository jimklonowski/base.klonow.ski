<template>
  <!-- Out of sight until the Tab key lands on it, then a small raised label at the top left,
       over the header (which is `z-40` when it sticks). -->
  <a
    :href="`#${target}`"
    class="sr-only border border-line-accent bg-raised text-label font-medium tracking-[0.1em] text-accent uppercase focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 print:hidden"
  >
    <slot>Skip to content</slot>
  </a>
</template>

<script setup lang="ts">
// The first thing in every page: a keyboard reader's way past the header's links and buttons to
// the page itself. An app puts it first in its layout, before <SuiteHeader>, and gives its
// <main> the id it points at:
//
//   <SuiteSkipLink />
//   <SuiteHeader name="weather" />
//   <main id="main">...</main>
//
// It is not in <SuiteApp> because the id is the layout's to give: a link to an id the page does
// not have goes nowhere.
withDefaults(defineProps<{
  /** The id of the element to go to, without the `#`. */
  target?: string
}>(), {
  target: 'main'
})
</script>
