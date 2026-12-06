/**
 * Conservative first-pass spam score (0–100). The score is advisory in
 * Phase 1; the review queue and tuning land in Phase 5.
 */
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'tempmail.com',
  'temp-mail.org',
  'throwawaymail.com',
  'yopmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
])

const SPAM_TERMS = [
  'backlink',
  'seo service',
  'guest post',
  'crypto',
  'casino',
  'viagra',
  'forex',
  'betting',
  'escort',
  'replica watch',
  'loan offer',
  'work from home',
]

export type SpamScoreInput = {
  name: string
  company: string
  email: string
  message: string
  sourcePage?: string | null
}

export function scoreSubmission(input: SpamScoreInput): number {
  let score = 0
  const message = input.message.toLowerCase()

  if (input.message.trim().length < 30) score += 10

  const links = (message.match(/https?:\/\//g) ?? []).length
  if (links > 2) score += Math.min(30, links * 5)

  let termHits = 0
  for (const term of SPAM_TERMS) {
    if (message.includes(term)) termHits += 1
  }
  score += Math.min(40, termHits * 8)

  const domain = input.email.split('@')[1]?.toLowerCase() ?? ''
  if (DISPOSABLE_DOMAINS.has(domain)) score += 30

  if (input.name.trim().toLowerCase() === input.company.trim().toLowerCase()) score += 5
  if (!input.sourcePage) score += 5

  return Math.max(0, Math.min(100, score))
}
