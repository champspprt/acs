'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Plus, Trash2, Edit, ExternalLink, RefreshCw } from 'lucide-react'
import { type Product, type Category, type Brand } from '@/types'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface InventoryListProps {
  initialProducts: Product[]
  categories: Category[]
  brands: Brand[]
}

type StatusFilter = 'all' | 'draft' | 'available' | 'reserved' | 'sold' | 'archived'

export default function InventoryList({
  initialProducts,
  categories,
  brands
}: InventoryListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₦'

  // Filter products based on search query and status filter
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(search.toLowerCase()) ||
      product.slug.toLowerCase().includes(search.toLowerCase()) ||
      (product.brand?.name && product.brand.name.toLowerCase().includes(search.toLowerCase())) ||
      (product.category?.name && product.category.name.toLowerCase().includes(search.toLowerCase()))

    const matchesStatus = statusFilter === 'all' || product.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return

    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to delete product')
      }

      toast.success(`Deleted "${title}"`)
      // Update local state instantly
      setProducts((prev) => prev.filter((p) => p.id !== id))
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete product')
    } finally {
      setDeletingId(null)
    }
  }

  const statuses: StatusFilter[] = ['all', 'draft', 'available', 'reserved', 'sold', 'archived']

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/25 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wide">
            Inventory
          </h1>
          <p className="text-[10px] text-foreground/45 uppercase tracking-widest font-bold">
            Manage your curated 1-of-1 drops ({filteredProducts.length} items shown)
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 bg-foreground text-background text-xs font-bold uppercase tracking-widest px-4 py-3 hover:bg-foreground/80 transition-colors rounded-sm w-full sm:w-auto min-h-[44px]"
          >
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </div>
      </div>

      {/* Filters and Search Row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catalog..."
            className="w-full bg-secondary/20 border border-border/25 px-3 py-2.5 pl-9 text-sm sm:text-xs text-foreground placeholder:text-foreground/35 outline-none focus:border-foreground/40 transition-all rounded-sm min-h-[42px] sm:min-h-[38px]"
          />
          <Search className="absolute left-3 top-3.5 sm:top-3 h-3.5 w-3.5 text-foreground/40" />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 -mb-2 md:pb-0 md:mb-0 whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex-nowrap">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 sm:py-1.5 text-xs sm:text-[9px] font-black uppercase tracking-widest border rounded-sm transition-all cursor-pointer flex-shrink-0 inline-flex items-center justify-center min-h-[38px] sm:min-h-[32px] ${
                statusFilter === status
                  ? 'bg-foreground text-background border-foreground'
                  : 'border-border/15 text-foreground/60 hover:border-foreground/30 hover:text-foreground bg-secondary/10'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-white/10 rounded-sm overflow-hidden bg-secondary/5 shadow-[0_0_22px_rgba(255,255,255,0.04)]">
        {/* Desktop View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/20 bg-secondary/20 text-[9px] font-black uppercase tracking-widest text-foreground/50">
                <th className="py-4 px-6 w-16">Item</th>
                <th className="py-4 px-4">Title</th>
                <th className="py-4 px-4">Brand / Cat</th>
                <th className="py-4 px-4">Details</th>
                <th className="py-4 px-4">Price</th>
                <th className="py-4 px-4 text-center">Views</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-foreground/45 uppercase font-bold tracking-widest">
                    No products found matching criteria
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const primaryImg = product.images?.find((i) => i.is_primary)?.url || product.images?.[0]?.url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=100'
                  return (
                    <tr key={product.id} className="hover:bg-secondary/10 transition-colors">
                      <td className="py-4 px-6">
                        <div className="relative h-12 w-9 overflow-hidden bg-secondary border border-border/10 rounded-sm">
                          <Image
                            src={primaryImg}
                            alt={product.title}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-4 px-4 max-w-[200px]">
                        <span className="font-bold uppercase tracking-wider block truncate">
                          {product.title}
                        </span>
                        <span className="text-[9px] text-foreground/40 font-semibold block truncate">
                          {product.slug}
                        </span>
                      </td>
                      <td className="py-4 px-4 space-y-0.5">
                        <span className="font-bold text-foreground/80 block uppercase tracking-wider text-[10px]">
                          {product.brand?.name || 'Generic'}
                        </span>
                        <span className="text-[9px] text-foreground/45 uppercase tracking-widest block font-bold">
                          {product.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="py-4 px-4 space-y-0.5">
                        <span className="block font-medium">Size: {product.size || 'One Size'}</span>
                        <span className="block text-[10px] text-foreground/50 uppercase font-semibold">
                          Cond: {product.condition} • {product.color || 'Curated'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-black">
                        {currencySymbol}{product.price.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-foreground/60">
                        {product.view_count}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            product.status === 'available'
                              ? 'bg-green-500/10 text-green-500 border border-green-500/15'
                              : product.status === 'sold'
                              ? 'bg-destructive/10 text-destructive border border-destructive/15'
                              : product.status === 'reserved'
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15'
                              : product.status === 'archived'
                              ? 'bg-foreground/5 text-foreground/45 border border-border/20'
                              : 'bg-foreground/10 text-foreground/70 border border-foreground/15'
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {product.status !== 'draft' && product.status !== 'archived' && (
                            <Link
                              href={`/shop/${product.slug}`}
                              target="_blank"
                              className="p-2 text-foreground/60 hover:text-foreground hover:bg-secondary/60 rounded-sm transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                              title="View Storefront"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="p-2 text-foreground/60 hover:text-foreground hover:bg-secondary/60 rounded-sm transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                            title="Edit Item"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id, product.title)}
                            disabled={deletingId === product.id}
                            className="p-2 text-foreground/40 hover:text-destructive hover:bg-destructive/5 rounded-sm transition-colors disabled:opacity-50 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                            title="Delete Item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile / Card view */}
        <div className="lg:hidden divide-y divide-border/10 text-xs">
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-foreground/45 uppercase font-bold tracking-widest">
              No products found matching criteria
            </div>
          ) : (
            filteredProducts.map((product) => {
              const primaryImg = product.images?.find((i) => i.is_primary)?.url || product.images?.[0]?.url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=100'
              return (
                <div key={product.id} className="p-3.5 sm:p-4 space-y-3.5 hover:bg-secondary/5 transition-colors">
                  <div className="flex items-start gap-3.5">
                    <div className="relative h-16 w-12 overflow-hidden bg-secondary border border-border/10 rounded-sm flex-shrink-0 mt-0.5">
                      <Image
                        src={primaryImg}
                        alt={product.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-grow space-y-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold uppercase tracking-wider block truncate text-xs leading-snug">
                          {product.title}
                        </span>
                        <span className="font-black text-xs sm:text-sm flex-shrink-0">
                          {currencySymbol}{product.price.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[9px] font-bold text-foreground/45 uppercase tracking-wider">
                        <span>{product.brand?.name || 'Generic'}</span>
                        <span>•</span>
                        <span>{product.category?.name || 'Uncategorized'}</span>
                        <span>•</span>
                        <span>{product.size || 'OS'}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] pt-1 gap-2 flex-wrap sm:flex-nowrap">
                        <span className="text-foreground/50 font-semibold uppercase text-[9px]">
                          Cond: {product.condition} • {product.color || 'Curated'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                            product.status === 'available'
                              ? 'bg-green-500/10 text-green-500 border border-green-500/15'
                              : product.status === 'sold'
                              ? 'bg-destructive/10 text-destructive border border-destructive/15'
                              : product.status === 'reserved'
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15'
                              : product.status === 'archived'
                              ? 'bg-foreground/5 text-foreground/45 border border-border/20'
                              : 'bg-foreground/10 text-foreground/70 border border-foreground/15'
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-border/10">
                    <span className="text-[9px] text-foreground/45 font-bold uppercase tracking-widest">
                      Views: {product.view_count}
                    </span>
                    <div className="flex items-center gap-2">
                      {product.status !== 'draft' && product.status !== 'archived' && (
                        <Link
                          href={`/shop/${product.slug}`}
                          target="_blank"
                          className="px-2.5 py-1.5 border border-border/25 rounded-sm hover:bg-secondary/40 text-foreground/70 text-[10px] font-bold uppercase flex items-center gap-1 min-h-[38px]"
                          title="View Storefront"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>View</span>
                        </Link>
                      )}
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="px-3 py-1.5 border border-border/30 rounded-sm hover:bg-foreground hover:text-background text-foreground text-[10px] font-bold uppercase flex items-center gap-1 min-h-[38px]"
                        title="Edit Item"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.title)}
                        disabled={deletingId === product.id}
                        className="p-2 border border-border/25 rounded-sm hover:bg-destructive/10 hover:text-destructive text-foreground/40 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                        title="Delete Item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
