import { createAdminClient, createPublicServerClient } from '@/lib/supabase/server'

export interface HeroSlide {
  id: string
  image: string
  subtitle: string
  titleLine1: string
  titleLine2: string
  description: string
  ctaText: string
  ctaHref: string
  secondaryCtaText?: string
  secondaryCtaHref?: string
  sortOrder: number
}

// Map db properties to UI properties
function mapSlide(dbSlide: any): HeroSlide {
  return {
    id: dbSlide.id,
    image: dbSlide.image,
    subtitle: dbSlide.subtitle || '',
    titleLine1: dbSlide.title_line_1,
    titleLine2: dbSlide.title_line_2 || '',
    description: dbSlide.description || '',
    ctaText: dbSlide.cta_text || 'Shop',
    ctaHref: dbSlide.cta_href || '/shop',
    secondaryCtaText: dbSlide.secondary_cta_text || '',
    secondaryCtaHref: dbSlide.secondary_cta_href || '',
    sortOrder: dbSlide.sort_order ?? 0
  }
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const supabase = createPublicServerClient()
  const { data, error } = await supabase
    .from('hero_slides')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('Error fetching hero slides:', error)
    return []
  }

  return (data || []).map(mapSlide)
}

// Admin helper functions

export async function adminCreateHeroSlide(payload: Omit<HeroSlide, 'id'>): Promise<{ data: HeroSlide | null; error: string | null }> {
  const dbSlide = {
    image: payload.image,
    subtitle: payload.subtitle,
    title_line_1: payload.titleLine1,
    title_line_2: payload.titleLine2,
    description: payload.description,
    cta_text: payload.ctaText,
    cta_href: payload.ctaHref,
    secondary_cta_text: payload.secondaryCtaText || null,
    secondary_cta_href: payload.secondaryCtaHref || null,
    sort_order: payload.sortOrder
  }

  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('hero_slides')
    .insert(dbSlide)
    .select()
    .single()

  if (error) {
    return { data: null, error: error.message }
  }

  return { data: mapSlide(data), error: null }
}

export async function adminUpdateHeroSlide(
  id: string,
  payload: Partial<HeroSlide>
): Promise<{ data: HeroSlide | null; error: string | null }> {
  const dbUpdate: any = {}
  if (payload.image !== undefined) dbUpdate.image = payload.image
  if (payload.subtitle !== undefined) dbUpdate.subtitle = payload.subtitle
  if (payload.titleLine1 !== undefined) dbUpdate.title_line_1 = payload.titleLine1
  if (payload.titleLine2 !== undefined) dbUpdate.title_line_2 = payload.titleLine2
  if (payload.description !== undefined) dbUpdate.description = payload.description
  if (payload.ctaText !== undefined) dbUpdate.cta_text = payload.ctaText
  if (payload.ctaHref !== undefined) dbUpdate.cta_href = payload.ctaHref
  if (payload.secondaryCtaText !== undefined) dbUpdate.secondary_cta_text = payload.secondaryCtaText || null
  if (payload.secondaryCtaHref !== undefined) dbUpdate.secondary_cta_href = payload.secondaryCtaHref || null
  if (payload.sortOrder !== undefined) dbUpdate.sort_order = payload.sortOrder

  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('hero_slides')
    .update(dbUpdate)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { data: null, error: error.message }
  }

  return { data: mapSlide(data), error: null }
}

export async function adminDeleteHeroSlide(id: string): Promise<{ error: string | null }> {
  const supabase = await createAdminClient()
  const { error } = await supabase.from('hero_slides').delete().eq('id', id)
  if (error) {
    return { error: error.message }
  }

  return { error: null }
}
