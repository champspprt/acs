import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const revalidate = 0

export async function GET(request: Request) {
  try {
    // 1. Verify cron authorization
    const cronSecret = process.env.CRON_SECRET
    const authHeader = request.headers.get('authorization')
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return new Response('Unauthorized', { status: 401 })
    }

    const supabase = await createAdminClient()

    // 30 minutes cutoff
    const cutoff = new Date()
    cutoff.setMinutes(cutoff.getMinutes() - 30)
    const cutoffISO = cutoff.toISOString()

    // Fetch reserved products older than 30 minutes
    const { data: reservedProducts, error: fetchError } = await supabase
      .from('products')
      .select('id, title')
      .eq('status', 'reserved')
      .lt('updated_at', cutoffISO)

    if (fetchError) throw fetchError

    if (!reservedProducts || reservedProducts.length === 0) {
      return NextResponse.json({
        message: 'No reserved items require releasing today.',
        released_count: 0
      })
    }

    const productIds = reservedProducts.map((p: any) => p.id)

    // Update status back to available
    const { error: updateError } = await supabase
      .from('products')
      .update({
        status: 'available',
        updated_at: new Date().toISOString()
      })
      .in('id', productIds)

    if (updateError) throw updateError

    console.info(`Released ${productIds.length} reserved products: ${reservedProducts.map((p: any) => p.title).join(', ')}`)

    return NextResponse.json({
      message: 'Reservations released successfully.',
      released_count: productIds.length,
      released_items: reservedProducts.map((p: any) => p.title)
    })
  } catch (err: any) {
    console.error('Release Reservations Cron Error:', err)
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
