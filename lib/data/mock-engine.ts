import fs from 'fs'
import path from 'path'

const MOCK_DB_PATH = path.join(process.cwd(), 'lib', 'data', 'mock-db.json')

export function isMockMode() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const forceMock = process.env.NEXT_PUBLIC_MOCK_MODE === 'true'

  const isPlaceholderUrl = !url || url.includes('your-supabase')
  const isPlaceholderAnon = !anonKey || anonKey.includes('your-') || anonKey.includes('anon-key')
  const isPlaceholderService = !serviceKey || serviceKey.includes('your-') || serviceKey.includes('service-role')

  return forceMock || isPlaceholderUrl || isPlaceholderAnon || isPlaceholderService
}

export function readMockDb() {
  try {
    const data = fs.readFileSync(MOCK_DB_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (err) {
    console.error('Failed to read mock db:', err)
    return { categories: [], brands: [], products: [], waitlist: [] }
  }
}

export function writeMockDb(data: any) {
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (err) {
    console.error('Failed to write mock db:', err)
    return false
  }
}
