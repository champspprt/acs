import { createClient, createAdminClient } from '@/lib/supabase/server'
import { type Category } from '@/types'

export interface CategoryWithCount extends Category {
  product_count: number;
  cover_image: string | null;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }

  return data || []
}

export async function getCategoriesWithProductCount(): Promise<CategoryWithCount[]> {
  const supabase = await createClient()

  // Fetch all categories
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (catError || !categories) {
    console.error('Error fetching categories with counts:', catError)
    return []
  }

  // For each category, get count and a cover image from available products
  const result: CategoryWithCount[] = []
  for (const cat of categories) {
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', cat.id)
      .eq('status', 'available')

    if (count && count > 0) {
      // Find the first product in this category that actually has an image
      const { data: coverProducts } = await supabase
        .from('products')
        .select('status, images:product_images(url, is_primary)')
        .eq('category_id', cat.id)
        .in('status', ['available', 'reserved', 'sold'])
        .limit(10)

      let coverImage: string | null = null
      const ranked = [...(coverProducts || [])].sort(
        (a: any, b: any) =>
          ({ available: 0, reserved: 1, sold: 2 }[a.status as string] ?? 3) -
          ({ available: 0, reserved: 1, sold: 2 }[b.status as string] ?? 3),
      )
      for (const prod of ranked) {
        const imgs = (prod as any).images || []
        const pick = imgs.find((img: any) => img.is_primary)?.url || imgs[0]?.url
        if (pick) {
          coverImage = pick
          break
        }
      }

      result.push({
        ...cat,
        product_count: count,
        cover_image: coverImage,
      })
    }
  }

  return result.sort((a, b) => b.product_count - a.product_count)
}

export async function createCategory(
  name: string,
  description?: string | null
): Promise<{ data: Category | null; error: string | null }> {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
  
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('categories')
    .insert({ name, slug, description: description || null })
    .select()
    .single()

  if (error) {
    return { data: null, error: error.message }
  }

  return { data: data as Category, error: null }
}
