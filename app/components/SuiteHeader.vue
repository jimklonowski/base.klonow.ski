<template>
  <header
    class="border-b border-line bg-bg"
    :class="sticky && 'top-0 z-40 md:sticky'"
  >
    <!-- One row from `md` up: switcher, brand, the app's field, its actions, the reader's mode.
         On a phone, two: the brand and the mode on the first, the field with the actions beside
         it on the second. `order` does the reshuffle, so the tab order is the document's (the
         desktop one) at every width; the second row's box dissolves at `md` (`contents`), which
         puts its two children back in the one row. -->
    <UContainer class="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 py-2.5 md:flex-nowrap">
      <SuiteSwitcher
        v-if="switcher"
        class="order-1"
      />

      <div class="order-2 mr-auto flex min-w-0 items-center md:mr-0">
        <slot name="brand">
          <NuxtLink
            to="/"
            class="group flex items-center gap-2.5"
            :aria-label="`${host} home`"
          >
            <slot name="logo" />
            <SuiteWordmark
              :name="name"
              class="text-title leading-none transition-colors group-hover:text-accent sm:text-stat"
              domain-class="max-[23.5rem]:hidden"
            />
          </NuxtLink>
        </slot>
      </div>

      <div
        v-if="$slots.default || $slots.actions"
        class="order-4 flex basis-full items-center gap-x-3.5 md:contents"
      >
        <div
          v-if="$slots.default"
          class="min-w-0 flex-1 md:order-3"
        >
          <slot />
        </div>
        <div
          v-if="$slots.actions"
          class="flex items-center gap-1.5 md:order-4 md:ml-auto"
        >
          <slot name="actions" />
        </div>
      </div>

      <!-- With nothing between it and the brand, the mode holds the right edge by itself. -->
      <SuiteModeToggle
        class="order-3 md:order-5"
        :class="!$slots.default && !$slots.actions && 'md:ml-auto'"
      />
    </UContainer>

    <nav
      v-if="nav?.length"
      :aria-label="navLabel"
      class="border-t border-line-soft bg-status"
    >
      <UContainer class="flex gap-1 overflow-x-auto scrollbar-none py-1.5">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item) ? 'page' : undefined"
          class="tap shrink-0 border px-2.5 py-1.5 text-meta font-medium tracking-[0.08em] whitespace-nowrap uppercase transition-colors"
          :class="isActive(item) ? 'border-line-accent bg-nav-active text-accent' : 'border-transparent text-nav-idle hover:text-accent'"
        >
          {{ item.label }}
        </NuxtLink>
      </UContainer>
    </nav>
  </header>
</template>

<script setup lang="ts">
// The top bar of every suite app, so they line up: the way back to the portal, the app's
// wordmark, a field in the middle, the app's own buttons, and DARK | PAPER.
//
//   <SuiteHeader name="weather" sticky :nav="sections">
//     <template #logo><AppLogo class="size-6" /></template>
//     <LocationSearch class="w-full md:max-w-xl" />        the field (default slot)
//     <template #actions><SettingsPanel /></template>
//   </SuiteHeader>
//
// `#brand` replaces the logo and wordmark altogether (the portal's is its page heading).
import { SUITE_DOMAIN, suiteHost } from '../../shared/utils/suite'

export interface SuiteNavItem {
  label: string
  to: string
  /** Whether this is the current section. Left out, it is read from the route: the item whose
   *  path the current one is, or sits under. */
  active?: boolean
}

const props = withDefaults(defineProps<{
  /** The app's subdomain, for the wordmark. Omit for the bare domain. */
  name?: string
  /** The nine dots back to the portal. Off for the portal itself. */
  switcher?: boolean
  /** Stay at the top of the window while the page scrolls (from `md` up: a phone has no room). */
  sticky?: boolean
  /** The app's sections: a strip of links under the bar. */
  nav?: SuiteNavItem[]
  navLabel?: string
}>(), {
  switcher: true,
  sticky: false,
  navLabel: 'Sections'
})

const host = computed(() => (props.name ? suiteHost(props.name) : SUITE_DOMAIN))

const route = useRoute()
function isActive(item: SuiteNavItem): boolean {
  if (item.active !== undefined) return item.active
  return route.path === item.to || (item.to !== '/' && route.path.startsWith(`${item.to}/`))
}
</script>
