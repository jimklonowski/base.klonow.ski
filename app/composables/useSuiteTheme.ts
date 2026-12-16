// Relative, not `#shared/…`: that alias is the app's own shared/ directory, and this file is the layer's.
import { DEFAULT_ACCENT, DEFAULT_MODE, MODE_IDS, PRESETS, isAccentId, isModeId } from '../../shared/utils/themePresets'
import type { AccentId, ModeId } from '../../shared/utils/themePresets'
import { DEFAULT_SCALE, SCALE_LIST, isScaleId } from '../../shared/utils/displayScale'
import type { ScaleId } from '../../shared/utils/displayScale'

const YEAR = 60 * 60 * 24 * 365

/**
 * The two choices that make the page's colors (shared/utils/themePresets.ts), and the reader's
 * text size (shared/utils/displayScale.ts).
 *
 * `accent` is the app's, from its app.config.ts (`suite.accent`): fixed at build time.
 *
 * `mode` is the reader's — the dark terminal or the paper page — kept in the `suite-mode` cookie.
 * A cookie rather than localStorage so the server renders `<html data-mode>` on the first paint
 * (a client-side pick would flash dark at every paper reader), and set for the whole domain so
 * the choice made in one app holds in all of them. On any other host (localhost, a preview URL)
 * it is an ordinary cookie for that host.
 *
 * `scale` is the reader's too, kept the same way in `suite-scale`. `scalePreview` is a transient
 * one SuiteSizePicker sets while a row is hovered, and `activeScale` whichever applies.
 *
 * SuiteApp puts all three on `<html>`; the CSS does the rest, since every color is a `--color-*`
 * token and every size a `--text-*` one, and app/assets/css/themes.css redefines them per accent
 * and mode, and per size step.
 */
export function useSuiteTheme() {
  const { suiteDomain } = useRuntimeConfig().public
  const host = useRequestURL().hostname
  const onSuite = host === suiteDomain || host.endsWith(`.${suiteDomain}`)

  const cookieOptions = {
    maxAge: YEAR,
    sameSite: 'lax' as const,
    path: '/',
    ...(onSuite ? { domain: `.${suiteDomain}`, secure: true } : {})
  }
  const cookie = useCookie<string | null>('suite-mode', cookieOptions)
  const scaleCookie = useCookie<string | null>('suite-scale', cookieOptions)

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

  const scale = useState<ScaleId>('suite-scale', () => (isScaleId(scaleCookie.value) ? scaleCookie.value : DEFAULT_SCALE))
  const scalePreview = useState<ScaleId | null>('suite-scale-preview', () => null)
  const activeScale = computed<ScaleId>(() => scalePreview.value ?? scale.value)

  function setScale(next: ScaleId) {
    scale.value = next
    scaleCookie.value = next
  }

  /** Show a size without keeping it; `null` goes back to the kept one. */
  function previewScale(next: ScaleId | null) {
    scalePreview.value = next
  }

  return {
    accent, mode, modes: MODE_IDS, preset, setMode, toggleMode,
    scale, scalePreview, activeScale, scales: SCALE_LIST, setScale, previewScale
  }
}
