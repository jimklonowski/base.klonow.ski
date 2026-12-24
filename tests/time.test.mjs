// Ages and waits are written the same way in every app, and from numbers alone: no time zone,
// so the server and the browser cannot disagree.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatAge, formatMinutes } from '../shared/utils/time.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const NOW = Date.UTC(2026, 11, 24, 15, 0, 0)

test('an age is said in a few characters', () => {
  assert.equal(formatAge(NOW, NOW), 'now')
  assert.equal(formatAge(NOW - 59_000, NOW), 'now')
  assert.equal(formatAge(NOW - MINUTE, NOW), '1m')
  assert.equal(formatAge(NOW - 14 * MINUTE, NOW), '14m')
  assert.equal(formatAge(NOW - 59 * MINUTE, NOW), '59m')
  assert.equal(formatAge(NOW - 60 * MINUTE, NOW), '1h')
  assert.equal(formatAge(NOW - 3 * HOUR, NOW), '3h')
  assert.equal(formatAge(NOW - 23 * HOUR, NOW), '23h')
  assert.equal(formatAge(NOW - 24 * HOUR, NOW), '1d')
  assert.equal(formatAge(NOW - 49 * HOUR, NOW), '2d')
})

test('a time a little ahead of the clock is "now", not the future', () => {
  assert.equal(formatAge(NOW + MINUTE, NOW), 'now')
  assert.equal(formatAge(NOW + 3 * HOUR, NOW), 'now')
})

test('a wait is minutes, then hours and minutes, then days and hours', () => {
  assert.equal(formatMinutes(0), '0m')
  assert.equal(formatMinutes(45), '45m')
  assert.equal(formatMinutes(60), '1h 0m')
  assert.equal(formatMinutes(134), '2h 14m')
  assert.equal(formatMinutes(120), '2h 0m')
  assert.equal(formatMinutes(24 * 60), '1d 0h')
  assert.equal(formatMinutes(65 * 60 + 30), '2d 17h')
})

test('part of a minute is dropped, and a wait is never negative', () => {
  assert.equal(formatMinutes(134.9), '2h 14m')
  assert.equal(formatMinutes(-5), '0m')
})
