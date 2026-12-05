import { readFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'))
const en = read('en')
const fr = read('fr')
const ar = read('ar')
const errors = []

/**
 * Explicit parity exception: EN and FR include `about.founder.quote.ar` and
 * `about.founder.quote.attributionAr` for the secondary Arabic quote block,
 * whereas `ar.json` omits them so `/ar/about` renders the Arabic quote once.
 */
const arOmittedSecondaryQuoteKeys = new Set([
  'about.founder.quote.ar',
  'about.founder.quote.attributionAr',
])

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** Compare a translated dictionary against English; `locale` prefixes every error. */
function compare(enValue, translated, locale, path = '') {
  const at = (message) => errors.push(`${locale}:${path || '/'} ${message}`)

  if (typeof translated === 'string' && !translated.trim()) at('empty value')
  if (translated == null) at('missing value')
  if (typeof enValue === 'string' && !enValue.trim()) at('empty EN value')

  if (Array.isArray(enValue) && Array.isArray(translated)) {
    if (enValue.length !== translated.length) {
      at(`array length differs (EN ${enValue.length}, ${locale.toUpperCase()} ${translated.length})`)
    }
    for (let i = 0; i < Math.max(enValue.length, translated.length); i += 1) {
      compare(enValue[i], translated[i], locale, `${path}[${i}]`)
    }
    return
  }

  if (isRecord(enValue) && isRecord(translated)) {
    const keys = new Set([...Object.keys(enValue), ...Object.keys(translated)])
    for (const key of keys) {
      const childPath = path ? `${path}.${key}` : key
      const hasEn = Object.hasOwn(enValue, key)
      const hasTranslated = Object.hasOwn(translated, key)
      if (locale === 'ar' && arOmittedSecondaryQuoteKeys.has(childPath) && hasEn && !hasTranslated) {
        continue
      }
      if (!hasEn || !hasTranslated) {
        errors.push(`${locale}:${childPath} key exists in ${hasEn ? 'EN only' : `${locale.toUpperCase()} only`}`)
        continue
      }
      compare(enValue[key], translated[key], locale, childPath)
    }
    return
  }

  if (isRecord(enValue) !== isRecord(translated) || Array.isArray(enValue) !== Array.isArray(translated)) {
    at('EN and translated value shapes differ')
  }
}

compare(en, fr, 'fr')
compare(en, ar, 'ar')

if (errors.length) {
  console.error(`Content check failed with ${errors.length} issue(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log('EN/FR/AR content keys and values are valid.')
}
