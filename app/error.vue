<template>
  <SuiteApp>
    <main class="min-h-dvh flex flex-col items-start justify-center gap-4 p-6 max-w-xl mx-auto">
      <TuiHeader
        label="Error"
        fill
        class="w-full"
      />
      <p class="num-display text-giant leading-none">
        {{ error.statusCode }}
      </p>
      <p class="text-dim">
        {{ error.statusCode === 404 ? 'Nothing at this address.' : 'Something went wrong on our side.' }}
      </p>
      <button
        type="button"
        class="tui-btn tui-btn-accent"
        @click="clearError({ redirect: '/' })"
      >
        ← home
      </button>
    </main>
  </SuiteApp>
</template>

<script setup lang="ts">
// The suite's error page; an app replaces it by having its own app/error.vue.
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

useHead({ title: 'Error' })
</script>
