import type { Metadata, Viewport } from 'next'
import '../globals.css'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/jetbrains-mono'

export const metadata: Metadata = {
  title: { default: 'ANW Admin', template: '%s | ANW Admin' },
  description: 'Private ANW Engineering administration.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  icons: { icon: '/favicon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#0A1F4B',
}

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-mist text-[15px] leading-6 text-ink antialiased">{children}</body>
    </html>
  )
}
