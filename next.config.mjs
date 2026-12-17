// Next.js development (React Refresh) evaluates strings; production never does.
const devEval = process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'"
const publicCsp = `default-src 'self'; script-src 'self' 'unsafe-inline'${devEval}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // Emit metadata directly inside <head> for all clients/crawlers (no body streaming).
  htmlLimitedBots: /.*/,
  // Built-in node:sqlite module: keep external instead of bundling in webpack.
  serverExternalPackages: ['node:sqlite'],
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: false,
    remotePatterns: [],
  },
  experimental: {
    middlewareClientMaxBodySize: 12 * 1024 * 1024,
  },
  async headers() {
    const adminHeaders = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      { key: 'Cache-Control', value: 'no-store, max-age=0' },
    ]
    return [
      {
        source: '/admin',
        headers: adminHeaders,
      },
      {
        source: '/admin/:path*',
        headers: adminHeaders,
      },
      {
        source: '/api/admin/:path*',
        headers: adminHeaders,
      },
      {
        source: '/api/bootstrap/:path*',
        headers: adminHeaders,
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: publicCsp,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
