/**
 * One clock for the whole page: the time in milliseconds, for ages ("9 min ago"), for "now" on a
 * chart, for anything that has to move on without a reload.
 *
 * The server stamps it as it renders and the client keeps that value through hydration, so the
 * two write the same thing. Once the page is up it is the browser's time, and it ticks every 30
 * seconds. Every caller gets the same ref, and there is one timer however many ask.
 *
 * Not VueUse's `useNow`, which starts from the browser's own time: what it writes on the first
 * render can differ from what the server wrote.
 */
export function useSuiteNow() {
  const now = useState('suite-now', () => Date.now())

  if (import.meta.client) {
    const started = useState('suite-now-ticking', () => false)
    if (!started.value) {
      started.value = true
      onNuxtReady(() => {
        now.value = Date.now()
        setInterval(() => {
          now.value = Date.now()
        }, 30_000)
      })
    }
  }

  return now
}
