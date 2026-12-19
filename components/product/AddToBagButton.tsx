'use client'

import { useState } from 'react'
import { type Product } from '@/types'
import { toast } from 'sonner'
import { useBagStore } from '@/store/useBagStore'
import { useUIStore } from '@/store/useUIStore'
import { MessageCircle, ShoppingBag } from 'lucide-react'

interface AddToBagButtonProps {
  product: Product;
}

export function BagAction({ product, onAdded }: AddToBagButtonProps & { onAdded?: () => void }) {
  const add = useBagStore(state => state.addItem)
  const open = useUIStore(state => state.setBagOpen)
  function handleClick() {
    const cover = product.images?.find(i => i.is_primary) ?? product.images?.[0]
    add({ product_id: product.id, title: product.title, slug: product.slug, price: Number(product.price),
      image_url: cover?.url || '', size: product.size, brand_name: product.brand?.name || null })
    onAdded?.()
    open(true)
  }
  return <button className="lime-btn w-full" onClick={handleClick}><ShoppingBag size={18}/>Add to bag</button>
}

export default function AddToBagButton({ product }: AddToBagButtonProps) {
  const [isReserving, setIsReserving] = useState(false)

  const handleBuyOnWhatsApp = async () => {
    setIsReserving(true)
    const toastId = toast.loading('Reserving archival piece...')
    
    try {
      const res = await fetch('/api/products/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: [product.id] })
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to reserve item')
      }

      toast.success('Item reserved! Redirecting to WhatsApp...', { id: toastId })
      
      const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+1234567890'
      const cleanNumber = whatsappNumber.replace(/[^+\d]/g, '')
      const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₦'
      
      const itemLink = `${window.location.origin}/shop/${product.slug}`
      const message = `Hello! I would like to buy this 1-of-1 archival piece:\n\n• *${product.title}*${product.brand?.name ? ` (${product.brand.name})` : ''} - Size ${product.size || 'OS'}: ${currencySymbol}${product.price.toLocaleString()}\n\n*Link:* ${itemLink}\n\nPlease let me know the payment details!`
      
      const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')
    } catch (err: any) {
      toast.error(err.message || 'This item is no longer available.', { id: toastId })
    } finally {
      setIsReserving(false)
    }
  }

  return (
    <div className="space-y-3">
    <BagAction product={product}/>
    <button
      onClick={handleBuyOnWhatsApp}
      disabled={isReserving}
      className="w-full py-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 border bg-foreground text-background border-foreground hover:bg-foreground/80 transition-all duration-300 disabled:opacity-50"
    >
      <MessageCircle className="h-4 w-4" />
      {isReserving ? 'Reserving...' : 'Buy on WhatsApp'}
    </button>
    </div>
  )
}
