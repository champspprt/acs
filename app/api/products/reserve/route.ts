import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const revalidate = 0

export async function POST(request: Request) {
  try {
    const { productIds } = await request.json()
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({ error: 'Missing or invalid productIds' }, { status: 400 })
    }

    const supabase = await createAdminClient()

    // 1. Fetch current status of these products
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('id, status, title')
      .in('id', productIds)

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    // Identify any products that are not available
    const unavailableProducts = (products || []).filter(
      (p: any) => p.status !== 'available'
    )

    if (unavailableProducts.length > 0) {
      const titles = unavailableProducts.map((p: any) => p.title).join(', ')
      return NextResponse.json(
        {
          error: `The following item(s) are no longer available: ${titles}`,
          unavailableIds: unavailableProducts.map((p: any) => p.id),
        },
        { status: 400 }
      )
    }

    // Double check if we found all requested product IDs
    const foundIds = new Set((products || []).map((p: any) => p.id))
    const missingIds = productIds.filter((id) => !foundIds.has(id))
    if (missingIds.length > 0) {
      return NextResponse.json(
        { error: 'One or more items do not exist in the store.' },
        { status: 400 }
      )
    }

    // 2. Reserve all items
    const now = new Date().toISOString()
    const { error: updateError } = await supabase
      .from('products')
      .update({ status: 'reserved', updated_at: now })
      .in('id', productIds)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
