import { Suspense } from 'react'
import Image from '@/components/CatalogImage'
import Link from 'next/link'
import { ArrowUpRight, MessageCircle, Recycle, Sparkle, Truck } from 'lucide-react'
import HeroSlider from '@/components/home/HeroSlider'
import SizeFilteredSections from '@/components/home/SizeFilteredSections'
import RecentlyViewed from '@/components/home/RecentlyViewed'
import { getNewArrivals, getFeaturedProducts } from '@/lib/data/products'
import { getCategoriesWithProductCount } from '@/lib/data/categories'
import { getHeroSlides } from '@/lib/data/hero-slides'

// ISR: cache storefront HTML for 30s so repeat visits load near-instantly
export const revalidate = 30

function ArrivalsFallback() {
  return (
    <section className="space-y-6 mt-10">
      <div className="h-9 w-48 rounded-lg shimmer-bg" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/4.85] rounded-xl shimmer-bg" />
            <div className="h-3.5 w-3/4 rounded shimmer-bg" />
            <div className="h-3 w-1/2 rounded shimmer-bg" />
          </div>
        ))}
      </div>
    </section>
  )
}

async function HomeDrops() {
  const [arrivals, featured] = await Promise.all([
    getNewArrivals(8),
    getFeaturedProducts(8),
  ])
  return <SizeFilteredSections newArrivals={arrivals} featuredProducts={featured} />
}

export default async function Home() {
  const [slides, categories, heroArrivals] = await Promise.all([
    getHeroSlides(),
    getCategoriesWithProductCount(),
    getNewArrivals(6),
  ])
  const hero = heroArrivals.find((p) => p.status === 'available' && p.images?.length)

  return (
    <>
      <HeroSlider slides={slides} featured={hero} />
      <div className="benefits">
        <span><Truck />Nationwide delivery</span>
        <span><Sparkle />One-of-one pieces</span>
        <span><MessageCircle />WhatsApp checkout</span>
        <span><Recycle />Circular fashion</span>
      </div>
      <div className="store-width pb-12">
        <section id="collections" className="scroll-mt-24 pt-8 md:pt-11">
          <div className="flex justify-between items-center mb-5">
            <h2 className="shop-title">Collections</h2>
            <Link className="flex items-center gap-1 text-sm font-semibold hover:opacity-75 transition-opacity" href="/shop" prefetch>
              View all <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="collection-grid stagger-grid">
            {categories.map((cat) => (
              <Link key={cat.id} href={'/shop?category=' + encodeURIComponent(cat.slug)} prefetch>
                <strong>{cat.name}</strong>
                <span>{cat.product_count} {cat.product_count === 1 ? 'piece' : 'pieces'}</span>
                <ArrowUpRight className="mt-2" size={19} />
                {cat.cover_image && (
                  <Image
                    src={cat.cover_image}
                    alt=""
                    width={320}
                    height={320}
                    loading="eager"
                    fetchPriority="low"
                    sizes="(max-width:800px) 45vw, 240px"
                  />
                )}
              </Link>
            ))}
          </div>
          {!categories.length && <Link href="/shop" className="text-sm underline">Browse all pieces</Link>}
        </section>

        {/* Stream arrivals/featured smoothly with shimmer skeleton */}
        <Suspense fallback={<ArrivalsFallback />}>
          <HomeDrops />
        </Suspense>

        <section className="mt-12 grid sm:grid-cols-2 bg-secondary rounded-2xl overflow-hidden card-fade-up">
          <div className="relative min-h-60 shimmer-bg">
            <Image
              src="/hero_bg.webp"
              fill
              sizes="(max-width:640px) 100vw, 50vw"
              className="object-cover object-[center_34%]"
              alt="ACS archive"
            />
          </div>
          <div className="p-7 md:p-14 space-y-4">
            <span className="text-xs uppercase tracking-widest font-bold">About ACS</span>
            <h2 className="shop-title">Another chapter for every piece.</h2>
            <p className="text-foreground/70">
              We handpick pre-loved clothing, check the details and list each piece once. When it’s gone, it’s gone.
            </p>
            <Link className="inline-flex gap-2 items-center text-sm font-bold hover:opacity-75 transition-opacity" href="/about">
              Our story <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
        <RecentlyViewed />
      </div>
    </>
  )
}
