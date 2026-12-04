import { ImageResponse } from 'next/og'
import { getContent } from '@/lib/content'
import { isLocale, type Locale } from '@/lib/i18n'

export const runtime = 'edge'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Localized OG / Twitter card (EN + FR): navy, white type, royal rule. */
export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: requestedLang } = await params
  const lang: Locale = isLocale(requestedLang) ? requestedLang : 'en'
  const c = getContent(lang)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '72px',
          background: '#0A1F4B',
          color: 'white',
          fontFamily: 'Helvetica, Arial, sans-serif',
        }}
      >
        <div
          style={{
            fontFamily: 'Courier New, monospace',
            fontSize: 20,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          {c.home.hero.eyebrow}
        </div>
        <div style={{ marginTop: 28, fontSize: 84, fontWeight: 500, lineHeight: 1.02, letterSpacing: -2 }}>
          {c.home.hero.title}
        </div>
        <div
          style={{
            marginTop: 32,
            width: 64,
            height: 3,
            background: '#1A3A8A',
          }}
        />
        <div style={{ marginTop: 28, fontSize: 26, color: 'rgba(255,255,255,0.75)' }}>
          ANW Engineering — Rabat, Morocco
        </div>
      </div>
    ),
    { ...size }
  )
}
