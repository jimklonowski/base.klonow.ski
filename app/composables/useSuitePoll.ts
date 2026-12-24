/**
 * Asks again every `intervalMs`, but only while the tab is the one being looked at: a tab in the
 * background asks for nothing. When the reader comes back to it, it catches up at once if a turn
 * was missed, and otherwise waits for the next one, so flicking between tabs is not a request
 * each time.
 *
 *   const { data, refresh } = useFetch('/api/quotes')
 *   useSuitePoll(refresh, 15_000)
 *
 * The first load is the caller's own (the server's render, a `useFetch`): this only repeats it.
 * In the browser only; on the server it does nothing. Call it in a component's setup, and in a
 * composable before anything is awaited: it stops when the component goes.
 */
export function useSuitePoll(run: () => unknown, intervalMs: number): void {
  if (import.meta.server) return

  const visibility = useDocumentVisibility()
  // The page has just been loaded with what `run` would fetch: the first turn is a full interval
  // from here.
  let last = Date.now()

  function turn() {
    last = Date.now()
    run()
  }

  useIntervalFn(() => {
    if (visibility.value === 'visible') turn()
  }, intervalMs)

  watch(visibility, (state) => {
    if (state === 'visible' && Date.now() - last >= intervalMs) turn()
  })
}
