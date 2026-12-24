'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, ShoppingBag, Heart, Sun, Moon, Menu, X } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useBagStore } from '@/store/useBagStore'
import { useUIStore } from '@/store/useUIStore'
import { motion } from 'framer-motion'

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()
  const { items: wishlistItems } = useWishlistStore()
  const { setSearchOpen, setBagOpen } = useUIStore()
  const bagCount = useBagStore((s) => s.items.length)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  // Lock background scroll & close on Escape while mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileMenuOpen])

  const wishlistCount = mounted ? wishlistItems.length : 0

  const navLinks = [
    { name: 'Shop All', href: '/shop' },
    { name: 'Collections', href: '/#collections' },
    { name: 'About', href: '/about' },
  ]

  // Navigate explicitly before unmounting the portaled <Link>,
  // preventing the drawer close from swallowing the first tap on mobile.
  const handleMobileNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    setMobileMenuOpen(false)
    if (href.startsWith('/#') && pathname === '/') {
      const id = href.slice(2)
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return
    }
    router.push(href)
  }

  const mobileMenu =
    mobileMenuOpen && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[80] md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            {/* Full-screen opaque backdrop dimmer */}
            <div
              className="fixed inset-0 bg-black/65"
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Fully opaque solid drawer */}
            <div className="fixed inset-x-0 top-16 bg-background border-b border-border px-5 py-4 shadow-2xl">
              <div className="flex flex-col divide-y divide-border/50">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    prefetch
                    onClick={(e) => handleMobileNav(e, link.href)}
                    className="min-h-[48px] flex items-center text-base font-semibold tracking-wide text-foreground hover:opacity-75"
                  >
                    {link.name}
                  </Link>
                ))}

                <Link
                  href="/wishlist"
                  prefetch
                  onClick={(e) => handleMobileNav(e, '/wishlist')}
                  className="min-h-[48px] flex items-center justify-between text-base font-semibold tracking-wide text-foreground sm:hidden"
                >
                  <span>Wishlist</span>
                  <div className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-foreground/70" />
                    {wishlistCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
                        {wishlistCount}
                      </span>
                    )}
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[48px] flex items-center justify-between text-base font-semibold tracking-wide text-foreground text-left sm:hidden"
                >
                  <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
                  {theme === 'dark' ? <Sun className="h-5 w-5 text-foreground/70" /> : <Moon className="h-5 w-5 text-foreground/70" />}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null

  return (
    <>
      {/* Solid opaque header — eliminates text/image bleed while scrolling */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
        <div className="store-width flex h-16 lg:h-[78px] items-center justify-between">
          {/* Logo with true square aspect ratio (320x319 source) */}
          <div className="flex shrink-0 md:mr-12">
            <Link
              href="/"
              prefetch
              className="min-h-[44px] inline-flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <img
                src="/logo.webp"
                alt="ACS"
                width={32}
                height={32}
                className="h-8 w-8 object-contain invert dark:invert-0 shrink-0"
              />
              <span className="font-bold tracking-tight text-base">ACS</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  prefetch
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-medium tracking-wide transition-colors relative py-1 hover:text-foreground/80 ${
                    isActive ? 'text-foreground' : 'text-foreground/60'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavBorder"
                      className="absolute bottom-0 left-0 h-[1.5px] w-full bg-foreground"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Action Icons — all >= 44x44px touch targets */}
          <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-3 lg:px-4 text-foreground/80 lg:bg-secondary rounded-lg text-sm"
              aria-label="Search items"
            >
              <Search className="h-5 w-5" />
              <span className="hidden lg:block">Search pieces</span>
              <kbd className="hidden lg:block text-xs ml-5">⌘ K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="hidden sm:inline-flex min-w-[44px] min-h-[44px] items-center justify-center text-foreground/70 hover:text-foreground transition-colors rounded-full hover:bg-secondary/80"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <Link
              href="/wishlist"
              prefetch
              className="inline-flex min-w-[44px] min-h-[44px] items-center justify-center relative rounded-full hover:bg-secondary/80 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Your bag"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center relative rounded-full hover:bg-secondary/80 transition-colors"
            >
              <ShoppingBag size={20} />
              {mounted && bagCount > 0 && (
                <span className="absolute top-1 right-1 rounded-full bg-[#cdf950] text-black text-[10px] font-bold size-4 grid place-items-center">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-foreground/80 hover:text-foreground transition-colors rounded-full hover:bg-secondary/80 md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenu}
    </>
  )
}
