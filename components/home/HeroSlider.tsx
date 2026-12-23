'use client'

import { useState } from 'react'
import Image from '@/components/CatalogImage'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { HeroSlide } from '@/lib/data/hero-slides'
import type { Product } from '@/types'

export type { HeroSlide }

export default function HeroSlider({ slides, featured }: { slides: HeroSlide[], featured?: Product }) {
  const [index, setIndex] = useState(0)
  const cover = featured?.images?.find((image) => image.is_primary) ?? featured?.images?.[0]
  const count = slides.length + (cover ? 1 : 0)
  const active = index % Math.max(count, 1)
  const slide = slides[active - (cover ? 1 : 0)]
  const product = !slide && cover ? featured : undefined
  const title = product?.title || slide?.titleLine1 || 'Vintage'
  const line = product ? '' : slide?.titleLine2 ?? 'Essentials'
  const image = slide?.image || cover?.url || '/hero_bg.webp'
  const href = product ? '/shop/' + product.slug : slide?.ctaHref || '/shop'
  const heading = slide && !/[\p{L}\p{N}]/u.test(title + line) ? '' : title
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'

  return (
    <section className="drop-hero">
      <Image
        key={image}
        src={image}
        alt={heading || 'ACS'}
        fill
        sizes="100vw"
        priority
        fetchPriority="high"
        className="object-cover object-[center_42%] hero-content-enter"
      />
      <div key={active} className="store-width relative flex flex-col items-start py-8 hero-content-enter">
        {heading && (
          <>
            <p className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-[.16em] text-[#cdf950]">
              <span className="rounded-full bg-current size-2" />
              {slide?.subtitle || 'Featured drop'}
            </p>
            <h1 className={heading.length + line.length > 22 ? 'long-title' : ''}>
              {heading}
              {line && (
                <>
                  <br />
                  {line}
                </>
              )}
              <span className="text-[#cdf950]">.</span>
            </h1>
          </>
        )}
        {product && (
          <div className="flex items-center gap-3 text-sm sm:text-base divide-x divide-white/40">
            <strong className="pr-3 text-xl tabular-nums">
              {currency}
              {Number(product.price).toLocaleString('en-IN')}
            </strong>
            {product.size && <span className="pr-3 uppercase">Size {product.size}</span>}
            <span className="capitalize">{product.condition}</span>
          </div>
        )}
        {slide?.description && <p className="max-w-md text-sm">{slide.description}</p>}
        <div className="flex items-center gap-6 mt-6">
          <Link className="lime-btn" href={href} prefetch>
            {product ? 'View piece' : slide?.ctaText || 'Shop all'}
            <ArrowUpRight size={19} />
          </Link>
          {(product || slide?.secondaryCtaHref) && (
            <Link
              className="hidden sm:flex text-sm font-semibold items-center gap-2 hover:opacity-80 transition-opacity"
              href={slide?.secondaryCtaHref || '/shop'}
              prefetch
            >
              {slide?.secondaryCtaText || 'Shop all'} <ArrowRight size={17} />
            </Link>
          )}
        </div>
        {count > 1 && (
          <div className="absolute bottom-9 right-0 flex items-center gap-2">
            <span className="hidden sm:block text-xs mr-2 font-bold tabular-nums">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            {[-1, 1].map((n) => (
              <button
                type="button"
                key={n}
                className="rounded-full p-2 sm:p-3 border border-white/60 bg-black/30 hover:bg-black/60 transition-all active:scale-90"
                aria-label={n === 1 ? 'Next slide' : 'Previous slide'}
                onClick={() => setIndex((active + n + count) % count)}
              >
                {n === 1 ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
