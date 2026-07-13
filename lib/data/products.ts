import { createClient } from '@/lib/supabase/server'
import { type Product, type ProductStatus } from '@/types'

export interface ProductFilters {
  categorySlug?: string;
  brandSlug?: string;
  condition?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  status?: ProductStatus;
}

export async function getProducts(filters?: ProductFilters): Promise<Product[]> {
  const supabase = await createClient()
  
  let query = supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)

  // Apply default filtering for public view (exclude draft/archived) unless admin status is requested
  if (filters?.status) {
    query = query.eq('status', filters.status)
  } else {
    query = query.in('status', ['available', 'reserved', 'sold'])
  }

  // Handle category filtering
  if (filters?.categorySlug) {
    const { data: categoryData } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', filters.categorySlug)
      .maybeSingle()
      
    if (categoryData) {
      query = query.eq('category_id', categoryData.id)
    } else {
      return []
    }
  }

  // Handle brand filtering
  if (filters?.brandSlug) {
    const { data: brandData } = await supabase
      .from('brands')
      .select('id')
      .eq('slug', filters.brandSlug)
      .maybeSingle()
      
    if (brandData) {
      query = query.eq('brand_id', brandData.id)
    } else {
      return []
    }
  }

  // Filter condition
  if (filters?.condition) {
    query = query.eq('condition', filters.condition)
  }

  // Filter size
  if (filters?.size) {
    query = query.ilike('size', filters.size)
  }

  // Price range
  if (filters?.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice)
  }
  if (filters?.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice)
  }

  // Sort logic
  if (filters?.sort === 'price_asc') {
    query = query.order('price', { ascending: true })
  } else if (filters?.sort === 'price_desc') {
    query = query.order('price', { ascending: false })
  } else {
    // Default newest
    query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching products:', error)
    return []
  }

  return data as Product[] || []
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    console.error(`Error fetching product with slug ${slug}:`, error)
    return null
  }

  return data as Product
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('status', 'available')
    .order('view_count', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching featured products:', error)
    return []
  }

  return data as Product[]
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('status', 'available')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching new arrivals:', error)
    return []
  }

  return data as Product[]
}

export async function getSimilarProducts(
  categoryId: string | null,
  currentProductId: string,
  size?: string | null,
  limit = 4
): Promise<Product[]> {
  if (!categoryId) return []

  const supabase = await createClient()
  
  // Try with same category AND same size
  let query = supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('status', 'available')
    .eq('category_id', categoryId)
    .neq('id', currentProductId)

  if (size) {
    query = query.eq('size', size)
  }

  const { data: firstPass, error: firstPassError } = await query.limit(limit)

  if (firstPassError) {
    console.error('Error fetching similar products (first pass):', firstPassError)
    return []
  }

  // If we got enough items, return them
  if (firstPass && firstPass.length >= limit) {
    return firstPass as Product[]
  }

  // Otherwise, fetch additional items in the same category (regardless of size) to fill the limit
  const excludedIds = [currentProductId, ...(firstPass || []).map((p: any) => p.id)]
  const remainingLimit = limit - (firstPass || []).length

  // Use proper Supabase parameterized exclusion (no string interpolation)
  const { data: secondPass, error: secondPassError } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('status', 'available')
    .eq('category_id', categoryId)
    .not('id', 'in', `(${excludedIds.join(',')})`)
    .limit(remainingLimit)

  if (secondPassError) {
    console.error('Error fetching similar products (second pass):', secondPassError)
    return (firstPass || []) as Product[]
  }

  return [...(firstPass || []), ...(secondPass || [])] as Product[]
}

export async function searchProducts(queryText: string): Promise<Product[]> {
  if (!queryText.trim()) return []

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .in('status', ['available', 'reserved', 'sold'])
    .textSearch('search_vector', queryText, { type: 'websearch' })
    .limit(10)

  if (error) {
    console.error('Error searching products:', error)
    return []
  }

  return data as Product[]
}

export async function getDraftProducts(limit = 4): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      images:product_images(*)
    `)
    .eq('status', 'draft')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching draft products:', error)
    return []
  }

  return data as Product[]
}
