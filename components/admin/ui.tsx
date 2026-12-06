import type { ReactNode } from 'react'

const TONES = {
  info: 'border-royal/30 bg-royal/5 text-navy',
  success: 'border-emerald-700/30 bg-emerald-50 text-emerald-900',
  error: 'border-red-800/30 bg-red-50 text-red-900',
} as const

export function Notice({ tone = 'info', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`mb-6 rounded-sm border px-4 py-3 text-sm ${TONES[tone]}`}>
      {children}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <header className="mb-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">{eyebrow}</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-navy">{title}</h1>
      {description ? <p className="mt-2 max-w-2xl text-sm text-secondary">{description}</p> : null}
    </header>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-sm border border-hairline bg-paper p-6 ${className}`}>{children}</section>
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-base font-semibold text-navy">{children}</h2>
}
