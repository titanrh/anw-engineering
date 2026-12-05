/**
 * Central site configuration — edit here, not in components.
 * Replace each [PLACEHOLDER] with verified company details before launch.
 */
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://anw-engineering.com').replace(/\/+$/, '')

export const siteConfig = {
  name: 'ANW Engineering',
  domain: 'anw-engineering.com',
  url: siteUrl,
  /**
   * Publicly rendered contact address. Kept separate from CONTACT_TO_EMAIL so
   * the private notification recipient is never exposed in the UI or JSON-LD.
   */
  publicEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'contact@anwengineering.com',
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '+212 6 49 52 63 37',
  phones: {
    france: process.env.NEXT_PUBLIC_CONTACT_PHONE_FR || '+33 7 45 37 56 29',
    morocco: process.env.NEXT_PUBLIC_CONTACT_PHONE || '+212 6 49 52 63 37',
  },
  address: {
    street: process.env.NEXT_PUBLIC_OFFICE_ADDRESS || 'Technopark Rabat, 10 Rue Ghandi',
    postalCode: '10000',
    city: 'Rabat',
    country: 'Morocco',
  },
  parisAddress: {
    street: '202 rue de la Convention',
    postalCode: '75015',
    city: 'Paris',
    country: 'France',
  },
  linkedin:
    process.env.NEXT_PUBLIC_LINKEDIN_URL ||
    'https://www.linkedin.com/in/anwar-ouazzani-chahdi-32b788a6/',
  pdf: '/docs/corporate-presentation-2026.pdf',
}

export function isConfiguredEmail(value: string): boolean {
  return !/[\r\n]/.test(value) && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value)
}

export function isSecureExternalUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/**
 * Feature flags.
 * The HTR-PM600 page stays OFF until its content is approved for publication.
 * Set to true to enable /en/htr-pm600 and /fr/htr-pm600.
 */
export const featureFlags = {
  showHtrPage: process.env.NEXT_PUBLIC_FEATURE_HTR === 'true',
}
