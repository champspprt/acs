import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Heart, ShieldCheck } from 'lucide-react'
import { getProductBySlug, getSimilarProducts } from '@/lib/data/products'
import ImageGallery from '@/components/product/ImageGallery'
import AddToBagButton from '@/components/product/AddToBagButton'
import MobileAddToBagBar from '@/components/product/MobileAddToBagBar'
import WaitlistForm from '@/components/product/WaitlistForm'
import ViewTracker from '@/components/product/ViewTracker'
import RecentlyViewedTracker from '@/components/product/RecentlyViewedTracker'
import ProductCard from '@/components/shop/ProductCard'
import { type Metadata } from 'next'

export const revalidate = 60 // ISR: 1 minute

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params
  const product = await getProductBySlug(resolvedParams.slug)
  if (!product) return {}

  const siteName = process.env.NEXT_PUBLIC_STORE_NAME || 'ACS'
  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'
  const currencyCode = process.env.NEXT_PUBLIC_CURRENCY_CODE || 'INR'
  const formattedPrice = `${currencySymbol}${Number(product.price).toLocaleString('en-IN')}`
  const sizeLabel = product.size?.trim() ? `Size ${product.size.trim().toUpperCase()}` : 'One Size'
  const conditionLabel = product.condition
    ? product.condition.charAt(0).toUpperCase() + product.condition.slice(1)
    : ''

  const statusPrefix =
    product.status === 'sold'
      ? '[SOLD OUT] '
      : product.status === 'reserved'
        ? '[RESERVED] '
        : ''

  const ogTitle = `${statusPrefix}${product.title} — ${formattedPrice} · ${sizeLabel}`

  const specParts = [formattedPrice, sizeLabel, conditionLabel].filter(Boolean)
  const cleanDesc = product.description?.replace(/\s+/g, ' ').trim() || ''
  const metaBody =
    cleanDesc ||
    (product.status === 'sold'
      ? 'This 1-of-1 piece has already been sold. Join the waitlist for similar drops.'
      : '1-of-1 curated piece. Verified quality, nationwide delivery & fast WhatsApp checkout.')
  const rawDescription = `${specParts.join(' · ')} — ${metaBody}`
  const description =
    rawDescription.length > 165 ? `${rawDescription.slice(0, 162).trimEnd()}...` : rawDescription

  const sortedImages = [...(product.images || [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  )
  const primaryImage = sortedImages[0]?.url || '/hero_bg.webp'
  const lowerUrl = primaryImage.split('?')[0].toLowerCase()
  const imageType = lowerUrl.endsWith('.png')
    ? 'image/png'
    : lowerUrl.endsWith('.jpg') || lowerUrl.endsWith('.jpeg')
      ? 'image/jpeg'
      : 'image/webp'

  const canonicalPath = `/shop/${product.slug}`
  const productAvailability =
    product.status === 'sold'
      ? 'out of stock'
      : product.status === 'reserved'
        ? 'pending'
        : 'in stock'

  return {
    title: product.title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: ogTitle,
      description,
      siteName,
      type: 'website',
      url: canonicalPath,
      images: [
        {
          url: primaryImage,
          alt: ogTitle,
          type: imageType,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
      images: [primaryImage],
    },
    other: {
      'product:price:amount': String(product.price),
      'product:price:currency': currencyCode,
      'product:availability': productAvailability,
      'og:price:amount': String(product.price),
      'og:price:currency': currencyCode,
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const resolvedParams = await params
  const product = await getProductBySlug(resolvedParams.slug)

  // Verify product validity and status visibility
  if (!product || product.status === 'archived' || product.status === 'draft') {
    notFound()
  }

  const similarProducts = await getSimilarProducts(
    product.category_id,
    product.id,
    product.size,
    4
  )

  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'
  
  const baseUrl = (process.env.NEXT_PUBLIC_STORE_URL || '').replace(/\/$/, '')
  const productUrl = baseUrl ? `${baseUrl}/shop/${product.slug}` : undefined
  const availability =
    product.status === 'sold'
      ? 'https://schema.org/OutOfStock'
      : product.status === 'reserved'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock'
  const itemCondition =
    product.condition === 'new'
      ? 'https://schema.org/NewCondition'
      : 'https://schema.org/UsedCondition'

  // JSON-LD Product structured data for Google Rich Results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || '',
    image: product.images?.map((img) => img.url) || [],
    ...(productUrl ? { url: productUrl } : {}),
    itemCondition,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: process.env.NEXT_PUBLIC_CURRENCY_CODE || 'INR',
      availability,
      itemCondition,
      ...(productUrl ? { url: productUrl } : {}),
    },
    brand: {
      '@type': 'Brand',
      name: product.brand?.name || 'ACS',
    },
    size: product.size || 'OS',
    color: product.color || '',
  }

  // JSON-LD BreadcrumbList schema
  const breadcrumbLd = baseUrl
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: `${baseUrl}/shop` },
          { '@type': 'ListItem', position: 3, name: product.title, item: productUrl },
        ],
      }
    : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 md:pb-10 sm:px-6 lg:px-8 w-full space-y-12">
      {/* View tracking trigger */}
      <ViewTracker productId={product.id} />
      <RecentlyViewedTracker
        productId={product.id}
        slug={product.slug}
        title={product.title}
        price={product.price}
        imageUrl={product.images?.find((img) => img.is_primary)?.url || product.images?.[0]?.url || ''}
        brandName={product.brand?.name || null}
      />

      {/* JSON-LD injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {breadcrumbLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      )}

      {/* Back button */}
      <div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-foreground/60 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Catalog
        </Link>
      </div>

      {/* Product Details Columns */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Image Gallery */}
        <div className="md:col-span-7 relative">
          <div className={product.status === 'sold' ? 'grayscale-[55%] opacity-75' : ''}>
            <ImageGallery images={[...(product.images || [])].sort((a,b)=>Number(b.is_primary)-Number(a.is_primary) || a.sort_order-b.sort_order)} />
          </div>
          {product.status === 'sold' && (
            <span className="pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-black/80 text-white backdrop-blur-sm px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] border border-white/15">
              Sold out
            </span>
          )}
          {product.status === 'reserved' && (
            <span className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-background/90 text-foreground backdrop-blur-sm px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] border border-border">
              <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
              Reserved
            </span>
          )}
        </div>

        {/* Right Column: Information & Actions */}
        <div className="md:col-span-5 space-y-8">
          <div className="space-y-4 border-b border-border/20 pb-6">
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/45">
                {product.brand?.name || 'Curated'}
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                {product.title}
              </h1>
            </div>
            
            <p className={`text-xl font-black tabular-nums ${product.status === 'sold' ? 'text-foreground/45 line-through font-semibold' : ''}`}>
              {currencySymbol}{product.price.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Metadata Specs Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm border-b border-border/20 pb-6">
            <div className="space-y-0.5">
              <span className="text-sm text-foreground/65 block">Size</span>
              <span className="font-bold uppercase">{product.size || 'One Size'}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-sm text-foreground/65 block">Condition</span>
              <span className="font-bold uppercase">{product.condition}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-sm text-foreground/65 block">Color</span>
              <span className="font-bold uppercase">{product.color || '—'}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-sm text-foreground/65 block">Status</span>
              <span className="font-bold uppercase">{product.status}</span>
            </div>
          </div>

          {/* Action Trigger Block (Status Machine) */}
          <div className="space-y-4">
            {product.status === 'available' && (
              <AddToBagButton product={product} />
            )}
            {product.status === 'reserved' && (
              <button
                disabled
                className="w-full py-4 text-xs font-bold uppercase tracking-widest bg-secondary text-foreground/45 border border-border/30 cursor-not-allowed flex items-center justify-center gap-2"
              >
                Item Reserved
              </button>
            )}
            {product.status === 'sold' && (
              <div className="space-y-6">
                <button
                  disabled
                  className="w-full py-4 text-xs font-bold uppercase tracking-widest bg-destructive/10 text-destructive border border-destructive/20 cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Sold Out
                </button>
                {/* Waitlist register */}
                <WaitlistForm productId={product.id} />
              </div>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <div className="space-y-2 border-t border-border/20 pt-6">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-foreground/60">
                Description
              </h3>
              <p className="text-xs text-foreground/70 leading-relaxed whitespace-pre-line font-light">
                {product.description}
              </p>
            </div>
          )}

          {/* Trust assurances */}
          <div className="flex items-center gap-2.5 text-[10px] text-foreground/45 border-t border-border/20 pt-6 font-semibold uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4 text-foreground/60" />
            <span>Guaranteed Authentic & Curated 1-of-1</span>
          </div>
        </div>
      </div>

      {/* Similar Items Carousel */}
      {similarProducts && similarProducts.length > 0 && (
        <section className="border-t border-border/20 pt-16 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/45">
              Explore More Pieces
            </span>
            <h2 className="text-lg font-bold uppercase tracking-wider">
              Similar Items
            </h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile quick-buy bar */}
      <MobileAddToBagBar product={product} currencySymbol={currencySymbol} />
    </div>
  )
}
