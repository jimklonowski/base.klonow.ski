<template>
  <!-- Wraps on a narrow screen rather than scrolling sideways: on a phone the tail of a scrolling
       bar was simply unreachable. Left off a printed page (theme.css, Paper). -->
  <div class="border-b border-line bg-status print:hidden">
    <UContainer class="flex min-h-7.5 flex-wrap items-center gap-x-4 gap-y-0.5 py-1 text-label tracking-[0.06em] text-muted uppercase sm:gap-x-5">
      <slot />
    </UContainer>
  </div>
</template>

<script setup lang="ts">
// The status line under the header: a row of short facts about now (the date, a count, when the
// data was last synced). This is the bar; what it says is the app's:
//
//   <SuiteStatusLine>
//     <span>tue 2026-12-16</span>
//     <span>streak <span class="font-medium text-accent">12d</span></span>
//     <span class="ml-auto text-faint normal-case tracking-normal">synced dec 16</span>
//   </SuiteStatusLine>
//
// Label text is `muted`, a value inside it `body`, `accent`, `warn` or `danger`.
</script>
