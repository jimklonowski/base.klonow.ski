<template>
  <!-- Pinned to type scale 1 like the panel: the button is the popover's anchor, and if it grew
       with a size preview the whole panel would shift under the pointer. -->
  <div class="shrink-0 [--type-scale:1] [--type-scale-display:1]">
    <UPopover
      v-model:open="open"
      :content="{ side: 'bottom', align: 'end', sideOffset: 8, collisionPadding: 12 }"
      :ui="{ content: 'p-0' }"
    >
      <button
        type="button"
        class="flex size-10 cursor-pointer items-center justify-center border border-line-input text-small text-muted transition-colors touch-manipulation select-none hover:border-line-accent hover:text-accent"
        :class="open && 'border-line-accent text-accent'"
        aria-label="Text size"
        title="Text size"
      >
        Aa
      </button>

      <template #content>
        <!-- The panel pins its own type scale to 1: previewing a size must change the page behind
             it, not the rows under the pointer — otherwise a hover re-flows the list, the row
             under the cursor changes, and the pick lands on the wrong step. -->
        <div
          class="w-72 max-w-[calc(100vw-1.5rem)] px-3.5 py-3 [--type-scale:1] [--type-scale-display:1]"
          @mouseleave="previewScale(null)"
        >
          <TuiHeader
            label="SIZE"
            fill
          >
            <span class="text-micro text-faint">{{ items.length }} steps</span>
          </TuiHeader>

          <!-- Keyboard: the arrow keys move focus between the (sr-only) radios without checking
               them, so a focused row previews like a hovered one; Space or Enter keeps it. -->
          <URadioGroup
            :model-value="scale"
            :items="items"
            legend="Text size"
            variant="list"
            indicator="hidden"
            size="sm"
            class="mt-2"
            :ui="RADIO_UI"
            @focusin="onFocusIn"
            @update:model-value="choose"
          >
            <template #label="{ item, modelValue }">
              <span
                class="flex items-center gap-2.5 px-2 py-1.5"
                @mouseenter="previewScale(item.value)"
              >
                <!-- The specimen at the step's own size: the body size times its factor. -->
                <span
                  class="w-7 shrink-0 text-center leading-none text-hi"
                  :style="{ fontSize: `${13 * item.factor}px` }"
                  aria-hidden="true"
                >Aa</span>
                <span
                  class="w-8 shrink-0 text-meta font-medium tracking-[0.08em] uppercase"
                  :class="modelValue === item.value ? 'text-accent' : 'text-body'"
                >{{ item.label }}</span>
                <span class="min-w-0 truncate text-micro text-muted">{{ item.description }}</span>
                <span
                  class="ml-auto shrink-0 text-micro"
                  :class="modelValue === item.value ? 'text-accent' : 'text-ghost'"
                  aria-hidden="true"
                >{{ modelValue === item.value ? '●' : '○' }}</span>
              </span>
            </template>
          </URadioGroup>

          <p class="mt-2.5 text-micro text-faint">
            hover or ↑↓ previews · click or space keeps · saved for every klonow.ski app
          </p>
        </div>
      </template>
    </UPopover>
  </div>
</template>

<script setup lang="ts">
// The reader's text size: the `Aa` button in SuiteHeader and its panel. Hovering a row previews
// it on the whole page, clicking keeps it, for every app on the domain (useSuiteTheme).
// Carried over from the SIZE group of jim.klonow.ski's display picker.
import type { ScaleId } from '../../shared/utils/displayScale'

const { scale, scales, setScale, previewScale } = useSuiteTheme()

const open = ref(false)
// Closing by any route (Escape, outside click, a pick) must drop a hover preview, or the page
// would stay on a size the cookie never got.
watch(open, (isOpen) => {
  if (!isOpen) previewScale(null)
})

// A TUI list. The radio itself is sr-only (indicator hidden) and the label block is the whole row.
// min-w-0 on the fieldset: a <fieldset> refuses to shrink below its widest nowrap child by
// default. text-left undoes the centring the hidden-indicator variant applies.
const RADIO_UI = {
  legend: 'sr-only',
  fieldset: 'gap-y-0 -mx-2 min-w-0',
  item: 'w-full has-data-[state=checked]:bg-nav-active hover:bg-row-hover transition-colors',
  wrapper: 'block w-full min-w-0 text-left',
  label: 'block w-full cursor-pointer',
  description: 'hidden'
}

const items = computed(() => scales.map(s => ({
  value: s.id,
  label: s.label,
  description: s.blurb,
  factor: s.factor
})))

function choose(value: unknown) {
  setScale(value as ScaleId)
  previewScale(null)
}

/** A radio taking focus (arrow keys, Tab) previews its step; the radio carries the id as `value`. */
function onFocusIn(e: FocusEvent) {
  const value = (e.target as HTMLElement | null)?.getAttribute('value')
  if (value && value !== scale.value) previewScale(value as ScaleId)
}
</script>
