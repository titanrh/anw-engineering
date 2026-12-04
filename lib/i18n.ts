/**
 * Localisation helpers. Routes are /en/* and /fr/* (App Router [lang] segment).
 */
export const locales = ['en', 'fr'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

/** Build a locale-prefixed path: localizedPath('fr', '/about') → '/fr/about' */
export function localizedPath(lang: Locale, path = '/'): string {
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

/** Strip the locale prefix from a pathname: '/fr/about' → '/about' */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/')
  if (parts[1] && isLocale(parts[1])) {
    const rest = '/' + parts.slice(2).join('/')
    return rest === '/' ? '/' : rest
  }
  return pathname
}
