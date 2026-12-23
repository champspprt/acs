'use client'

import { useEffect, useState } from 'react'
import Image from '@/components/CatalogImage'
import { type ProductImage } from '@/types'
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react'

interface ImageGalleryProps {
  images: ProductImage[]
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!lightboxOpen || images.length === 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i + 1) % images.length)
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen, images.length])

  if (!images || images.length === 0) {
    return <div className="aspect-[4/5] max-h-[75vh] w-full bg-secondary rounded-xl" />
  }

  const activeImage = images[activeIdx] || images[0]
  const activeLoaded = Boolean(loadedMap[activeImage.id])

  const goStep = (delta: number) => {
    setActiveIdx((i) => (i + delta + images.length) % images.length)
  }

  return (
    <div className="space-y-4">
      {/* Primary Display — all images pre-layered for 0ms crossfade switching */}
      <div
        className={`relative aspect-[4/5] max-h-[75vh] w-full overflow-hidden rounded-xl group border border-border/10 ${
          activeLoaded ? 'bg-secondary' : 'shimmer-bg'
        }`}
      >
        {images.map((img, idx) => {
          const isActive = idx === activeIdx
          return (
            <Image
              key={img.id}
              src={img.url}
              alt={isActive ? 'Product details' : ''}
              fill
              priority={idx === 0}
              fetchPriority={idx === 0 ? 'high' : undefined}
              loading="eager"
              sizes="(max-width: 768px) 100vw, 58vw"
              onLoad={() => setLoadedMap((prev) => (prev[img.id] ? prev : { ...prev, [img.id]: true }))}
              className={`object-cover transition-opacity duration-250 ease-out ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          )
        })}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goStep(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center rounded-full bg-background/85 hover:bg-background text-foreground shadow-sm border border-border/10 transition-all active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goStep(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center rounded-full bg-background/85 hover:bg-background text-foreground shadow-sm border border-border/10 transition-all active:scale-90 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Zoom Lightbox Trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-4 right-4 z-10 w-11 h-11 flex items-center justify-center rounded-full bg-background/85 hover:bg-background text-foreground/80 hover:text-foreground transition-all active:scale-90 shadow-sm border border-border/10"
          aria-label="Zoom image"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((img, idx) => (
            <button
              type="button"
              key={img.id}
              onClick={() => setActiveIdx(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-pressed={idx === activeIdx}
              className={`relative aspect-[4/5] overflow-hidden shimmer-bg rounded-xl border transition-all active:scale-95 ${
                idx === activeIdx
                  ? 'border-foreground ring-1 ring-foreground opacity-100'
                  : 'border-border/30 hover:border-foreground/40 opacity-75 hover:opacity-100'
              }`}
            >
              <Image
                src={img.url}
                alt={`Product thumbnail ${idx + 1}`}
                fill
                sizes="(max-width: 768px) 20vw, 100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal (pure GPU CSS fade — no Framer Motion overhead) */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen product image"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 store-page-enter"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 z-10 p-2.5 rounded-full text-white/80 hover:text-white bg-white/10 hover:bg-white/20 transition-all active:scale-90"
            aria-label="Close fullscreen view"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goStep(-1)
                }}
                aria-label="Previous image"
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full text-white bg-white/10 hover:bg-white/20 transition-all active:scale-90"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goStep(1)
                }}
                aria-label="Next image"
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full text-white bg-white/10 hover:bg-white/20 transition-all active:scale-90"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-3xl h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.url}
              alt="Product detail fullscreen"
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
