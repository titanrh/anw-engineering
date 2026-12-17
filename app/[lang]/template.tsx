import type { ReactNode } from 'react'
import { PageCurtain } from '@/components/motion/PageCurtain'

/** Re-mounts on every navigation, so the curtain plays per page change. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <PageCurtain />
    </>
  )
}
