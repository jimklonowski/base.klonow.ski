<template>
  <!-- The bottom padding is the phone's home indicator: an installed PWA paints to the edge.
       The type is set here, not on the UContainer: Nuxt UI's class merge takes `text-meta` for a
       color and drops it beside `text-faint` (see SuiteStatusLine). -->
  <footer class="border-t border-line bg-status pb-[env(safe-area-inset-bottom)] text-meta text-faint print:hidden">
    <UContainer class="py-2.5">
      <slot />
    </UContainer>
  </footer>
</template>

<script setup lang="ts">
// The bottom bar of every suite app: the surface, the rule, the type size and the page's side
// margins, so the footers match and line up with SuiteHeader. What it says is each app's.
</script>
