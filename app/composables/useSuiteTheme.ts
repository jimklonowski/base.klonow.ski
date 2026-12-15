// Relative, not `#shared/…`: that alias is the app's own shared/ directory, and this file is the layer's.
import { DEFAULT_ACCENT, DEFAULT_MODE, MODE_IDS, PRESETS, isAccentId, isModeId } from '../../shared/utils/themePresets'
import type { AccentId, ModeId } from '../../shared/utils/themePresets'

const YEAR = 60 * 60 * 24 * 365

/**
 * The two choices that make the page's colors (shared/utils/themePresets.ts).
 *
 * `accent` is the app's, from its app.config.ts (`suite.accent`): fixed at build time.
 *
 * `mode` is the reader's — the dark terminal or the paper page — kept in the `suite-mode` cookie.
 * A cookie rather than localStorage so the server renders `<html data-mode>` on the first paint
 * (a client-side pick would flash dark at every paper reader), and set for the whole domain so
 * the choice made in one app holds in all of them. On any other host (localhost, a preview URL)
 * it is an ordinary cookie for that host.
 *
 * SuiteApp puts both on `<html>`; the CSS does the rest, since every color is a `--color-*` token
 * and app/assets/css/themes.css redefines them per accent and mode.
 */
export function useSuiteTheme() {
  const { suiteDomain } = useRuntimeConfig().public
  const host = useRequestURL().hostname
  const onSuite = host === suiteDomain || host.endsWith(`.${suiteDomain}`)

  const cookie = useCookie<string | null>('suite-mode', {
    maxAge: YEAR,
    sameSite: 'lax',
    path: '/',
    ...(onSuite ? { domain: `.${suiteDomain}`, secure: true } : {})
  })

  // useState so the toggle and SuiteApp see one value; the cookie only seeds it and is written
  // when the reader chooses.
  const mode = useState<ModeId>('suite-mode', () => (isModeId(cookie.value) ? cookie.value : DEFAULT_MODE))

  const configured = useAppConfig().suite?.accent
  const accent: AccentId = isAccentId(configured) ? configured : DEFAULT_ACCENT

  const preset = computed(() => PRESETS[accent][mode.value])

  function setMode(next: ModeId) {
    mode.value = next
    cookie.value = next
  }

  function toggleMode() {
    setMode(mode.value === 'paper' ? 'dark' : 'paper')
  }

  return { accent, mode, modes: MODE_IDS, preset, setMode, toggleMode }
}
