import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/auth'

export const revalidate = 0

export async function GET(request: Request) {
  const isAuth = await isAdminAuthenticated()
  if (!isAuth) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Failed to fetch resource')

    const blob = await res.blob()
    const headers = new Headers()
    
    // Pass along content type header
    const contentType = res.headers.get('Content-Type') || 'image/jpeg'
    headers.set('Content-Type', contentType)
    
    return new NextResponse(blob, { headers })
  } catch (err: any) {
    console.error('Image proxy error:', err)
    return NextResponse.json({ error: err.message || 'Failed to proxy image' }, { status: 500 })
  }
}
