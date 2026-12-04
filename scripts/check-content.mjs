import { readFileSync } from 'node:fs'

const en = JSON.parse(readFileSync(new URL('../content/en.json', import.meta.url), 'utf8'))
const fr = JSON.parse(readFileSync(new URL('../content/fr.json', import.meta.url), 'utf8'))
const errors = []

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function compare(enValue, frValue, path = '') {
  if (typeof enValue === 'string' && !enValue.trim()) errors.push(`${path}: empty EN value`)
  if (typeof frValue === 'string' && !frValue.trim()) errors.push(`${path}: empty FR value`)
  if (enValue == null) errors.push(`${path}: empty EN value`)
  if (frValue == null) errors.push(`${path}: empty FR value`)
  if (Array.isArray(enValue) && enValue.length === 0) errors.push(`${path}: empty EN array`)
  if (Array.isArray(frValue) && frValue.length === 0) errors.push(`${path}: empty FR array`)

  if (isRecord(enValue) && isRecord(frValue)) {
    const keys = new Set([...Object.keys(enValue), ...Object.keys(frValue)])
    for (const key of keys) {
      const childPath = path ? `${path}.${key}` : key
      const hasEn = Object.hasOwn(enValue, key)
      const hasFr = Object.hasOwn(frValue, key)
      if (!hasEn || !hasFr) {
        errors.push(`${childPath}: key exists in ${hasEn ? 'EN only' : 'FR only'}`)
        continue
      }
      compare(enValue[key], frValue[key], childPath)
    }
    return
  }

  if (Array.isArray(enValue) && Array.isArray(frValue)) {
    if (enValue.length !== frValue.length) {
      errors.push(`${path}: array length differs (EN ${enValue.length}, FR ${frValue.length})`)
    }
    for (let i = 0; i < Math.max(enValue.length, frValue.length); i += 1) {
      compare(enValue[i], frValue[i], `${path}[${i}]`)
    }
    return
  }

  if (isRecord(enValue) !== isRecord(frValue) || Array.isArray(enValue) !== Array.isArray(frValue)) {
    errors.push(`${path}: EN and FR value shapes differ`)
  }
}

compare(en, fr)

if (errors.length) {
  console.error(`Content check failed with ${errors.length} issue(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log('EN/FR content keys and values are valid.')
}
