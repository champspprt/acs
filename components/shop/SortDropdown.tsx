'use client'

import { useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function SortDropdown() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const activeSort = searchParams.get('sort') || 'newest'

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value && value !== 'newest') {
      params.set('sort', value)
    } else {
      params.delete('sort')
    }
    startTransition(() => {
      router.push(`/shop?${params.toString()}`, { scroll: false })
    })
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <label htmlFor="shop-sort" className="hidden sm:inline text-foreground/60 uppercase tracking-wider font-semibold text-[11px]">
        Sort by
      </label>
      <div className="relative flex items-center">
        <select
          id="shop-sort"
          aria-label="Sort products"
          disabled={isPending}
          value={activeSort}
          onChange={(e) => handleSortChange(e.target.value)}
          className="min-h-[44px] bg-background border border-border px-3 pr-8 rounded-xl text-[13px] font-medium disabled:opacity-60"
        >
          <option value="newest">Newest Drops</option>
          <option value="price_asc">Price: Low - High</option>
          <option value="price_desc">Price: High - Low</option>
        </select>
        {isPending && (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground absolute right-2.5 pointer-events-none" />
        )}
      </div>
    </div>
  )
}
