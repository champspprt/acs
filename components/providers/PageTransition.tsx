'use client'

import { usePathname } from 'next/navigation'
import { type ReactNode } from 'react'

interface PageTransitionProps {
  children: ReactNode
}

// Non-blocking GPU CSS enter transition — avoids Framer Motion's `mode="wait"`
// which previously delayed every route navigation by 250ms+.
export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()

  return (
    <div key={pathname} className="store-page-enter">
      {children}
    </div>
  )
}
