/**
 * Client IP extraction. Forwarding headers are only trusted when TRUST_PROXY
 * is explicitly enabled, so a direct request cannot spoof its address.
 */
let warnedAboutProxyTrust = false

function sanitizeIp(value: string): string {
  return value.trim().replace(/[^\da-f:.]/gi, '').slice(0, 64) || 'unknown'
}

export function getClientIp(request: { headers: Headers }): string {
  const trustProxy = /^(1|true|yes|on)$/i.test(process.env.TRUST_PROXY?.trim() ?? '')
  if (!trustProxy) {
    if (process.env.NODE_ENV === 'production' && !warnedAboutProxyTrust) {
      warnedAboutProxyTrust = true
      console.warn('[request-ip] TRUST_PROXY is disabled; rate limiting and admin allow-listing will use a shared "unknown" identity.')
    }
    return 'unknown'
  }

  const realIp = request.headers.get('x-real-ip')
  if (realIp) return sanitizeIp(realIp)

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]
  if (forwarded) return sanitizeIp(forwarded)

  return 'unknown'
}
