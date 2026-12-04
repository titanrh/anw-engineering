/**
 * Root layout (locale-agnostic). The <html>/<body> tags and the `lang`
 * attribute live in app/[lang]/layout.tsx so each locale renders correctly.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
