import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const revalidate = 0 // Do not cache API endpoints

export async function GET(request: Request) {
  try {
    // 1. Verify cron authorization
    const cronSecret = process.env.CRON_SECRET
    const authHeader = request.headers.get('authorization')
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return new Response('Unauthorized', { status: 401 })
    }

    // 2. Compute 30-day cutoff
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 30)

    // 3. Live Supabase/R2 Production execution
    const supabase = await createAdminClient()

    // Query sold items older than cutoff
    const cutoffISO = cutoff.toISOString()
    const { data: productsToArchive, error: fetchError } = await supabase
      .from('products')
      .select('id, images:product_images(r2_key)')
      .eq('status', 'sold')
      .lt('sold_at', cutoffISO)

    if (fetchError) throw fetchError

    if (!productsToArchive || productsToArchive.length === 0) {
      return NextResponse.json({
        message: 'No sold items require archiving today.',
        archived_count: 0
      })
    }

    const productIds = productsToArchive.map((p: any) => p.id)
    
    // Extract R2 file keys
    const r2Keys: string[] = []
    productsToArchive.forEach((p: any) => {
      p.images?.forEach((img: any) => {
        if (img.r2_key && !img.r2_key.startsWith('blob:')) {
          r2Keys.push(img.r2_key)
        }
      })
    })

    // Delete media from Supabase Storage
    if (r2Keys.length > 0) {
      const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'product-images'
      const { error: storageDeleteError } = await supabase.storage
        .from(bucketName)
        .remove(r2Keys)

      if (storageDeleteError) {
        console.error('Failed to delete storage images:', storageDeleteError)
      }

      // Delete database reference rows since the source media is purged
      const { error: imgCleanError } = await supabase
        .from('product_images')
        .delete()
        .in('product_id', productIds)
        .not('r2_key', 'like', 'blob:%')

      if (imgCleanError) throw imgCleanError
    }

    // Update status machine to archived (kept for SEO indexing)
    const { error: archiveError } = await supabase
      .from('products')
      .update({
        status: 'archived',
        archived_at: new Date().toISOString()
      })
      .in('id', productIds)

    if (archiveError) throw archiveError

    return NextResponse.json({
      message: 'Maintenance archived completed successfully.',
      archived_count: productIds.length,
      images_deleted: r2Keys.length
    })
  } catch (err: any) {
    console.error('Maintenance Cron Error:', err)
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    )
  }
}
