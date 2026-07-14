import { createClient } from '@/lib/supabase/server'

export async function isAdminAuthenticated() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  // If ADMIN_EMAIL is set in the environment and is not the default placeholder, restrict access to that email only.
  const adminEmail = process.env.ADMIN_EMAIL
  if (adminEmail && adminEmail !== 'admin@example.com' && adminEmail !== 'your-email@example.com') {
    const allowedEmails = adminEmail.split(',').map(e => e.trim().toLowerCase())
    if (user.email && !allowedEmails.includes(user.email.toLowerCase())) {
      console.warn(`Unauthorized admin portal access attempt by ${user.email}`)
      return false
    }
  }

  return true
}
