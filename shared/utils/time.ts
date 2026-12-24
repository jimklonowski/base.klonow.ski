// How the suite writes an age and a wait: in as few characters as say it, the way a terminal
// would. Both are counted from plain numbers and need no time zone, so the server and the
// reader's browser write the same thing. The "now" they are counted from is useSuiteNow().

const MINUTE_MS = 60_000
const DAY_MINUTES = 24 * 60

/** How long ago: `now`, `14m`, `3h`, `2d`. Both times are in milliseconds. A time ahead of `now`
 *  (a publisher's clock a little fast) reads `now`, not as something from the future. */
export function formatAge(at: number, now: number): string {
  const minutes = Math.floor((now - at) / MINUTE_MS)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

/** A length of time, given in minutes: `45m`, `2h 14m`, `2h 0m`, and from two days up `2d 3h`.
 *  For a wait ("closes in 2h 14m") or a span; part of a minute is dropped. */
export function formatMinutes(minutes: number): string {
  const whole = Math.max(0, Math.floor(minutes))
  const d = Math.floor(whole / DAY_MINUTES)
  const h = Math.floor((whole % DAY_MINUTES) / 60)
  const m = whole % 60
  if (d >= 1) return `${d}d ${h}h`
  return h ? `${h}h ${m}m` : `${m}m`
}
