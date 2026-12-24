// A missing build file is answered with a 404 no browser may keep. Cloudflare puts a year of
// `immutable` on it by path alone, and the page would then fail out of the browser's cache after
// a deploy, until a hard reload (server/utils/errorCaching.ts).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { withoutErrorCaching } from '../server/utils/errorCaching.ts'

const IMMUTABLE = 'public, max-age=31536000, immutable'
const answer = (status, headers = {}, body = null) => new Response(body, { status, headers })

test('an error that says immutable is sent as no-store', async () => {
  for (const status of [404, 403, 500, 503]) {
    const sent = withoutErrorCaching(answer(status, { 'cache-control': IMMUTABLE, 'x-robots-tag': 'noindex' }))
    assert.equal(sent.status, status)
    assert.equal(sent.headers.get('cache-control'), 'no-store')
    assert.equal(sent.headers.get('x-robots-tag'), 'noindex', 'the other headers stay')
  }
  // The manifest folder's rule is short-lived but says immutable as well; and the header's case
  // is whatever the sender wrote.
  assert.equal(withoutErrorCaching(answer(404, { 'Cache-Control': 'public, max-age=1, IMMUTABLE' })).headers.get('cache-control'), 'no-store')
  const withBody = withoutErrorCaching(answer(404, { 'cache-control': IMMUTABLE }, 'not here'))
  assert.equal(await withBody.text(), 'not here')
})

test('a file that is there keeps its year', () => {
  for (const status of [200, 206, 304]) {
    const response = answer(status, { 'cache-control': IMMUTABLE })
    assert.equal(withoutErrorCaching(response), response, `${status} is returned as it came`)
    assert.equal(response.headers.get('cache-control'), IMMUTABLE)
  }
})

test('an error that makes no such claim is left alone', () => {
  for (const cacheControl of [undefined, 'no-store', 'private, no-cache', 'public, max-age=60']) {
    const response = answer(404, cacheControl ? { 'cache-control': cacheControl } : {})
    assert.equal(withoutErrorCaching(response), response, String(cacheControl))
  }
})

// The function only helps if every answer of the Worker passes through it: the entry has to wrap
// the preset's own, and the config has to put it in that entry's place.
test('the Worker entry wraps the preset entry, and the config installs it', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  const entry = read('server/worker.ts')
  assert.match(entry, /import worker from '#suite\/preset-entry'/)
  assert.match(entry, /export \* from '#suite\/preset-entry'/)
  assert.match(entry, /\.\.\.worker,/)
  assert.match(entry, /withoutErrorCaching\(await worker\.fetch\(request, env, context\)\)/)
  const config = read('nuxt.config.ts')
  assert.match(config, /alias\['#suite\/preset-entry'\] = entry/)
  assert.match(config, /nitro\.options\.entry = .*server\/worker\.ts/)
})
