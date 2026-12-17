'use client'

/** Global error boundary (500) — must render its own html/body. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <head>
        <title>Something went wrong | ANW Engineering</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#040915', color: '#F4F7FF' }}>
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '12rem 1.5rem 8rem' }}>
          <p style={{ fontFamily: 'monospace', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#A0AECE' }}>
            500
          </p>
          <h1 style={{ fontSize: 'clamp(2.75rem, 6vw, 5.5rem)', fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.02, margin: '1.25rem 0 0' }}>
            Something went wrong.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: '#A0AECE', marginTop: '1.5rem' }}>
            An unexpected error occurred. Please try again.
          </p>
          <button
            onClick={() => reset()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: 48,
              padding: '0 2rem',
              marginTop: '2.5rem',
              background: '#6EA0FF',
              color: '#040915',
              border: 'none',
              cursor: 'pointer',
              borderRadius: 9999,
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
