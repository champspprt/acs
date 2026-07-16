'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface HeroSlide {
  id: string
  image: string
  subtitle: string
  titleLine1: string
  titleLine2: string
  description: string
  ctaText: string
  ctaHref: string
  secondaryCtaText?: string
  secondaryCtaHref?: string
}

// Default slides — can be overridden via props (fetched from DB/CMS)
const defaultSlides: HeroSlide[] = [
  {
    id: 'slide-1',
    image: '/hero_bg.png',
    subtitle: 'Premium Curated Archive',
    titleLine1: 'Curated Vintage.',
    titleLine2: 'Sustainable Luxury.',
    description: 'Curating rare, high-quality, and unique 1-of-1 designer archives and vintage garments for the modern circular wardrobe.',
    ctaText: 'Shop the Collection',
    ctaHref: '/shop',
    secondaryCtaText: 'New Arrivals',
    secondaryCtaHref: '#new-arrivals',
  },
  {
    id: 'slide-2',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&q=80&w=1920',
    subtitle: 'New Season Drops',
    titleLine1: 'Archival Finds.',
    titleLine2: 'One-of-a-Kind.',
    description: 'Discover handpicked designer pieces that tell a story. Each garment is authenticated, inspected, and guaranteed unique.',
    ctaText: 'Browse All',
    ctaHref: '/shop',
    secondaryCtaText: 'Our Story',
    secondaryCtaHref: '#about',
  },
  {
    id: 'slide-3',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1920',
    subtitle: 'Circular Fashion Movement',
    titleLine1: 'Wear History.',
    titleLine2: 'Leave No Trace.',
    description: 'Join the sustainable fashion revolution. Zero new fabric waste. Every purchase extends a garment\'s lifecycle.',
    ctaText: 'Shop Now',
    ctaHref: '/shop',
  },
]

interface HeroSliderProps {
  slides?: HeroSlide[]
  autoPlayInterval?: number
}

export default function HeroSlider({ slides = defaultSlides, autoPlayInterval = 6000 }: HeroSliderProps) {
  const slidesToRender = !slides || slides.length === 0 ? defaultSlides : slides
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0) // -1 for left, 1 for right
  const [isPaused, setIsPaused] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const slideCount = slidesToRender.length

  const goToSlide = useCallback((index: number, dir?: number) => {
    setDirection(dir ?? (index > currentIndex ? 1 : -1))
    setCurrentIndex(index)
  }, [currentIndex])

  const goNext = useCallback(() => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % slideCount)
  }, [slideCount])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + slideCount) % slideCount)
  }, [slideCount])

  // Auto-play
  useEffect(() => {
    if (slideCount <= 1) return
    
    const interval = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % slideCount)
    }, autoPlayInterval)
    
    return () => clearInterval(interval)
  }, [slideCount, autoPlayInterval])

  const currentSlide = slidesToRender[currentIndex]

  // Swipe support
  const touchStartX = useRef(0)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 50) {
      if (dx > 0) goPrev()
      else goNext()
    }
  }

  // Slide transition variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '8%' : '-8%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-8%' : '8%',
      opacity: 0,
    }),
  }

  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-950"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Images with cross-fade wrapped in Link */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentSlide.id}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute inset-0 z-0"
        >
          <Link href={currentSlide.ctaHref || '/shop'} className="relative block w-full h-full cursor-pointer">
            <Image
              src={currentSlide.image}
              alt={currentSlide.titleLine1 || 'Hero Slide Banner'}
              fill
              priority={currentIndex === 0}
              sizes="100vw"
              className="object-cover object-center w-full h-full"
            />
          </Link>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      {slideCount > 1 && (
        <>
          <button
            onClick={goPrev}
            className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/15 backdrop-blur-sm text-white/70 hover:bg-white/35 hover:text-white transition-all border border-white/10"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goNext}
            className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/15 backdrop-blur-sm text-white/70 hover:bg-white/35 hover:text-white transition-all border border-white/10"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dot Indicators + Progress */}
      {slideCount > 1 && (
        <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slidesToRender.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => goToSlide(idx)}
              className="relative h-1.5 sm:h-2 rounded-full transition-all duration-500 overflow-hidden"
              style={{ width: idx === currentIndex ? 32 : 8 }}
              aria-label={`Go to slide ${idx + 1}`}
            >
              <span className="absolute inset-0 rounded-full bg-white/30" />
              {idx === currentIndex && (
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: autoPlayInterval / 1000, ease: 'linear' }}
                  key={`progress-${currentIndex}`}
                />
              )}
              {idx !== currentIndex && (
                <span className="absolute inset-0 rounded-full bg-white/30" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
