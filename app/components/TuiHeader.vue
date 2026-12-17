<template>
  <component
    :is="as"
    class="tui-label flex items-baseline justify-between gap-3 min-w-0 select-none"
  >
    <!-- `#label` replaces the plain label text when it needs controls inside it; the ┌ stays put
         either way. Truncated, but clipped sideways only (`truncate` clips both ways): controls
         in the label answer taps from above and below their glyphs (`tap`, theme.css), which a
         box clipped all round would cut off. `min-w-0` because a box that only clips, unlike one
         that hides, does not shrink by itself. -->
    <span class="min-w-0 overflow-x-clip text-ellipsis whitespace-nowrap">┌ <slot name="label">{{ label }}</slot>{{ !fill && dashes ? ` ${'─'.repeat(dashes)}` : '' }}</span>
    <!-- `fill`: the rule runs to the right edge (or to the slot) whatever the panel's width — a
         long run of the same glyph, clipped. Decorative, so hidden from assistive tech. `w-0`:
         the run is 600 glyphs long, and without a width of its own that length is what the header
         reports as its smallest size. A parent that sizes itself to its content (an `auto` grid
         track, a shrink-to-fit box) then grew to fit it and pushed the page sideways on a phone. -->
    <span
      v-if="fill"
      aria-hidden="true"
      class="flex-1 w-0 min-w-[2ch] -ml-1.5 overflow-hidden whitespace-nowrap"
    >{{ RULE }}</span>
    <span
      v-if="$slots.default"
      class="shrink-0 normal-case tracking-normal"
    ><slot /></span>
  </component>
</template>

<script setup lang="ts">
// TUI-ruled section header: `┌ LABEL ─────`. Every panel header in the suite uses this. The
// optional default slot renders right-aligned meta. `dashes` is a fixed count; `fill` makes the
// rule span the remaining width instead, so stacked headers in one column end at the same edge.
// `as` makes it a real heading (`h2`) where the header names a section of the page.
// Carried over from jim.klonow.ski.
withDefaults(defineProps<{
  label: string
  as?: string
  dashes?: number
  fill?: boolean
}>(), {
  as: 'div',
  dashes: 14,
  fill: false
})

// Longer than any header is wide. The page's container is 120rem, about 270 of these glyphs at
// the label's size; 240 fell short of it, and the rule stopped before the right edge on a wide
// screen. 600 also covers a panel that spans a 4K screen outside the container.
const RULE = '─'.repeat(600)
</script>
