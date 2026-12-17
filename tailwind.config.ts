/**
 * ANW Engineering — "Reactor Hall" design tokens.
 *
 * Dark-first: sections pick a tone (.tone-dark / .tone-abyss / .tone-light /
 * .tone-mist, see app/globals.css) and the theme-aware colours below (fg,
 * accent, surface, line) resolve against it, so one component renders on any
 * tone. Fixed brand colours (navy, royal, paper, mist, ink, secondary,
 * hairline) keep their values: the admin area depends on them.
 *
 * Type: Archivo (variable, wdth axis) — wide cuts for display, normal width for
 * reading; JetBrains Mono only for technical tokens (tools, dates, indices).
 */
import type { Config } from 'tailwindcss'

const tone = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Fixed brand + admin palette (unchanged values). */
        navy: '#0A1F4B',
        royal: '#1A3A8A',
        paper: '#FFFFFF',
        mist: '#F3F4F8',
        ink: '#1B2233',
        secondary: '#5B6478',
        hairline: 'rgba(10,31,75,0.12)',
        /* Reactor Hall palette. */
        void: '#040915', // reactor pool depth — base of dark sections
        abyss: '#071430', // raised dark surface
        glow: '#4F8BFF', // Cherenkov blue
        ion: '#7FE7FF', // Cherenkov cyan highlight
        gold: '#C9A24B', // atom mark, rare highlights
        'gold-ink': '#6E5110', // text on gold tints (light sections)
        frost: '#EEF3FF', // light-section tint
        /* Theme-aware (resolve against the section's tone). */
        fg: {
          DEFAULT: tone('fg'),
          body: tone('fg-body'),
          muted: tone('fg-muted'),
          subtle: tone('fg-subtle'),
        },
        accent: {
          DEFAULT: tone('accent'),
          contrast: tone('accent-contrast'),
        },
        surface: {
          DEFAULT: tone('surface'),
          raised: tone('surface-raised'),
        },
        danger: tone('danger'), // form errors, per tone
        line: 'var(--line)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      /* Type scale (≈1.25 ratio, fluid at the display end). */
      fontSize: {
        mega: ['clamp(2.25rem, 7.2vw, 7.25rem)', { lineHeight: '0.96', letterSpacing: '-0.035em', fontWeight: '640' }],
        display: ['clamp(2.25rem, 5.4vw, 5rem)', { lineHeight: '1', letterSpacing: '-0.03em', fontWeight: '620' }],
        h2: ['clamp(1.875rem, 3.6vw, 3.25rem)', { lineHeight: '1.06', letterSpacing: '-0.025em', fontWeight: '600' }],
        h3: ['clamp(1.25rem, 1.6vw, 1.5rem)', { lineHeight: '1.2', letterSpacing: '-0.015em', fontWeight: '600' }],
        lead: ['clamp(1.125rem, 1.5vw, 1.3125rem)', { lineHeight: '1.55', fontWeight: '400' }],
        copy: ['1.0625rem', { lineHeight: '1.65', fontWeight: '400' }],
        small: ['0.875rem', { lineHeight: '1.5', fontWeight: '500' }],
        micro: ['0.75rem', { lineHeight: '1.45', letterSpacing: '0.02em', fontWeight: '500' }],
      },
      maxWidth: {
        shell: '1320px',
        measure: '64ch',
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        md: '4px',
        panel: '1.25rem',
        sheet: '2.25rem',
      },
      boxShadow: {
        /* The lit stage on a rail (Timeline, LifecycleScroller). */
        node: '0 0 0 6px rgba(127,231,255,0.15), 0 0 24px rgba(127,231,255,0.9)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        'kw-rise': {
          from: { transform: 'translate3d(0, 110%, 0) rotate(4deg)' },
          to: { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translate3d(0, 18px, 0)' },
          to: { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        'draw-x': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        'slow-zoom': { from: { transform: 'scale(1.12)' }, to: { transform: 'scale(1)' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        'scroll-cue': {
          '0%': { transform: 'scaleY(0)', transformOrigin: 'top' },
          '45%': { transform: 'scaleY(1)', transformOrigin: 'top' },
          '55%': { transform: 'scaleY(1)', transformOrigin: 'bottom' },
          '100%': { transform: 'scaleY(0)', transformOrigin: 'bottom' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.6)', opacity: '0.7' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
      },
      animation: {
        'kw-rise': 'kw-rise 1s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'draw-x': 'draw-x 1.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slow-zoom': 'slow-zoom 9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'spin-slow': 'spin-slow 24s linear infinite',
        'scroll-cue': 'scroll-cue 2.4s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        'pulse-ring': 'pulse-ring 2.6s cubic-bezier(0.22, 1, 0.36, 1) infinite',
      },
    },
  },
  plugins: [],
}

export default config
