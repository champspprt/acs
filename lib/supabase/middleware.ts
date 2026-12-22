import { NextResponse, type NextRequest } from 'next/server'

// Admin lives in the standalone champspprt/Champ_admin project.
// Customer storefront pages do not require Supabase Auth session refreshes on every request.
export async function updateSession(request: NextRequest) {
  return NextResponse.next({
    request,
  })
}
