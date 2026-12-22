'use client'

import { ShoppingBag } from 'lucide-react'
import { useBagStore } from '@/store/useBagStore'
import { useUIStore } from '@/store/useUIStore'
import type { Product } from '@/types'

export default function MobileAddToBagBar({
  product,
  currencySymbol,
}: {
  product: Product
  currencySymbol: string
}) {
  const add = useBagStore((state) => state.addItem)
  const open = useUIStore((state) => state.setBagOpen)

  if (product.status !== 'available') return null

  const handleAdd = () => {
    const cover = product.images?.find((i) => i.is_primary) ?? product.images?.[0]
    add({
      product_id: product.id,
      title: product.title,
      slug: product.slug,
      price: Number(product.price),
      image_url: cover?.url || '',
      size: product.size,
      brand_name: product.brand?.name || null,
    })
    open(true)
  }

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur-lg px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-muted-foreground truncate">
          {product.size ? `Size ${product.size.toUpperCase()}` : '1-of-1 piece'}
        </div>
        <div className="text-lg font-bold tabular-nums leading-tight">
          {currencySymbol}
          {Number(product.price).toLocaleString('en-IN')}
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="lime-btn !min-h-[44px] !px-5 shrink-0"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>Add to bag</span>
      </button>
    </div>
  )
}
