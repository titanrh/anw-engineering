/**
 * Content loader. All copy lives in /content/*.json — components never
 * hard-code text. The English dictionary is the source of truth for the
 * Content type; the French dictionary must keep the same shape.
 */
import en from '@/content/en.json'
import fr from '@/content/fr.json'
import ar from '@/content/ar.json'
import type { Locale } from './i18n'

export type Content = typeof en

const dictionaries = { en, fr, ar } as const
const warnedMissingKeys = new Set<string>()
const serializationProbeKeys = new Set(['toJSON', 'then', '$$typeof', '@@iterator', '_debugInfo'])
const optionalContentKeys = new Set(['detail', 'badge'])

function withMissingKeyWarnings<T extends object>(locale: Locale, source: T, path = ''): T {
  const proxies = new WeakMap<object, object>()

  const wrap = (target: object, currentPath: string): object => {
    const cached = proxies.get(target)
    if (cached) return cached

    const proxy = new Proxy(target, {
      get(object, property, receiver) {
        if (
          typeof property === 'string' &&
          !serializationProbeKeys.has(property) &&
          !optionalContentKeys.has(property) &&
          !Reflect.has(object, property)
        ) {
          const keyPath = currentPath ? `${currentPath}.${property}` : property
          if (process.env.NODE_ENV === 'development' && !warnedMissingKeys.has(`${locale}:${keyPath}`)) {
            warnedMissingKeys.add(`${locale}:${keyPath}`)
            console.warn(`[content:${locale}] Missing translation key: ${keyPath}`)
          }
          return undefined
        }

        const value = Reflect.get(object, property, receiver)
        if (value && typeof value === 'object') {
          const childPath = currentPath ? `${currentPath}.${String(property)}` : String(property)
          return wrap(value, childPath)
        }
        return value
      },
    })

    proxies.set(target, proxy)
    return proxy
  }

  return wrap(source, path) as T
}

export function getContent(lang: Locale): Content {
  const content = dictionaries[lang]
  return (process.env.NODE_ENV === 'development'
    ? withMissingKeyWarnings(lang, content)
    : content) as Content
}
