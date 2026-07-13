import { createClient } from '@/lib/supabase/server'

export async function addToWaitlist(
  productId: string, 
  email: string, 
  phone?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('waitlist')
    .insert({
      product_id: productId,
      email,
      phone: phone || null,
    })

  if (error) {
    console.error('Error adding to waitlist:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

export async function adminGetWaitlist(): Promise<any[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('waitlist')
    .select('*, product:products(title, slug)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching waitlist:', error)
    return []
  }

  return data || []
}

export async function adminDeleteWaitlistEntry(id: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('waitlist').delete().eq('id', id)
  if (error) {
    console.error('Error deleting waitlist item:', error)
    return { success: false, error: error.message }
  }
  return { success: true }
}
