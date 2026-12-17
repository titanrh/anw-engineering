import './globals.css'

/**
 * Root layout (locale-agnostic). It loads the global stylesheet so pages that
 * render their own document (the site-wide 404) are styled too. The <html>/<body> tags and the `lang`
 * attribute live in app/[lang]/layout.tsx so each locale renders correctly.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
