// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

// The layer is linted as a project of its own (`pnpm lint` runs `nuxt prepare` first, which
// writes .nuxt here), with the same rules it hands to every app through nuxt.config.ts (`eslint`).
export default withNuxt()
