/**
 * Design-token contrast test.
 *
 * The redesign themes sections with CSS variables (.tone-dark, .tone-abyss,
 * .tone-light, .tone-mist in app/globals.css). Each tone declares
 * space-separated RGB triplets, e.g. `--surface: 4 9 21;`. This test reads
 * those blocks and checks WCAG 2.1 contrast for every text role:
 *   --fg on --surface        ≥ 7   (AAA headings)
 *   --fg-body on --surface   ≥ 7   (AAA body text)
 *   --fg-muted on --surface  ≥ 4.5 (AA body text)
 *   --accent on --surface    ≥ 4.5 (AA links)
 *   --fg on --surface-raised ≥ 4.5 (cards)
 *   --fg-muted on --surface-raised ≥ 4.5
 *   --danger on --surface    ≥ 4.5 (form errors)
 */
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const TONES = ['tone-dark', 'tone-abyss', 'tone-light', 'tone-mist']
const failures = []
let checks = 0

function block(tone) {
  const match = css.match(new RegExp(`\\.${tone}\\s*\\{([^}]*)\\}`))
  return match ? match[1] : null
}

function triplet(body, name) {
  const match = body.match(new RegExp(`--${name}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)\\s*;`))
  return match ? match.slice(1, 4).map(Number) : null
}

function luminance([r, g, b]) {
  const channel = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const pairs = [
  ['fg', 'surface', 7],
  ['fg-body', 'surface', 7],
  ['fg-muted', 'surface', 4.5],
  ['accent', 'surface', 4.5],
  ['fg', 'surface-raised', 4.5],
  ['fg-muted', 'surface-raised', 4.5],
  ['danger', 'surface', 4.5],
]

for (const tone of TONES) {
  const body = block(tone)
  if (!body) {
    failures.push(`.${tone} block missing from app/globals.css`)
    continue
  }
  for (const [text, bg, min] of pairs) {
    checks += 1
    const fg = triplet(body, text)
    const surface = triplet(body, bg)
    if (!fg || !surface) {
      failures.push(`.${tone}: --${text} or --${bg} missing or not an "R G B" triplet`)
      continue
    }
    const ratio = contrast(fg, surface)
    if (ratio < min) {
      failures.push(`.${tone}: --${text} on --${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`)
    }
  }
}

if (failures.length) {
  console.error(`Contrast test failed (${failures.length} issue(s)):`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  console.log(`Contrast test passed: ${checks}/${checks} tone pairs meet WCAG thresholds.`)
}
