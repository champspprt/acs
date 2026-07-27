'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ShoppingBag, ArrowLeft, Users, Layers, HardDrive, Menu, X, Package, Image } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminLogoutButton from './AdminLogoutButton'
import CommandPalette from '@/components/admin/CommandPalette'

interface NavLink {
  href: string
  label: string
  icon: any
}

const navLinks: NavLink[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/banner', label: 'Hero Slide', icon: Image },
  { href: '/admin/storage', label: 'Storage', icon: HardDrive },
  { href: '/admin/waitlist', label: 'Waitlist', icon: Users },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => setIsOpen(!isOpen)

  return (
    <>
      {/* Desktop Sidebar (visible on screens >= md) */}
      <aside className="hidden md:flex flex-col justify-between w-64 border-r border-border/20 p-6 min-h-screen sticky top-0 bg-background/50 backdrop-blur-xs">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/20 pb-4">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider">Store Admin</h2>
              <span className="text-[9px] font-bold text-foreground/45 uppercase tracking-widest">
                ACS Control
              </span>
            </div>
            <CommandPalette />
          </div>

          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                    isActive
                      ? 'bg-foreground text-background font-black shadow-xs'
                      : 'text-foreground/70 hover:text-foreground hover:bg-secondary/40'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-border/20 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-foreground/45 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Storefront</span>
          </Link>
          
          <AdminLogoutButton />
        </div>
      </aside>

      {/* Mobile Top Header (visible on screens < md) */}
      <header className="md:hidden w-full border-b border-border/20 px-4 py-3 flex items-center justify-between bg-background/90 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-2 min-w-0">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider truncate">Store Admin</h2>
            <span className="text-[8px] font-bold text-foreground/45 uppercase tracking-widest block">
              {navLinks.find((l) => l.href === pathname)?.label || 'ACS Control'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CommandPalette />
          <button
            onClick={toggleMenu}
            className="p-2 rounded-sm hover:bg-secondary/40 text-foreground/80 hover:text-foreground transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Slide-out Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={toggleMenu}
              className="fixed inset-0 bg-black z-45 md:hidden"
            />

            {/* Side Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[82vw] max-w-xs bg-background border-r border-border/20 p-5 flex flex-col justify-between z-50 md:hidden pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider">Store Admin</h2>
                    <span className="text-[9px] font-bold text-foreground/45 uppercase tracking-widest">
                      ACS Control
                    </span>
                  </div>
                  <button
                    onClick={toggleMenu}
                    className="p-2 rounded-sm hover:bg-secondary/40 text-foreground/70 hover:text-foreground transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                    aria-label="Close Menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5">
                  {navLinks.map((link) => {
                    const Icon = link.icon
                    const isActive = pathname === link.href
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={toggleMenu}
                        className={`flex items-center gap-3 px-3.5 py-3 text-xs font-bold uppercase tracking-wider rounded-sm transition-all min-h-[44px] ${
                          isActive
                            ? 'bg-foreground text-background font-black'
                            : 'text-foreground/75 hover:text-foreground hover:bg-secondary/40'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5 flex-shrink-0" />
                        <span>{link.label}</span>
                      </Link>
                    )
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-4 border-t border-border/20 pt-5">
                <Link
                  href="/"
                  onClick={toggleMenu}
                  className="flex items-center gap-3 px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-foreground/50 hover:text-foreground transition-colors min-h-[44px]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Storefront</span>
                </Link>
                
                <AdminLogoutButton />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
