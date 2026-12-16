<template>
  <!-- The bottom padding is the phone's home indicator: an installed PWA paints to the edge. -->
  <footer class="border-t border-line bg-status pb-[env(safe-area-inset-bottom)] print:hidden">
    <UContainer class="py-2.5 text-meta text-faint">
      <slot />
    </UContainer>
  </footer>
</template>

<script setup lang="ts">
// The bottom bar of every suite app: the surface, the rule, the type size and the page's side
// margins, so the footers match and line up with SuiteHeader. What it says is each app's.
</script>
