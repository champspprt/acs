'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'

export default function MobileFilterDrawer({
  children,
  resultCount,
}: {
  children: ReactNode
  resultCount: number
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full h-11 px-4 rounded-xl border border-border bg-secondary/40 flex items-center justify-between text-xs font-bold uppercase tracking-wider active:scale-[0.99] transition-transform"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
        </span>
        <span className="text-muted-foreground tabular-nums">{resultCount} items</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="Product filters">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full max-h-[85dvh] bg-background border-t border-border rounded-t-2xl flex flex-col shadow-2xl store-page-enter">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-bold uppercase tracking-wider">Filters</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="w-8 h-8 rounded-lg hover:bg-secondary grid place-items-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

            <div className="px-5 py-3.5 border-t border-border pb-[max(14px,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="lime-btn w-full !min-h-[44px]"
              >
                Show {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
