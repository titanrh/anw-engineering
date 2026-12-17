/**
 * Optional admin network allow-list. Set ADMIN_ALLOWED_IPS to a comma or
 * space separated list of exact IPv4/IPv6 addresses and IPv4 CIDR ranges.
 * An empty value means "allow any network" (authentication still applies).
 */
function normalizeIp(value: string): string {
  const ip = value.trim().toLowerCase()
  return ip.startsWith('::ffff:') && ip.includes('.') ? ip.slice('::ffff:'.length) : ip
}

function ipv4ToInt(value: string): number | null {
  const parts = value.split('.')
  if (parts.length !== 4) return null
  let result = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const octet = Number(part)
    if (octet > 255) return null
    result = result * 256 + octet
  }
  return result
}

function matchesEntry(ip: string, entry: string): boolean {
  const normalizedEntry = normalizeIp(entry)
  if (normalizedEntry === ip) return true
  if (!normalizedEntry.includes('/') || !ip.includes('.')) return false

  const [network, prefixRaw] = normalizedEntry.split('/')
  const prefix = Number(prefixRaw)
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false
  const networkInt = ipv4ToInt(network)
  const ipInt = ipv4ToInt(ip)
  if (networkInt === null || ipInt === null) return false
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  return (networkInt & mask) === (ipInt & mask)
}

export function adminAllowlist(): string[] {
  const raw = process.env.ADMIN_ALLOWED_IPS?.trim() || process.env.ADMIN_IP_ALLOWLIST?.trim() || ''
  return raw
    .split(/[\s,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
}

export function isIpAllowed(ip: string, allowlist = adminAllowlist()): boolean {
  if (allowlist.length === 0) return true
  const candidate = normalizeIp(ip || 'unknown')
  if (candidate === 'unknown') return false
  return allowlist.some((entry) => matchesEntry(candidate, entry))
}
