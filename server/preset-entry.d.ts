// `#suite/preset-entry` is the Cloudflare preset's own Worker entry: an alias written at build
// time by the `nitro:init` hook in nuxt.config.ts. server/worker.ts wraps it.
declare module '#suite/preset-entry' {
  const worker: Record<string, unknown> & {
    fetch: (request: Request, env: unknown, context: unknown) => Response | Promise<Response>
  }
  export default worker
}
