import { Suspense } from 'react'
import Link from 'next/link'
import { getProducts, type ProductFilters } from '@/lib/data/products'
import { getCategories } from '@/lib/data/categories'
import { getBrands } from '@/lib/data/brands'
import FilterPanel from '@/components/shop/FilterPanel'
import MobileFilterDrawer from '@/components/shop/MobileFilterDrawer'
import SortDropdown from '@/components/shop/SortDropdown'
import ProductCard from '@/components/shop/ProductCard'

export const revalidate = 60 // ISR revalidation: 1 minute for product updates

const ITEMS_PER_PAGE = 12

interface PageProps {
  searchParams: Promise<{
    category?: string;
    brand?: string;
    condition?: string;
    size?: string;
    sort?: 'newest' | 'price_asc' | 'price_desc';
    page?: string;
    status?: string;
  }>;
}

export default async function ShopPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  
  const statusFilter =
    resolvedParams.status === 'available' ||
    resolvedParams.status === 'reserved' ||
    resolvedParams.status === 'sold'
      ? resolvedParams.status
      : undefined

  const filters: ProductFilters = {
    categorySlug: resolvedParams.category,
    brandSlug: resolvedParams.brand,
    condition: resolvedParams.condition,
    size: resolvedParams.size,
    sort: resolvedParams.sort,
    status: statusFilter,
  }

  // Parallel data fetching
  const [rawProducts, categories, brands] = await Promise.all([
    getProducts(filters),
    getCategories(),
    getBrands(),
  ])

  // Keep purchasable items first when viewing All: available -> reserved -> sold
  const STATUS_RANK: Record<string, number> = { available: 0, reserved: 1, sold: 2 }
  const products = statusFilter
    ? rawProducts
    : [...rawProducts].sort(
        (a, b) => (STATUS_RANK[a.status] ?? 3) - (STATUS_RANK[b.status] ?? 3),
      )

  // Pagination (#13)
  const currentPage = Math.max(1, parseInt(resolvedParams.page || '1', 10) || 1)
  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE)
  const paginatedProducts = products.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 sm:px-6 lg:px-8 w-full space-y-6 sm:space-y-8">
      {/* Page Title & Desktop Sort Row */}
      <div className="flex items-end justify-between gap-4 border-b border-border/40 pb-5">
        <div className="space-y-1.5">
          <h1 className="shop-title">Shop all</h1>
          <p className="text-[11px] text-foreground/60 uppercase tracking-widest font-semibold">
            Curated pieces ({products.length})
          </p>
        </div>
        <div className="hidden md:flex items-center justify-end">
          <Suspense fallback={<div className="h-11 w-40 bg-secondary/40 animate-pulse rounded-xl" />}>
            <SortDropdown />
          </Suspense>
        </div>
      </div>

      {/* Mobile Unified Toolbar: Filters + Sort side-by-side */}
      <div className="flex md:hidden items-center gap-2.5">
        <MobileFilterDrawer resultCount={products.length}>
          <Suspense fallback={<div className="h-48 shimmer-bg rounded-lg" />}>
            <FilterPanel categories={categories} brands={brands} />
          </Suspense>
        </MobileFilterDrawer>
        <Suspense fallback={<div className="h-11 w-36 shimmer-bg rounded-xl shrink-0" />}>
          <SortDropdown />
        </Suspense>
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden md:block">
          <Suspense fallback={<div className="w-64 space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-secondary/30 animate-pulse rounded-sm" />)}</div>}>
            <FilterPanel categories={categories} brands={brands} />
          </Suspense>
        </div>

        {/* Product Grid */}
        <div className="flex-grow min-w-0">
          {paginatedProducts.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center space-y-4 rounded-2xl border border-border bg-secondary/20 px-6 py-12">
              <span className="text-lg font-bold uppercase tracking-wide">No items found</span>
              <p className="text-sm text-foreground/65 max-w-xs">
                No pieces match your selected filters right now.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-foreground text-background text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                Reset filters
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 sm:gap-x-6 gap-y-8 sm:gap-y-12">
                {paginatedProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} eager={idx < 6} />
                ))}
              </div>

              {/* Pagination Controls (#13) */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-12">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    const params = new URLSearchParams()
                    if (resolvedParams.category) params.set('category', resolvedParams.category)
                    if (resolvedParams.brand) params.set('brand', resolvedParams.brand)
                    if (resolvedParams.condition) params.set('condition', resolvedParams.condition)
                    if (resolvedParams.size) params.set('size', resolvedParams.size)
                    if (filters.status) params.set('status',filters.status)
                    if (resolvedParams.sort) params.set('sort', resolvedParams.sort)
                    if (page > 1) params.set('page', String(page))
                    const href = `/shop${params.toString() ? `?${params.toString()}` : ''}`

                    return (
                      <Link
                        key={page}
                        href={href}
                        prefetch
                        className={`min-w-[44px] h-11 flex items-center justify-center text-xs font-bold uppercase tracking-wider border rounded-lg transition-all ${
                          page === currentPage
                            ? 'bg-foreground text-background border-foreground'
                            : 'border-border/30 text-foreground/60 hover:border-foreground/40 hover:text-foreground'
                        }`}
                      >
                        {page}
                      </Link>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
