'use client'

import { useState } from 'react'
import Link from 'next/link'
import ProductCard from '@/components/shop/ProductCard'
import type { Product } from '@/types'

export default function SizeFilteredSections({ newArrivals, featuredProducts }: {
  newArrivals: Product[], featuredProducts: Product[]
}) {
  const [size, setSize] = useState('')
  const sizes = [...new Set([...newArrivals, ...featuredProducts].map((p) => p.size?.toUpperCase() || '').filter(Boolean))]
  const fits = (p: Product) => !size || p.size?.toUpperCase() === size
  const rank: Record<string, number> = { available: 0, reserved: 1, sold: 2 }
  const sortByStatus = (list: Product[]) =>
    [...list].sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3))
  const arrivals = sortByStatus(newArrivals.filter(fits)).slice(0, 4)
  const picks = sortByStatus(featuredProducts.filter((p) => fits(p) && !arrivals.some((a) => a.id === p.id))).slice(0, 4)
  const grid = (list: Product[]) => (
    <div key={size || 'all'} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-8 stagger-grid">
      {list.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )

  return (
    <section className="space-y-6 mt-10 scroll-mt-24" id="new-arrivals">
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <h2 className="shop-title">New arrivals</h2>
        <div className="flex items-center flex-wrap gap-1.5">
          <span className="text-xs text-foreground/65 mr-1">Shop by size</span>
          {['', ...sizes].map((s) => (
            <button key={s} className="size-btn" aria-pressed={s === size} onClick={() => setSize(s)}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>
      {arrivals.length ? grid(arrivals) : <p className="text-sm text-foreground/65">No new arrivals in this selection.</p>}
      {picks.length > 0 && (
        <>
          <h2 className="shop-title pt-5">Curator’s picks</h2>
          {grid(picks)}
        </>
      )}
      <Link
        href={size ? '/shop?size=' + encodeURIComponent(size) : '/shop'}
        prefetch
        className="inline-flex text-sm font-semibold underline underline-offset-4 hover:opacity-75 transition-opacity"
      >
        Shop all {size && 'in ' + size}
      </Link>
    </section>
  )
}
