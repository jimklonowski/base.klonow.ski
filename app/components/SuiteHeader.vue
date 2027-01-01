<template>
  <!-- The section links, written once: they sit in one of three places below. `tall`: in the
       bar they are as tall as the field and the buttons beside them (40px). -->
  <DefineLinks v-slot="{ tall }">
    <NuxtLink
      v-for="item in nav"
      :key="item.to"
      :to="item.to"
      :aria-current="isActive(item) ? 'page' : undefined"
      class="tap shrink-0 border px-2.5 py-1.5 text-meta font-medium tracking-[0.08em] whitespace-nowrap uppercase transition-colors"
      :class="[
        isActive(item) ? 'border-line-accent bg-nav-active text-accent' : 'border-transparent text-nav-idle hover:text-accent',
        tall && 'xl:flex xl:h-10 xl:items-center xl:px-3 xl:py-0'
      ]"
    >
      {{ item.label }}
    </NuxtLink>
  </DefineLinks>

  <header
    class="border-b border-line bg-bg print:hidden"
    :class="sticky && 'top-0 z-40 md:sticky'"
  >
    <!-- One row from `md` up: switcher, brand, the app's field, its actions, the reader's text
         size and mode. On a phone, two: the brand and the mode on the first, the field with the
         actions and the size beside it on the second. `order` does the reshuffle, so the tab
         order is the document's (the desktop one) at every width; the second row's box dissolves
         at `md` (`contents`), which puts its children back in the one row. `min-w-0` on that box: a flex row is as wide
         as its widest unbreakable child at the least, and a field with a line of text in it would
         push the page sideways on a phone.

         The section links (`nav`) sit in a strip under the bar, or with `nav-inline` in the bar
         itself from `xl` up (after the field), dropping to a row of their own below that: on a
         narrower bar they left the field no room. Until then the bar keeps wrapping, or the
         links' row would have nowhere to go; nothing else wraps, since the field gives way. -->
    <UContainer
      class="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 py-2.5"
      :class="inlineNav ? 'xl:flex-nowrap' : 'md:flex-nowrap'"
    >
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
        v-if="hasRow"
        class="order-4 flex min-w-0 basis-full items-center gap-x-3.5 md:contents"
        :class="inlineNav && 'flex-wrap gap-y-2.5'"
      >
        <div
          v-if="$slots.default"
          class="min-w-0 flex-1 md:order-3"
        >
          <slot />
        </div>
        <!-- In the bar: after the field from `xl` up, and a row of its own below that. It is
             here in the document, between the field and the buttons, so the tab order is the
             one a reader sees on a wide screen. -->
        <nav
          v-if="inlineNav"
          :id="navId"
          :aria-label="navLabel"
          :class="INLINE_NAV"
        >
          <Links tall />
        </nav>
        <div
          v-if="$slots.actions || size"
          class="flex items-center gap-1.5 md:order-5 md:ml-auto"
          :class="!$slots.default && 'ml-auto'"
        >
          <slot name="actions" />
          <SuiteSizePicker v-if="size" />
        </div>
      </div>
      <nav
        v-else-if="inlineNav"
        :id="navId"
        :aria-label="navLabel"
        :class="INLINE_NAV"
      >
        <Links tall />
      </nav>
      <!-- An app with no field and no buttons has no second row for the size to sit on: it goes
           beside the mode. -->
      <SuiteSizePicker
        v-if="!hasRow && size"
        class="order-3 md:order-5 md:ml-auto"
      />

      <!-- With nothing between it and the brand, the mode holds the right edge by itself. -->
      <SuiteModeToggle
        class="order-3 md:order-6"
        :class="!hasRow && !size && 'md:ml-auto'"
      />
    </UContainer>

    <nav
      v-if="nav?.length && !navInline"
      :id="navId"
      :aria-label="navLabel"
      class="border-t border-line-soft bg-status"
    >
      <UContainer class="flex gap-1 overflow-x-auto overflow-y-hidden scrollbar-none py-1.5">
        <Links />
      </UContainer>
    </nav>
  </header>
</template>

<script setup lang="ts">
// The top bar of every suite app, so they line up: the way back to the portal, the app's
// wordmark, a field in the middle, the app's own buttons, the text size and DARK | PAPER.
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
  /** The path prefix that lights this item, when it is not `to`: a section whose link goes to
   *  one of its pages (`to: '/tools/calculator', match: '/tools'`). */
  match?: string
  /** Whether this is the current section. Left out, it is read from the route: the item whose
   *  path the current one is, or sits under — the longest such path, so `/labs/dexa` lights DEXA
   *  and not LABS. */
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
  /** Put the section links in the bar itself (from `xl` up) instead of a strip under it: for an
   *  app with a handful of sections and a bar wide enough to hold them. */
  navInline?: boolean
  navLabel?: string
  /** An id for the strip, for a guided tour or a skip link to point at. */
  navId?: string
  /** The reader's text size (SuiteSizePicker). */
  size?: boolean
}>(), {
  switcher: true,
  sticky: false,
  navInline: false,
  navLabel: 'Sections',
  size: true
})

const [DefineLinks, Links] = createReusableTemplate<{ tall?: boolean }>()

const slots = useSlots()
/** The app's field or buttons: what makes the second row on a phone. */
const hasRow = computed(() => !!(slots.default || slots.actions))
const inlineNav = computed(() => props.navInline && !!props.nav?.length)
// The links scroll sideways and never up or down. A box that scrolls one way scrolls both, and on
// a touch screen each link's tap area (`tap`) reaches past its drawn box, above and below: with
// nothing round it that was a few pixels to scroll by. So the box is padded to hold the areas, with
// the same margin taken back so the bar is no taller, and the other way is shut.
const INLINE_NAV = 'order-last -my-2 flex min-w-0 basis-full gap-1 overflow-x-auto overflow-y-hidden scrollbar-none py-2 xl:order-4 xl:shrink-0 xl:basis-auto'

const host = computed(() => (props.name ? suiteHost(props.name) : SUITE_DOMAIN))

const route = useRoute()
const base = (item: SuiteNavItem) => item.match ?? item.to
/** The item the route belongs to: of those whose path it is or sits under, the longest. */
const current = computed(() => {
  const path = route.path.replace(/\/+$/, '') || '/'
  const under = (props.nav ?? []).filter(i => path === base(i) || (base(i) !== '/' && path.startsWith(`${base(i)}/`)))
  return under.sort((a, b) => base(b).length - base(a).length)[0]
})
function isActive(item: SuiteNavItem): boolean {
  if (item.active !== undefined) return item.active
  return current.value?.to === item.to
}
</script>
