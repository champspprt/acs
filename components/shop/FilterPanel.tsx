'use client'

import { useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { type Category, type Brand } from '@/types'
import { Loader2, SlidersHorizontal } from 'lucide-react'

interface FilterPanelProps {
  categories: Category[]
  brands: Brand[]
}

export default function FilterPanel({ categories, brands }: FilterPanelProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const activeCategory = searchParams.get('category') || ''
  const activeBrand = searchParams.get('brand') || ''
  const activeCondition = searchParams.get('condition') || ''
  const activeStatus = searchParams.get('status') || ''
  const activeSize = searchParams.get('size') || ''

  const sizes = [...new Set(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'OS', activeSize].filter(Boolean))]
  const conditions = [
    { label: 'New', value: 'new' },
    { label: 'Excellent', value: 'excellent' },
    { label: 'Good', value: 'good' },
    { label: 'Fair', value: 'fair' },
  ]

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    startTransition(() => {
      router.push(`/shop?${params.toString()}`, { scroll: false })
    })
  }

  const clearAllFilters = () => {
    startTransition(() => {
      router.push('/shop', { scroll: false })
    })
  }

  const hasActiveFilters = Boolean(
    activeCategory || activeBrand || activeCondition || activeSize || activeStatus,
  )

  return (
    <div className={`space-y-6 flex-shrink-0 w-full md:w-64 transition-opacity ${isPending ? 'opacity-60' : ''}`}>
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-border/40">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        </h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="min-h-[44px] px-3 text-[11px] uppercase font-bold text-foreground/65 hover:text-foreground transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Availability */}
      <div>
        <label htmlFor="filter-availability" className="block text-sm font-semibold">
          Availability
        </label>
        <select
          id="filter-availability"
          aria-label="Filter by availability"
          value={activeStatus}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="w-full min-h-[44px] rounded-xl border border-border bg-background px-3 mt-2 text-sm font-normal"
        >
          <option value="">All</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      {/* Categories */}
      <div className="space-y-1">
        <h4 className="text-sm font-semibold mb-1.5">Categories</h4>
        <button
          type="button"
          onClick={() => updateFilter('category', '')}
          className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
            !activeCategory ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat.id}
            onClick={() => updateFilter('category', cat.slug)}
            className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
              activeCategory === cat.slug ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Brands */}
      <div className="space-y-1">
        <h4 className="text-sm font-semibold mb-1.5">Brands</h4>
        <button
          type="button"
          onClick={() => updateFilter('brand', '')}
          className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
            !activeBrand ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
          }`}
        >
          All Brands
        </button>
        {brands.map((br) => (
          <button
            type="button"
            key={br.id}
            onClick={() => updateFilter('brand', br.slug)}
            className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
              activeBrand === br.slug ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
            }`}
          >
            {br.name}
          </button>
        ))}
      </div>

      {/* Sizes */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-semibold">Size</h4>
        <div className="grid grid-cols-4 gap-2">
          {sizes.map((sz) => (
            <button
              type="button"
              key={sz}
              onClick={() => updateFilter('size', activeSize === sz ? '' : sz)}
              className={`min-h-[44px] border text-xs font-semibold uppercase transition-all rounded-lg flex items-center justify-center ${
                activeSize === sz
                  ? 'bg-foreground text-background border-foreground'
                  : 'border-border hover:border-foreground/40 text-foreground/80'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Conditions */}
      <div className="space-y-1">
        <h4 className="text-sm font-semibold mb-1.5">Condition</h4>
        <button
          type="button"
          onClick={() => updateFilter('condition', '')}
          className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
            !activeCondition ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
          }`}
        >
          All Conditions
        </button>
        {conditions.map((cond) => (
          <button
            type="button"
            key={cond.value}
            onClick={() => updateFilter('condition', cond.value)}
            className={`w-full min-h-[44px] px-2 rounded-lg text-sm text-left flex items-center transition-colors ${
              activeCondition === cond.value ? 'font-bold bg-secondary text-foreground' : 'text-foreground/70 hover:bg-secondary/50 hover:text-foreground'
            }`}
          >
            {cond.label}
          </button>
        ))}
      </div>
    </div>
  )
}
