<template>
  <div
    role="group"
    aria-label="Display"
    class="inline-flex select-none"
  >
    <button
      v-for="(id, i) in modes"
      :key="id"
      type="button"
      class="h-10 px-3.5 border text-meta font-medium tracking-[0.14em] uppercase cursor-pointer transition-colors touch-manipulation"
      :class="[
        id === mode ? 'bg-nav-active border-line-accent text-accent' : 'bg-transparent border-line-input text-muted hover:text-accent',
        // One shared edge between the two, drawn by whichever is on.
        i > 0 && (id === mode ? '-ml-px' : 'border-l-0')
      ]"
      :aria-pressed="id === mode"
      @click="setMode(id)"
    >
      {{ id }}
    </button>
  </div>
</template>

<script setup lang="ts">
// DARK | PAPER: the reader's mode, kept for every app on the domain (useSuiteTheme).
const { mode, modes, setMode } = useSuiteTheme()
</script>
