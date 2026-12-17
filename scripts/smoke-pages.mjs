/**
 * Public-page smoke test for the redesign. Requires a running server
 * (BASE_URL, default http://localhost:3000).
 *
 * For every locale × route it checks:
 *  - HTTP 200 and exactly one <h1>
 *  - no inline `opacity:0` inside <main> (content visible without JS / to crawlers)
 *  - the redesign's shell is wired: body has the `site tone-dark` classes,
 *    <main> uses scroll reveals, and the motion pause control is present
 *  - no horizontal-overflow offenders: no `w-screen` inside <main>
 */
const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const locales = ['en', 'fr', 'ar']
const routes = [
  '',
  '/about',
  '/expertise',
  '/how-we-work',
  '/engagement-models',
  '/engagement-models/dedicated-centre',
  '/quality',
  '/catalogue',
  '/contact',
  '/news',
  '/legal/privacy',
  '/legal/legal-notice',
  '/legal/cookies',
]

const failures = []
let ok = 0
const total = locales.length * routes.length

for (const lang of locales) {
  for (const route of routes) {
    const path = `/${lang}${route}`
    const problems = []
    let html = ''
    try {
      const res = await fetch(`${BASE_URL}${path}`, { redirect: 'manual' })
      if (res.status !== 200) problems.push(`status ${res.status}`)
      html = await res.text()
    } catch (error) {
      problems.push(`request failed: ${error.message}`)
    }

    if (html) {
      const h1Count = (html.match(/<h1[\s>]/g) || []).length
      if (h1Count !== 1) problems.push(`${h1Count} <h1> elements`)

      const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ''
      if (!main) problems.push('no <main>')
      if (/opacity:\s*0(?![.\d])/.test(main)) problems.push('inline opacity:0 inside <main>')
      if (!/<body[^>]*class="[^"]*\btone-dark\b/.test(html)) problems.push('body lacks tone-dark')
      if (!/<body[^>]*class="[^"]*\bsite\b/.test(html)) problems.push('body lacks site class')
      if (!html.includes('data-motion-toggle')) problems.push('no motion pause control')
      if (!main.includes('data-reveal')) problems.push('no data-reveal in <main>')
      if (/\bw-screen\b/.test(main)) problems.push('w-screen inside <main> (overflow risk)')
    }

    if (problems.length) failures.push(`${path}: ${problems.join('; ')}`)
    else ok += 1
  }
}

if (failures.length) {
  console.error(`Smoke test: ${ok}/${total} pages OK. Failures:`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  console.log(`Smoke test: ${ok}/${total} pages OK.`)
}
