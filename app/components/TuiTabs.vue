<template>
  <!-- UTabs reports string | number; every value here is one of the items' own V values. -->
  <UTabs
    :model-value="model"
    :items="[...items]"
    :content="false"
    :ui="{
      root: 'block',
      list: `grid ${cols} gap-px bg-transparent p-px rounded-none`,
      indicator: 'hidden',
      trigger: 'px-3 py-2.5 gap-1.5 justify-center rounded-none ring-1 ring-line font-normal text-meta tracking-widest uppercase cursor-pointer bg-bg data-[state=inactive]:text-nav-idle hover:data-[state=inactive]:not-disabled:text-accent data-[state=active]:bg-nav-active data-[state=active]:text-accent'
    }"
    @update:model-value="model = $event as V"
  >
    <template #trailing="{ item }">
      <span
        v-if="item.count != null"
        class="text-faint"
      >{{ item.count }}</span>
    </template>
  </UTabs>
</template>

<script setup lang="ts" generic="V extends string">
// The terminal tab strip: equal cells ruled by 1px lines, the active cell lit on the nav surface
// in accent. For a choice among a few values (a category, a unit, a view of the same data).
//
// The lines are each cell's own (a 1px ring; two neighbours' rings share the 1px gap between
// them), not the strip's ground showing through the gaps: a last row with fewer cells than
// columns then ends where its cells do, instead of leaving a filled box with nothing in it.
//
// Built on UTabs (content off: these switch what is shown, they do not own panels), which brings
// real tab semantics: one tab stop, arrow keys between cells, and the active tab announced.
// Carried over from jim.klonow.ski.
interface TuiTab {
  label: string
  value: V
  /** Shown faint after the label, e.g. how many items are in the category. */
  count?: number
}

withDefaults(defineProps<{
  items: readonly TuiTab[]
  /** Grid columns for the list, e.g. 'grid-cols-3 md:grid-cols-6'. */
  cols?: string
}>(), {
  cols: 'grid-cols-3'
})

const model = defineModel<V>({ required: true })
</script>
