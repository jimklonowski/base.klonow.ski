// An error must never be remembered as the answer.
//
// The files of a build are served with `cache-control: public, max-age=31536000, immutable`:
// their names carry a hash of what is in them, so a browser may keep one for good. Cloudflare
// writes that header by path alone (the `_headers` file Nitro generates from the route rules),
// so the 404 for a file that is NOT there carries it too, and a browser keeps a 404 that says so.
//
// A file is missing for a few seconds around every deploy: the page comes from the new version
// and one of its scripts is asked of a machine still running the old one. With the header, that
// one 404 is served from the browser's own cache on every later visit. The page fails
// ("500 · Server Error", or nothing at all) long after the file is there, and only a hard reload
// clears it.
//
// So: an error that says `immutable` is sent as `no-store` instead. Everything else is returned
// as it came, the very same object. server/worker.ts runs every answer of the Worker through this.
export function withoutErrorCaching(response: Response): Response {
  if (response.status < 400) return response
  if (!/\bimmutable\b/i.test(response.headers.get('cache-control') ?? '')) return response
  const headers = new Headers(response.headers)
  headers.set('cache-control', 'no-store')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
