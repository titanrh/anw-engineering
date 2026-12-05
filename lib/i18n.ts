/**
 * Localisation helpers. Routes are /en/*, /fr/* and /ar/* (App Router [lang] segment).
 */
export const locales = ['en', 'fr', 'ar'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

/** Presentation metadata per locale: switcher label, text direction, html lang. */
export const localeMeta: Record<Locale, { label: string; dir: 'ltr' | 'rtl'; htmlLang: string }> = {
  en: { label: 'EN', dir: 'ltr', htmlLang: 'en' },
  fr: { label: 'FR', dir: 'ltr', htmlLang: 'fr' },
  ar: { label: 'AR', dir: 'rtl', htmlLang: 'ar' },
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

export function dirFor(locale: Locale): 'ltr' | 'rtl' {
  return localeMeta[locale].dir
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
