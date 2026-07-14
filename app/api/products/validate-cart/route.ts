import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 0

export async function POST(request: Request) {
  try {
    const { productIds } = await request.json()
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({ error: 'Missing or invalid productIds' }, { status: 400 })
    }

    const supabase = await createClient()

    // Query the database for the status of the requested product IDs
    const { data: products, error } = await supabase
      .from('products')
      .select('id, status')
      .in('id', productIds)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Find products that are no longer 'available'
    const foundProductMap = new Map<string, string>()
    if (products) {
      products.forEach((p: any) => {
        foundProductMap.set(p.id, p.status)
      })
    }

    const unavailableIds: string[] = []

    productIds.forEach((id) => {
      const status = foundProductMap.get(id)
      // If product doesn't exist in DB (e.g. deleted/drafted/archived) or is not 'available', it's unavailable for cart
      if (!status || status !== 'available') {
        unavailableIds.push(id)
      }
    })

    return NextResponse.json({ unavailableIds })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
