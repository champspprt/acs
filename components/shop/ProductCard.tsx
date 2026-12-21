'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from '@/components/CatalogImage'
import { Heart, Eye } from 'lucide-react'
import { type Product } from '@/types'
import { useWishlistStore } from '@/store/useWishlistStore'
import { toast } from 'sonner'
import QuickViewModal from './QuickViewModal'

interface ProductCardProps {
  product: Product;
}

// Check if product was created within the last 7 days
function isNewProduct(createdAt: string): boolean {
  const created = new Date(createdAt)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  return created > sevenDaysAgo
}

export default function ProductCard({ product }: ProductCardProps) {
  const { items: wishlistItems, toggleItem } = useWishlistStore()
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [quickViewOpen, setQuickViewOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₦'
  const isWishlisted = mounted && wishlistItems.some((i) => i.product_id === product.id)

  const primaryImage = product.images?.find((img) => img.is_primary) || product.images?.[0]
  // Find a secondary image for the hover swap effect
  const secondaryImage = product.images?.find((img) => !img.is_primary && img.sort_order > 0) || product.images?.[1] || primaryImage

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    toggleItem({
      product_id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      image_url: primaryImage?.url || '',
    })

    if (isWishlisted) {
      toast.success('Removed from wishlist')
    } else {
      toast.success('Added to wishlist')
    }
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setQuickViewOpen(true)
  }

  const isSold = product.status === 'sold'
  const isReserved = product.status === 'reserved'
  const isNew = isNewProduct(product.created_at)

  return (
    <article className="relative min-w-0">
      <Link href={`/shop/${product.slug}`} className="block" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div className="relative aspect-[4/4.85] bg-secondary rounded-xl overflow-hidden mb-3">
          {primaryImage && <Image fill src={hovered && secondaryImage ? secondaryImage.url : primaryImage.url}
            alt={product.title} sizes="(max-width: 700px) 45vw, 25vw" className="object-cover" />}
          {(isNew || isSold || isReserved) && <span className="absolute bottom-2 left-2 bg-background rounded px-2 py-1 uppercase text-[10px] font-bold">
            {isSold ? 'Sold' : isReserved ? 'Reserved' : 'New'}
          </span>}
        </div>
        {product.brand && <small className="text-foreground/65">{product.brand.name}</small>}
        <div className="flex flex-wrap justify-between gap-1 font-bold tracking-tight text-sm sm:text-base my-1">
          <h3 className="break-words max-w-full">{product.title}</h3>
          <span>{currencySymbol}{Number(product.price).toLocaleString('en-IN')}</span>
        </div>
        <small className="text-foreground/65 capitalize">Size {product.size?.toUpperCase() || 'OS'} · {product.condition}</small>
      </Link>
      <button className="absolute left-2 top-2 rounded-full bg-background p-2" onClick={handleQuickView} aria-label="Quick view"><Eye size={17}/></button>
      <button className="absolute right-2 top-2 rounded-full bg-background p-2" onClick={handleWishlistToggle} aria-pressed={isWishlisted} aria-label="Wishlist toggle">
        <Heart size={17} className={isWishlisted?'fill-current':''}/>
      </button>
      <QuickViewModal product={product} isOpen={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </article>
  )
}
