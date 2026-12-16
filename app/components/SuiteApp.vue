<template>
  <UApp>
    <!-- Pages that await data in setup suspend SPA navigation with no feedback: this bar in the
         app's accent is the loading state for every route. -->
    <NuxtLoadingIndicator
      :color="preset.tokens.accent"
      :height="2"
    />
    <slot />
  </UApp>
</template>

<script setup lang="ts">
// The root of every suite app: an app's app.vue is `<SuiteApp><NuxtPage /></SuiteApp>` (with a
// NuxtLayout inside if it has layouts). It wraps Nuxt UI's <UApp> and puts the theme on <html>.
const { accent, mode, preset, activeScale } = useSuiteTheme()

// Nuxt UI's own internals follow the color-mode module's class rather than our tokens, so it is
// kept in step with the mode: paper is the light page. (Our --ui-* map in theme.css already
// applies under both classes, and theme.css sets `color-scheme` from data-mode, so this only
// matters for a component's own `dark:` variants.) The module's client plugin runs its preference
// watcher immediately and registers its value watcher after it, so a preference changed during
// SSR arrives in the payload, flips the value before anything listens, and the <html> class never
// follows. Hence client-only, after mount: the change then goes through both watchers.
const colorMode = useColorMode()
const applyScheme = () => {
  if (import.meta.client) colorMode.preference = preset.value.light ? 'light' : 'dark'
}
watch(() => preset.value.light, applyScheme)
useNuxtApp().hook('app:mounted', applyScheme)

useHead({
  htmlAttrs: {
    'data-accent': accent,
    'data-mode': mode,
    'data-scale': activeScale
  },
  meta: [
    // viewport-fit=cover lets an installed PWA paint behind the iPhone home bar instead of
    // showing bands there.
    { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
    // The browser chrome matches the page surface of whichever preset is on.
    { name: 'theme-color', content: () => preset.value.tokens.bg },
    // iOS draws the standalone status bar from this tag, not theme-color: `black` is an opaque
    // black bar with white text, `default` the white one with dark text that paper wants.
    { name: 'apple-mobile-web-app-status-bar-style', content: () => (preset.value.light ? 'default' : 'black') }
  ]
})
</script>
