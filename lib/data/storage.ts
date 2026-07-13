import { createAdminClient } from '@/lib/supabase/server'
import { isMockMode } from './mock-engine'

export interface StorageUsage {
  bucket_id: string
  file_count: number
  total_size_bytes: number
}

export async function adminGetStorageUsage(): Promise<StorageUsage[]> {
  if (isMockMode()) {
    // Return mock storage bucket data for local development without DB connection
    return [
      {
        bucket_id: 'product-images',
        file_count: 142,
        total_size_bytes: 184560120 // ~176 MB
      },
      {
        bucket_id: 'banners',
        file_count: 12,
        total_size_bytes: 12582912 // 12 MB
      },
      {
        bucket_id: 'avatars',
        file_count: 4,
        total_size_bytes: 1048576 // 1 MB
      }
    ]
  }

  try {
    const supabase = await createAdminClient()
    const { data, error } = await supabase.rpc('get_storage_usage')

    if (error) {
      console.error('Error fetching storage usage:', error)
      return []
    }

    return (data as StorageUsage[]) || []
  } catch (err) {
    console.error('Unexpected error fetching storage usage:', err)
    return []
  }
}
