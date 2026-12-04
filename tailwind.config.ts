/**
 * ANW Engineering — "Quiet Precision" design tokens.
 *
 * One type family (Inter Tight) + one mono (JetBrains Mono).
 * Ink navy carries dark sections and primary buttons; royal blue is the
 * single accent (links, focus, active states). Gold survives ONLY in the
 * logo mark. Hairlines are 1px at 8–12% navy. No shadows, no gradients.
 */
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0A1F4B', // ink navy — dark sections, primary buttons, headlines
        royal: '#1A3A8A', // single accent — links, hover, focus, active states
        paper: '#FFFFFF',
        mist: '#F3F4F8', // secondary background
        ink: '#1B2233', // body text
        secondary: '#5B6478', // secondary text (AA on white: ~5.9:1)
        hairline: 'rgba(10,31,75,0.12)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      /* Strict type scale — five sizes, tight tracking on display sizes. */
      fontSize: {
        display: ['clamp(2.75rem, 6vw, 5.5rem)', { lineHeight: '1.02', letterSpacing: '-0.03em', fontWeight: '500' }],
        h2: ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '500' }],
        h3: ['1.5rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '500' }],
        copy: ['1.125rem', { lineHeight: '1.6', fontWeight: '400' }],
        small: ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.08em', fontWeight: '500' }],
      },
      maxWidth: {
        shell: '1280px',
        measure: '62ch',
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        md: '4px',
      },
    },
  },
  plugins: [],
}

export default config
