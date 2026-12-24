// The base layer: what every klonow.ski app has in common. An app installs this package, extends
// it (`extends: ['@klonowski/base']`), and its own nuxt.config.ts wins wherever the two disagree.
//
// What stays in the app: `compatibilityDate` (it must equal the one in that app's wrangler.jsonc),
// the app's bindings and route rules, and its `css` entry (see app/assets/css/theme.css).
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt',
    'nitro-cloudflare-dev'
  ],

  $meta: {
    name: 'base'
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' }
    }
  },

  // The paper presets are the only light pages — default (and fall back) to dark. SuiteApp sets
  // the preference from the reader's mode; stored in a cookie (not localStorage) so the server
  // renders the right class for a returning paper reader instead of flashing dark controls.
  colorMode: {
    preference: 'dark',
    fallback: 'dark',
    storage: 'cookie'
  },

  runtimeConfig: {
    public: {
      /** The domain the suite lives on. The display cookie is set for it and every subdomain, so
       *  the reader's dark/paper choice follows them from app to app. */
      suiteDomain: 'klonow.ski'
    }
  },

  // The dev server's hostname and TLS files come from the environment (.env, see .env.example):
  // which machine this runs on, and under what name, is not a public file's to say. With none
  // set, `pnpm dev` is plain http on localhost.
  devServer: {
    ...(process.env.DEV_HOST ? { host: process.env.DEV_HOST } : {}),
    port: 3000,
    ...(process.env.DEV_TLS_CERT && process.env.DEV_TLS_KEY
      ? { https: { cert: process.env.DEV_TLS_CERT, key: process.env.DEV_TLS_KEY } }
      : {})
  },

  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true
    }
  },

  vite: {
    server: {
      // Vite rejects requests for hostnames it does not know; let the custom dev host through.
      allowedHosts: process.env.DEV_HOST ? [process.env.DEV_HOST] : []
    }
  },

  hooks: {
    // A Cloudflare build gets server/worker.ts as the Worker's entry in place of the preset's
    // own, which it wraps: the 404 for a missing build file must not go out with a year of
    // `immutable` on it (server/utils/errorCaching.ts). Not in dev, where there is no Worker.
    'nitro:init'(nitro) {
      const { dev, static: isStatic, preset, entry } = nitro.options
      if (dev || isStatic || !entry || !preset.startsWith('cloudflare')) return
      nitro.options.alias['#suite/preset-entry'] = entry
      nitro.options.entry = fileURLToPath(new URL('./server/worker.ts', import.meta.url))
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: 'stroustrup'
      }
    }
  },

  fonts: {
    // NOTE: a global `provider` deletes all other providers (including `local`), which breaks
    // per-family provider overrides — set provider per family instead.
    families: [
      // public/DepartureMono-Regular.woff2, in this package.
      {
        name: 'Departure Mono',
        provider: 'local',
        weights: [400],
        styles: ['normal']
      },
      {
        name: 'JetBrains Mono',
        provider: 'fontsource',
        weights: [400, 500, 700],
        styles: ['normal'],
        subsets: ['latin']
      }
    ]
  },

  // Icons are served by each app only: the ones the scanner finds are compiled into the client
  // bundle, the collection is bundled for server rendering, and nothing is ever fetched from
  // api.iconify.design. An app that uses another collection restates `serverBundle` with it.
  icon: {
    // `icons`: the ones this package's own components use. The scanner reads the app's files,
    // and is not relied on to reach a package under node_modules.
    clientBundle: { scan: true, icons: ['lucide:grip'] },
    serverBundle: { collections: ['lucide'] },
    fallbackToApi: false
  }
})
