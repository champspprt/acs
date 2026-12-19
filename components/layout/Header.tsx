'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, ShoppingBag, Heart, Sun, Moon, Menu, X } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useBagStore } from '@/store/useBagStore'
import { useUIStore } from '@/store/useUIStore'
import { AnimatePresence, motion } from 'framer-motion'

export default function Header() {
  const pathname = usePathname()
  const { theme, toggleTheme } = useTheme()
  const { items: wishlistItems } = useWishlistStore()
  const { setSearchOpen, setBagOpen } = useUIStore()
  const bagCount = useBagStore(s=>s.items.length)
  
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on page change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  const wishlistCount = mounted ? wishlistItems.length : 0

  const navLinks = [
    { name: 'Shop All', href: '/shop' },
    { name: 'Collections', href: '/#collections' },
    { name: 'About', href: '/about' },
  ]

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-all duration-300"
      >
        <div className="store-width flex h-16 lg:h-[78px] items-center justify-between">
          {/* Logo */}
          <div className="flex shrink-0 md:mr-12">
            <Link href="/" className="hover:opacity-80 transition-opacity flex items-center">
              <img
                src="/logo.png"
                alt="ACS Logo"
                className="h-8 w-[78px] md:w-[95px] object-cover invert dark:invert-0 transition-all duration-300 ease-in-out"
              />
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.name}
                  href={link.href} onClick={()=>setMobileMenuOpen(false)}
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

          {/* Action Icons */}
          <div className="flex flex-1 items-center justify-end space-x-0.5 sm:space-x-2">
            {/* Search Button */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-3 p-2 lg:px-4 text-foreground/75 lg:bg-secondary rounded-lg text-sm"
              aria-label="Search items"
            >
              <Search className="h-5 w-5" /><span className="hidden lg:block">Search pieces</span><kbd className="hidden lg:block text-xs ml-5">⌘ K</kbd>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="hidden sm:inline-flex p-2 text-foreground/60 hover:text-foreground transition-colors rounded-full hover:bg-secondary/80 focus:outline-none"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className="inline-flex p-2 relative"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background animate-fade-in">
                  {wishlistCount}
                </span>
              )}
            </Link>



            <button onClick={()=>setBagOpen(true)} aria-label="Your bag" className="p-2 relative">
              <ShoppingBag size={20}/>
              {mounted && bagCount > 0 && <span className="absolute top-0 right-0 rounded-full bg-[#cdf950] text-black text-[10px] font-bold size-4">{bagCount}</span>}
            </button>
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-foreground/60 hover:text-foreground transition-colors rounded-full hover:bg-secondary/80 focus:outline-none md:hidden"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-30 border-b border-border bg-background px-4 py-6 md:hidden shadow-lg"
          >
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href} onClick={()=>setMobileMenuOpen(false)}
                  className="text-base font-semibold tracking-wide text-foreground/80 hover:text-foreground py-2 border-b border-border/45"
                >
                  {link.name}
                </Link>
              ))}

              {/* Wishlist Link inside mobile menu */}
              <Link
                href="/wishlist"
                className="flex items-center justify-between text-base font-semibold tracking-wide text-foreground/80 hover:text-foreground py-2 border-b border-border/45 sm:hidden"
              >
                <span>Wishlist</span>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-foreground/60" />
                  {wishlistCount > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
                      {wishlistCount}
                    </span>
                  )}
                </div>
              </Link>

              {/* Theme Toggle Button inside mobile menu */}
              <button
                onClick={toggleTheme}
                className="flex items-center justify-between text-base font-semibold tracking-wide text-foreground/80 hover:text-foreground py-2 text-left sm:hidden"
              >
                <span>Theme</span>
                {theme === 'dark' ? <Sun className="h-5 w-5 text-foreground/60" /> : <Moon className="h-5 w-5 text-foreground/60" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
