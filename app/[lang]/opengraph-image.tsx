import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getContent } from '@/lib/content'
import { isLocale, type Locale } from '@/lib/i18n'

export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** 72px padding on each side. */
const CONTENT_WIDTH = size.width - 144

const words = (value: string) => value.split(/\s+/).filter(Boolean)

/** Satori lays runs out left-to-right, so reverse the words to read right-to-left. */
const rtlLine = (line: string[]) => [...line].reverse().join(' ')

/** Split a title into two lines, preferring a break before a short connector. */
function splitTitle(titleWords: string[]) {
  const mid = Math.ceil(titleWords.length / 2)
  let pivot = mid
  let best = Number.POSITIVE_INFINITY
  for (let i = 1; i < titleWords.length; i += 1) {
    if (titleWords[i].length > 3) continue
    const distance = Math.abs(i - mid)
    if (distance < best) {
      best = distance
      pivot = i
    }
  }
  return [titleWords.slice(0, pivot), titleWords.slice(pivot)]
}

/**
 * Localized OG / Twitter card (EN, FR, AR): navy, white type, royal rule.
 * Cairo is bundled for Arabic because the renderer rejects the variable Noto
 * file; each Arabic line is right-packed in a flex row.
 */
export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: requestedLang } = await params
  const lang: Locale = isLocale(requestedLang) ? requestedLang : 'en'
  const c = getContent(lang)
  const rtl = lang === 'ar'

  const eyebrowWords = words(c.home.hero.eyebrow)
  const titleLines = rtl
    ? splitTitle(words(c.home.hero.title)).map(rtlLine)
    : [c.home.hero.title]

  const fonts = rtl
    ? await Promise.all(
        [
          { file: 'Cairo-Regular.ttf', weight: 400 as const },
          { file: 'Cairo-Medium.ttf', weight: 500 as const },
        ].map(async ({ file, weight }) => {
          const data = await readFile(join(process.cwd(), 'assets', 'fonts', file))
          return {
            name: 'Cairo',
            data: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer,
            style: 'normal' as const,
            weight,
          }
        })
      )
    : []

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
          fontFamily: rtl ? 'Cairo' : 'Helvetica, Arial, sans-serif',
        }}
      >
        <div
          style={{
            width: CONTENT_WIDTH,
            display: 'flex',
            justifyContent: rtl ? 'center' : 'flex-start',
            fontFamily: rtl ? 'Cairo' : 'Courier New, monospace',
            fontSize: 20,
            letterSpacing: rtl ? 0 : 3,
            textTransform: rtl ? 'none' : 'uppercase',
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          <span>{rtl ? rtlLine(eyebrowWords) : c.home.hero.eyebrow}</span>
        </div>

        <div
          style={{
            marginTop: 28,
            display: 'flex',
            flexDirection: 'column',
            width: CONTENT_WIDTH,
            gap: rtl ? 4 : 0,
            fontSize: rtl ? 76 : 84,
            fontWeight: rtl ? 400 : 500,
            lineHeight: rtl ? 1.3 : 1.02,
            letterSpacing: rtl ? 0 : -2,
          }}
        >
          {titleLines.map((line, i) => (
            <div
              key={i}
              style={{
                width: CONTENT_WIDTH,
                display: 'flex',
                justifyContent: rtl ? 'center' : 'flex-start',
              }}
            >
              <span>{line}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 32,
            width: 64,
            height: 3,
            background: '#1A3A8A',
            alignSelf: rtl ? 'center' : 'flex-start',
          }}
        />

        <div
          style={{
            marginTop: 28,
            width: CONTENT_WIDTH,
            display: 'flex',
            justifyContent: rtl ? 'center' : 'flex-start',
            fontSize: 26,
            color: 'rgba(255,255,255,0.75)',
          }}
        >
          <span>ANW Engineering — Rabat, Morocco</span>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length ? { fonts } : {}),
    }
  )
}
