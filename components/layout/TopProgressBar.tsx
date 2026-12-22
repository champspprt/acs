'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

/**
 * Lightweight 2px lime navigation progress bar (zero dependencies).
 * Gives shoppers instant 0ms feedback when tapping links on mobile/4G.
 */
export default function TopProgressBar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<number | null>(null)
  const hideRef = useRef<number | null>(null)
  const navKey = `${pathname}?${searchParams?.toString() ?? ''}`
  const prevKeyRef = useRef(navKey)

  const clearTimers = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    if (hideRef.current) window.clearTimeout(hideRef.current)
    timerRef.current = null
    hideRef.current = null
  }

  // Complete bar when route changes
  useEffect(() => {
    if (prevKeyRef.current !== navKey) {
      prevKeyRef.current = navKey
      clearTimers()
      setProgress(100)
      hideRef.current = window.setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 200)
    }
  }, [navKey])

  // Start bar immediately on same-origin internal link clicks
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const anchor = (e.target as HTMLElement | null)?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || anchor.target === '_blank' || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return

      let dest: URL
      try {
        dest = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (dest.origin !== window.location.origin) return

      const currentFull = `${window.location.pathname}${window.location.search}`
      const nextFull = `${dest.pathname}${dest.search}`
      if (currentFull === nextFull) return

      clearTimers()
      setVisible(true)
      setProgress(18)

      timerRef.current = window.setInterval(() => {
        setProgress((p) => (p < 88 ? p + Math.max(2, (88 - p) * 0.16) : p))
      }, 140)

      // Safety auto-hide if navigation is aborted
      hideRef.current = window.setTimeout(() => {
        clearTimers()
        setVisible(false)
        setProgress(0)
      }, 10000)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      clearTimers()
    }
  }, [])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[100] h-[2.5px] pointer-events-none"
    >
      <div
        className="h-full bg-[#cdf950] shadow-[0_0_8px_rgba(205,249,80,0.6)] transition-[width,opacity] duration-200 ease-out"
        style={{ width: `${progress}%`, opacity: progress === 100 ? 0.9 : 1 }}
      />
    </div>
  )
}
