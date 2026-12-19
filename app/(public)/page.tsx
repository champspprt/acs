import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MessageCircle, Recycle, Sparkle, Truck } from 'lucide-react'
import HeroSlider from '@/components/home/HeroSlider'
import DroppingSoon from '@/components/home/DroppingSoon'
import SizeFilteredSections from '@/components/home/SizeFilteredSections'
import RecentlyViewed from '@/components/home/RecentlyViewed'
import { getNewArrivals, getFeaturedProducts, getDraftProducts } from '@/lib/data/products'
import { getCategoriesWithProductCount } from '@/lib/data/categories'
import { getHeroSlides } from '@/lib/data/hero-slides'

export const revalidate = 0

export default async function Home() {
  const [slides, categories, arrivals, featured, soon] = await Promise.all([
    getHeroSlides(),getCategoriesWithProductCount(),getNewArrivals(8),getFeaturedProducts(8),getDraftProducts(4)
  ])
  const hero = arrivals.find(p => p.images?.length)
  return <>
    <HeroSlider slides={slides} featured={hero} />
    <div className="benefits">
      <span><Truck/>Nationwide delivery</span><span><Sparkle/>One-of-one pieces</span>
      <span><MessageCircle/>WhatsApp checkout</span><span><Recycle/>Circular fashion</span>
    </div>
    <div className="store-width pb-12">
      <section id="collections" className="scroll-mt-24 pt-8 md:pt-11">
        <div className="flex justify-between items-center mb-5">
          <h2 className="shop-title">Collections</h2>
          <Link className="flex items-center gap-1 text-sm font-semibold" href="/shop">View all <ArrowUpRight size={17}/></Link>
        </div>
        <div className="collection-grid">
          {categories.map(cat => <Link key={cat.id} href={'/shop?category='+encodeURIComponent(cat.slug)}>
            <strong>{cat.name}</strong>
            <span>{cat.product_count} {cat.product_count===1?'piece':'pieces'}</span>
            <ArrowUpRight className="mt-2" size={19}/>
            {cat.cover_image && <Image src={cat.cover_image} alt="" width={320} height={320} />}
          </Link>)}
        </div>
        {!categories.length && <Link href="/shop" className="text-sm underline">Browse all pieces</Link>}
      </section>
      <SizeFilteredSections newArrivals={arrivals} featuredProducts={featured}/>
      <DroppingSoon products={soon}/>
      <section className="mt-12 grid sm:grid-cols-2 bg-secondary rounded-2xl overflow-hidden">
        <div className="relative min-h-60"><Image src="/hero_bg.png" fill sizes="(max-width:640px) 100vw, 50vw" className="object-cover object-[center_34%]" alt="ACS archive"/></div>
        <div className="p-7 md:p-14 space-y-4">
          <span className="text-xs uppercase tracking-widest font-bold">About ACS</span>
          <h2 className="shop-title">Another chapter for every piece.</h2>
          <p className="text-foreground/70">We handpick pre-loved clothing, check the details and list each piece once. When it’s gone, it’s gone.</p>
          <Link className="inline-flex gap-2 items-center text-sm font-bold" href="/about">Our story <ArrowUpRight size={17}/></Link>
        </div>
      </section>
      <RecentlyViewed/>
    </div>
  </>
}
