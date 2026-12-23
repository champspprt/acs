'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from '@/components/CatalogImage'
import { Heart } from 'lucide-react'
import { type Product } from '@/types'
import { useWishlistStore } from '@/store/useWishlistStore'
import { toast } from 'sonner'

interface ProductCardProps {
  product: Product
}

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
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'
  const isWishlisted = mounted && wishlistItems.some((i) => i.product_id === product.id)

  const primaryImage = product.images?.find((img) => img.is_primary) || product.images?.[0]
  const secondaryImage =
    product.images?.find((img) => !img.is_primary && img.sort_order > 0) ||
    product.images?.[1]
  const hasSecondary = Boolean(secondaryImage && primaryImage && secondaryImage.url !== primaryImage.url)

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

    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const isSold = product.status === 'sold'
  const isReserved = product.status === 'reserved'
  const isNew = isNewProduct(product.created_at)

  return (
    <article className="group relative min-w-0">
      <Link
        href={`/shop/${product.slug}`}
        prefetch
        className="block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={`relative aspect-[4/4.85] rounded-xl overflow-hidden mb-3 ${
            loaded ? 'bg-secondary' : 'shimmer-bg'
          }`}
        >
          {primaryImage && (
            <Image
              fill
              src={primaryImage.url}
              alt={product.title}
              sizes="(max-width: 700px) 45vw, 25vw"
              onLoad={() => setLoaded(true)}
              className={`object-cover transition-[opacity,transform] duration-300 ease-out ${
                isSold
                  ? 'grayscale-[65%] opacity-60'
                  : isReserved
                    ? 'opacity-85 group-hover:scale-[1.035]'
                    : 'group-hover:scale-[1.035]'
              } ${
                loaded ? (!isSold && hovered && hasSecondary ? 'opacity-0' : isSold ? 'opacity-60' : 'opacity-100') : 'opacity-0'
              }`}
            />
          )}
          {!isSold && hasSecondary && hovered && secondaryImage && (
            <Image
              fill
              src={secondaryImage.url}
              alt=""
              sizes="(max-width: 700px) 45vw, 25vw"
              className="object-cover transition-opacity duration-300 ease-out opacity-100 scale-[1.035]"
            />
          )}
          {isSold && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
              <span className="rounded-full bg-black/80 text-white backdrop-blur-sm px-3.5 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] border border-white/15">
                Sold out
              </span>
            </div>
          )}
          {!isSold && (isNew || isReserved) && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 bg-background/90 backdrop-blur-sm rounded-md px-2 py-1 uppercase text-[10px] font-bold">
              {isReserved && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />}
              {isReserved ? 'Reserved' : 'New'}
            </span>
          )}
        </div>
        {product.brand && <small className="text-foreground/65">{product.brand.name}</small>}
        <div className="flex flex-wrap justify-between gap-1 font-bold tracking-tight text-sm sm:text-base my-1">
          <h3 className={`break-words max-w-full group-hover:underline underline-offset-2 ${isSold ? 'text-foreground/70' : ''}`}>
            {product.title}
          </h3>
          <span className={`tabular-nums ${isSold ? 'text-foreground/45 line-through font-medium' : ''}`}>
            {currencySymbol}
            {Number(product.price).toLocaleString('en-IN')}
          </span>
        </div>
        <small className="text-foreground/65 capitalize">
          Size {product.size?.toUpperCase() || 'OS'} · {product.condition}
        </small>
      </Link>
      <button
        type="button"
        className="absolute right-2 top-2 rounded-full bg-background/90 backdrop-blur-sm p-2 shadow-sm transition-transform duration-150 hover:scale-105 active:scale-90"
        onClick={handleWishlistToggle}
        aria-pressed={isWishlisted}
        aria-label="Wishlist toggle"
      >
        <Heart size={17} className={isWishlisted ? 'fill-current' : ''} />
      </button>
    </article>
  )
}
