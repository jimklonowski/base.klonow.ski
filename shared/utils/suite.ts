// Where the suite lives. Every app is `<id>.klonow.ski`; the portal, at the bare domain, lists
// them. The list itself is the portal's (its repo, shared/utils/suiteApps.ts), not the layer's:
// adding an app must not take a release of this package.

export const SUITE_DOMAIN = 'klonow.ski'

/** The portal. */
export const SUITE_URL = `https://${SUITE_DOMAIN}`

/** `jim` → `jim.klonow.ski` */
export function suiteHost(id: string): string {
  return `${id}.${SUITE_DOMAIN}`
}

/** `jim` → `https://jim.klonow.ski` */
export function suiteUrl(id: string): string {
  return `https://${suiteHost(id)}`
}
