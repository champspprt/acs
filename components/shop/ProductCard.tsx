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
  eager?: boolean
}

function isNewProduct(createdAt: string): boolean {
  const created = new Date(createdAt)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  return created > sevenDaysAgo
}

export default function ProductCard({ product, eager = false }: ProductCardProps) {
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

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches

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
    <article className="group relative min-w-0 flex flex-col h-full">
      <Link
        href={`/shop/${product.slug}`}
        prefetch
        className="flex flex-col h-full"
        onMouseEnter={() => {
          if (canHover() && !isSold) setHovered(true)
        }}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={`relative aspect-[4/4.85] rounded-xl overflow-hidden mb-3 shrink-0 ${
            loaded ? 'bg-secondary' : 'shimmer-bg'
          }`}
        >
          {primaryImage && (
            <Image
              fill
              src={primaryImage.url}
              alt={product.title}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'low' : undefined}
              sizes="(max-width: 700px) 46vw, 25vw"
              onLoad={() => setLoaded(true)}
              onError={() => setLoaded(true)}
              className={`object-cover transition-[opacity,transform] duration-300 ease-out ${
                isSold
                  ? 'grayscale-[65%] opacity-60'
                  : hovered && hasSecondary
                    ? 'opacity-0'
                    : isReserved
                      ? 'opacity-85 group-hover:scale-[1.03]'
                      : 'opacity-100 group-hover:scale-[1.03]'
              }`}
            />
          )}
          {!isSold && hasSecondary && hovered && secondaryImage && (
            <Image
              fill
              src={secondaryImage.url}
              alt=""
              sizes="(max-width: 700px) 46vw, 25vw"
              className="object-cover transition-opacity duration-300 ease-out opacity-100 scale-[1.03]"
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
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 bg-background/95 rounded-md px-2 py-1 uppercase text-[10px] font-bold">
              {isReserved && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />}
              {isReserved ? 'Reserved' : 'New'}
            </span>
          )}
        </div>

        {/* Consistent stacked layout so 2-column rows stay perfectly aligned */}
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-[11px] font-medium text-foreground/60 uppercase tracking-wider truncate min-h-[16px]">
            {product.brand?.name || '\u00A0'}
          </span>
          <h3
            className={`font-semibold tracking-tight text-[13.5px] sm:text-[15px] leading-snug line-clamp-2 min-h-[2.6em] mt-0.5 group-hover:underline underline-offset-2 ${
              isSold ? 'text-foreground/70' : ''
            }`}
          >
            {product.title}
          </h3>
          <div className="mt-auto pt-1.5 flex items-baseline justify-between gap-2">
            <span
              className={`font-bold tabular-nums text-[14px] sm:text-[15px] ${
                isSold ? 'text-foreground/45 line-through font-medium' : ''
              }`}
            >
              {currencySymbol}
              {Number(product.price).toLocaleString('en-IN')}
            </span>
            <small className="text-[11.5px] text-foreground/65 capitalize truncate">
              {product.size?.toUpperCase() || 'OS'} · {product.condition}
            </small>
          </div>
        </div>
      </Link>

      {/* >= 44x44px touch target */}
      <button
        type="button"
        className="absolute right-1.5 top-1.5 w-11 h-11 rounded-full grid place-items-center transition-transform duration-150 active:scale-90"
        onClick={handleWishlistToggle}
        aria-pressed={isWishlisted}
        aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
      >
        <span className="w-9 h-9 rounded-full bg-background/95 shadow-sm grid place-items-center">
          <Heart size={16} className={isWishlisted ? 'fill-current' : ''} />
        </span>
      </button>
    </article>
  )
}
