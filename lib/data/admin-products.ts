import { createAdminClient } from '@/lib/supabase/server'
import { type Product, type ProductStatus } from '@/types'

// ---------- READ ----------

export async function adminGetAllProducts(): Promise<Product[]> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*), brand:brands(*), images:product_images(*)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('adminGetAllProducts error:', error)
    return []
  }
  return data as Product[]
}

export async function adminGetProductById(id: string): Promise<Product | null> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*), brand:brands(*), images:product_images(*)')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('adminGetProductById error:', error)
    return null
  }
  return data as Product
}

// ---------- CREATE ----------

export interface CreateProductPayload {
  title: string
  slug: string
  description?: string | null
  price: number
  category_id?: string | null
  brand_id?: string | null
  condition: 'new' | 'excellent' | 'good' | 'fair'
  size?: string | null
  color?: string | null
  status: ProductStatus
  images?: Array<{ url: string; r2_key: string; sort_order: number; is_primary: boolean }>
}

export async function adminCreateProduct(payload: CreateProductPayload): Promise<{ data: Product | null; error: string | null }> {
  const supabase = await createAdminClient()
  const { data: product, error: productError } = await supabase
    .from('products')
    .insert({
      title: payload.title,
      slug: payload.slug,
      description: payload.description ?? null,
      price: payload.price,
      category_id: payload.category_id ?? null,
      brand_id: payload.brand_id ?? null,
      condition: payload.condition,
      size: payload.size ?? null,
      color: payload.color ?? null,
      status: payload.status,
    })
    .select()
    .single()

  if (productError) return { data: null, error: productError.message }

  if (payload.images && payload.images.length > 0) {
    const imageRows = payload.images.map((img, i) => ({
      product_id: product.id,
      url: img.url,
      r2_key: img.r2_key,
      sort_order: img.sort_order ?? i,
      is_primary: img.is_primary ?? i === 0,
    }))
    await supabase.from('product_images').insert(imageRows)
  }

  return { data: product as Product, error: null }
}

// ---------- UPDATE ----------

export interface UpdateProductPayload {
  title?: string
  slug?: string
  description?: string | null
  price?: number
  category_id?: string | null
  brand_id?: string | null
  condition?: 'new' | 'excellent' | 'good' | 'fair'
  size?: string | null
  color?: string | null
  status?: ProductStatus
}

export async function adminUpdateProduct(
  id: string,
  payload: UpdateProductPayload
): Promise<{ data: Product | null; error: string | null }> {
  const now = new Date().toISOString()
  const supabase = await createAdminClient()
  const updateData: any = { ...payload, updated_at: now }
  if (payload.status === 'sold') updateData.sold_at = now
  if (payload.status === 'archived') updateData.archived_at = now

  const { data, error } = await supabase
    .from('products')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) return { data: null, error: error.message }
  return { data: data as Product, error: null }
}

// ---------- DELETE ----------

export async function adminDeleteProduct(id: string): Promise<{ error: string | null }> {
  const supabase = await createAdminClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return { error: error.message }
  return { error: null }
}
