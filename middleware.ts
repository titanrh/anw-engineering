import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import en from '@/content/en.json'
import fr from '@/content/fr.json'
import ar from '@/content/ar.json'
import { isLocale } from '@/lib/i18n'
import { featureFlags, siteConfig } from '@/lib/site'

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]!)
}

/**
 * Locale request context and disabled-feature response. The root path defaults
 * to English; all other routes pass through with a locale hint for the 404s.
 */
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  if (path === '/') return NextResponse.redirect(new URL('/en', request.url))

  const locale = path.split('/')[1]
  const lang = isLocale(locale) ? locale : 'en'

  if (!featureFlags.showHtrPage && /^\/(en|fr|ar)\/htr-pm600\/?$/.test(path)) {
    const c = lang === 'fr' ? fr : lang === 'ar' ? ar : en
    const nf = c.notFound
    const title = escapeHtml(nf.title)
    const text = escapeHtml(nf.text)
    const home = escapeHtml(nf.home)
    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0A1F4B"><title>${title} | ${siteConfig.name}</title><style>*{box-sizing:border-box}body{margin:0;background:#fff;color:#0A1F4B;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:1280px;margin:0 auto;padding:clamp(7rem,20vh,12rem) 24px 8rem}.eyebrow{font:12px/1.5 ui-monospace,SFMono-Regular,monospace;letter-spacing:.08em;color:#5B6478}h1{max-width:16ch;margin:20px 0 0;font-size:clamp(44px,6vw,88px);font-weight:500;letter-spacing:-.03em;line-height:1.02}p.copy{max-width:62ch;margin:24px 0 0;color:#5B6478;font-size:18px;line-height:1.6}a{display:inline-flex;align-items:center;min-height:48px;margin-top:40px;padding:0 32px;background:#0A1F4B;color:#fff;text-decoration:none;border-radius:2px;font-size:15px}a:focus-visible{outline:2px solid #1A3A8A;outline-offset:3px}</style></head><body><main><p class="eyebrow">404</p><h1>${title}</h1><p class="copy">${text}</p><a href="/${lang}">${home}</a></main></body></html>`
    const response = new NextResponse(html, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    response.headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    return response
  }

  const requestHeaders = new Headers(request.headers)
  if (isLocale(locale)) requestHeaders.set('x-anw-locale', locale)
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ['/:path*'],
}
