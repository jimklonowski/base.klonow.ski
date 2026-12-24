// The Worker's entry: the Cloudflare preset's own, with one step after it.
//
// A server middleware cannot do this. Nitro's entry hands every request under a public folder
// (`/_nuxt/...`) straight to Cloudflare's asset store, and returns what the store says, before
// the app's own handlers are reached. The store's answer for a missing file is the one that
// needs correcting (server/utils/errorCaching.ts), so the correction wraps the entry itself.
//
// nuxt.config.ts puts this file in the preset entry's place for a Cloudflare build, and points
// `#suite/preset-entry` at the entry it replaced. Every other handler of that entry (scheduled,
// queue, email, ...) and anything else it exports pass through as they are.
import worker from '#suite/preset-entry'
import { withoutErrorCaching } from './utils/errorCaching'

export * from '#suite/preset-entry'

export default {
  ...worker,
  async fetch(request: Request, env: unknown, context: unknown): Promise<Response> {
    return withoutErrorCaching(await worker.fetch(request, env, context))
  }
}
